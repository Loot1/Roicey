/** Discord's flavour of Markdown, parsed to a tree the transcript renders as React elements (never as raw HTML). */
export type MarkdownNode =
    | { type: 'text', text: string }
    | { type: 'strong' | 'em' | 'underline' | 'strike' | 'spoiler' | 'quote' | 'subtext', children: MarkdownNode[] }
    | { type: 'heading', level: 1 | 2 | 3, children: MarkdownNode[] }
    | { type: 'list', start: number | null, items: MarkdownNode[][] }
    | { type: 'code', text: string }
    | { type: 'codeBlock', language: string | null, text: string }
    | { type: 'link', url: string, children: MarkdownNode[] }
    | { type: 'user' | 'role' | 'channel', id: string }
    | { type: 'everyone', text: string }
    | { type: 'command', name: string }
    | { type: 'emoji', id: string, name: string, animated: boolean }
    | { type: 'timestamp', seconds: number, style: string }

/** Deeper formatting is left as plain text, so that a hostile message cannot freeze the page. */
const MAX_DEPTH = 8

const CODE_BLOCK = /```(?:([\w+.#-]+)\n)?\n*([\s\S]*?[^\n][\s\S]*?)```/y
const LINE_BLOCK = /(-#|#{1,3}) +([^\n]+)(?:\n|$)/y
const QUOTE_REST = />>> ([\s\S]*)$/y
const QUOTE_LINES = /(?:> [^\n]*(?:\n|$))+/y
const LIST = /(?: *(?:[-*]|\d{1,9}\.) +[^\n]+(?:\n|$))+/y
const LIST_ITEM = /^( *)([-*]|\d{1,9}\.) +(.+)$/

type InlineRule = [RegExp, (match: RegExpExecArray, depth: number) => MarkdownNode]

/** Sticky patterns tried at each position that starts with a special character. */
const INLINE_RULES: InlineRule[] = [
    [/\\([^A-Za-z0-9\s])/y, ([, text]) => ({ type: 'text', text })],
    [/(`+)([\s\S]*?[^`])\1(?!`)/y, ([, , text]) => ({ type: 'code', text: text.trim() || text })],
    [/<@!?(\d+)>/y, ([, id]) => ({ type: 'user', id })],
    [/<@&(\d+)>/y, ([, id]) => ({ type: 'role', id })],
    [/<#(\d+)>/y, ([, id]) => ({ type: 'channel', id })],
    [/<\/([^:>\n]+):\d+>/y, ([, name]) => ({ type: 'command', name })],
    [/<(a?):(\w+):(\d+)>/y, ([, animated, name, id]) => ({ type: 'emoji', id, name, animated: animated === 'a' })],
    [/<t:(-?\d{1,13})(?::([tTdDfFRsS]))?>/y, ([, seconds, style]) => ({ type: 'timestamp', seconds: Number(seconds), style: style ?? 'f' })],
    [/@(?:everyone|here)/y, ([text]) => ({ type: 'everyone', text })],
    [/<(https?:\/\/[^\s<>]+)>/y, ([, url]) => ({ type: 'link', url, children: [{ type: 'text', text: url }] })],
    [/\[((?:\\.|[^[\]\\]){1,1000})\]\(<?(https?:\/\/[^\s<>()]*(?:\([^\s<>()]*\)[^\s<>()]*)*)>?(?: +"[^"\n]*")?\)/y,
        ([, label, url], depth) => ({ type: 'link', url, children: parseInline(label, depth + 1) })],
    [/https?:\/\/[^\s<>]+/y, ([raw]) => {
        const url = trimUrl(raw)
        return { type: 'link', url, children: [{ type: 'text', text: url }] }
    }],
]

const DELIMITERS = [
    ['**', 'strong'],
    ['__', 'underline'],
    ['~~', 'strike'],
    ['||', 'spoiler'],
    ['*', 'em'],
    ['_', 'em'],
] as const

/** A sentence's punctuation, or the parenthesis around a link, is not part of it. */
function trimUrl(url: string): string {
    let trimmed = url.replace(/[.,:;"'\]]+$/, '')
    while (trimmed.endsWith(')') && trimmed.split(')').length > trimmed.split('(').length) {
        trimmed = trimmed.slice(0, -1)
    }
    return trimmed
}

function matchAt(pattern: RegExp, text: string, index: number): RegExpExecArray | null {
    pattern.lastIndex = index
    return pattern.exec(text)
}

const isWord = (character: string | undefined) => character !== undefined && /\w/.test(character)

/** Where the formatting opened at `start` ends, or -1 when nothing closes it. */
function findClosing(text: string, delimiter: string, start: number): number {
    const single = delimiter.length === 1

    for (let index = start; index < text.length; index += 1) {
        if (text[index] === '\\') {
            index += 1
        } else if (text.startsWith(delimiter, index)) {
            if (single && text[index + 1] === delimiter && text[index + 2] !== delimiter) {
                // `**` inside `*...*` belongs to a nested bold
                index += 1
                continue
            }
            // `***`: the inner formatting closes first
            const end = !single && text[index + 2] === delimiter[0] && delimiter !== '||' ? index + 1 : index
            if (end === start || (single && /\s/.test(text[end - 1]))) continue
            if (delimiter === '_' && isWord(text[end + 1])) continue
            return end
        }
    }

    return -1
}

function parseInline(text: string, depth: number): MarkdownNode[] {
    if (depth > MAX_DEPTH) {
        return [{ type: 'text', text }]
    }

    const nodes: MarkdownNode[] = []
    // A delimiter nothing closes from here is not closed from further on either
    const unclosed = new Set<string>()
    let plain = ''
    let index = 0

    const push = (node: MarkdownNode) => {
        if (node.type === 'text') {
            plain += node.text
            return
        }
        if (plain) {
            nodes.push({ type: 'text', text: plain })
            plain = ''
        }
        nodes.push(node)
    }

    const parseSpecial = (): number => {
        for (const [pattern, toNode] of INLINE_RULES) {
            const match = matchAt(pattern, text, index)
            if (match) {
                const node = toNode(match, depth)
                push(node)
                return node.type === 'link' && match[0].startsWith('http') ? node.url.length : match[0].length
            }
        }

        for (const [delimiter, type] of DELIMITERS) {
            if (!text.startsWith(delimiter, index) || unclosed.has(delimiter)) continue
            if (delimiter === '_' && isWord(text[index - 1])) continue
            const start = index + delimiter.length
            if (delimiter.length === 1 && /\s/.test(text[start] ?? ' ')) continue

            const end = findClosing(text, delimiter, start)
            if (end === -1) {
                unclosed.add(delimiter)
                continue
            }
            push({ type, children: parseInline(text.slice(start, end), depth + 1) })
            return end + delimiter.length - index
        }

        return 0
    }

    while (index < text.length) {
        const consumed = /[\\`<@[h*_~|]/.test(text[index]) ? parseSpecial() : 0
        if (consumed === 0) {
            plain += text[index]
        }
        index += consumed || 1
    }

    if (plain) {
        nodes.push({ type: 'text', text: plain })
    }
    return nodes
}

function parseList(source: string, depth: number): MarkdownNode {
    const items: { indent: number, marker: string, text: string }[] = []
    for (const line of source.split('\n')) {
        const match = LIST_ITEM.exec(line)
        if (match) items.push({ indent: match[1].length, marker: match[2], text: match[3] })
    }

    const build = (from: number, to: number, level: number): MarkdownNode => {
        const list: Extract<MarkdownNode, { type: 'list' }> = {
            type: 'list',
            start: /\d/.test(items[from].marker) ? Number.parseInt(items[from].marker, 10) : null,
            items: [],
        }

        for (let index = from; index < to;) {
            const { indent, text } = items[index]
            let next = index + 1
            while (next < to && items[next].indent > indent) next += 1

            const children = parseInline(text, depth + 1)
            if (next > index + 1) {
                if (level < MAX_DEPTH) {
                    children.push(build(index + 1, next, level + 1))
                } else {
                    next = index + 1
                }
            }
            list.items.push(children)
            index = next
        }

        return list
    }

    return build(0, items.length, 0)
}

export function parseDiscordMarkdown(text: string, depth = 0): MarkdownNode[] {
    if (depth > MAX_DEPTH) {
        return [{ type: 'text', text }]
    }

    const nodes: MarkdownNode[] = []
    let paragraph = ''
    let index = 0
    let lineStart = true

    const push = (node: MarkdownNode, length: number) => {
        flush()
        nodes.push(node)
        index += length
    }
    const flush = () => {
        if (paragraph) nodes.push(...parseInline(paragraph, depth))
        paragraph = ''
    }

    while (index < text.length) {
        if (lineStart) {
            const line = matchAt(LINE_BLOCK, text, index)
            if (line) {
                const children = parseInline(line[2], depth + 1)
                push(line[1] === '-#' ? { type: 'subtext', children } : { type: 'heading', level: line[1].length as 1 | 2 | 3, children }, line[0].length)
                continue
            }
            const rest = matchAt(QUOTE_REST, text, index)
            if (rest) {
                push({ type: 'quote', children: parseDiscordMarkdown(rest[1], depth + 1) }, rest[0].length)
                continue
            }
            const quote = matchAt(QUOTE_LINES, text, index)
            if (quote) {
                push({ type: 'quote', children: parseDiscordMarkdown(quote[0].replace(/\n$/, '').replace(/^> /gm, ''), depth + 1) }, quote[0].length)
                continue
            }
            const list = matchAt(LIST, text, index)
            if (list) {
                push(parseList(list[0], depth), list[0].length)
                continue
            }
        }

        if (text.startsWith('```', index)) {
            const block = matchAt(CODE_BLOCK, text, index)
            if (block) {
                push({ type: 'codeBlock', language: block[1] ?? null, text: block[2].replace(/\n+$/, '') }, block[0].length)
                if (text[index] === '\n') index += 1
                lineStart = true
                continue
            }
        }

        // Up to the next place where a block can start
        const newline = text.indexOf('\n', index)
        const fence = text.indexOf('```', index + 1)
        const end = Math.min(newline === -1 ? text.length : newline + 1, fence === -1 ? text.length : fence)
        paragraph += text.slice(index, end)
        lineStart = text[end - 1] === '\n'
        index = end
    }

    flush()
    return nodes
}

/** Discord enlarges the emojis of a message that holds nothing else. */
export function isEmojiOnly(text: string): boolean {
    const withoutCustom = text.replace(/<a?:\w+:\d+>/g, '\u{1F600}').replace(/\s/g, '')
    return withoutCustom.length > 0
        && withoutCustom.length <= 200
        && /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\u200D|\uFE0F|\u20E3)+$/u.test(withoutCustom)
}
