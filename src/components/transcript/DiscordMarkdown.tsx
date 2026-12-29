import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { TranscriptEmoji } from '../../types'
import { isEmojiOnly, parseDiscordMarkdown, type MarkdownNode } from '../../utils/discordMarkdown'
import { CodeBlock } from './CodeBlock'
import { FileImage } from './TranscriptMedia'
import { formatTimestamp } from './formatTimestamp'
import { useTranscript } from './transcriptContext'

export function Emoji({ emoji, className = 'dt-emoji' }: { emoji: TranscriptEmoji, className?: string }) {
    if (!emoji.id) {
        return <span className={`${className} dt-emoji-unicode`}>{emoji.name}</span>
    }

    return (
        <img
            className={className}
            src={`https://cdn.discordapp.com/emojis/${emoji.id}.webp?size=96${emoji.animated ? '&animated=true' : ''}`}
            alt={`:${emoji.name ?? ''}:`}
            title={`:${emoji.name ?? ''}:`}
            loading="lazy"
            referrerPolicy="no-referrer"
        />
    )
}

function Spoiler({ children }: { children: ReactNode }) {
    const { t } = useTranslation()
    const [revealed, setRevealed] = useState(false)

    return revealed
        ? <span className="dt-spoiler dt-spoiler-revealed">{children}</span>
        : (
            <span
                className="dt-spoiler"
                role="button"
                tabIndex={0}
                aria-label={t('dashboard.transcriptDetail.spoiler')}
                onClick={() => setRevealed(true)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setRevealed(true)
                    }
                }}
            >
                <span aria-hidden="true" inert>{children}</span>
            </span>
        )
}

function SpeakerIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="dt-mention-icon">
            <path d="M12 3a1 1 0 0 0-1-1h-.06a1 1 0 0 0-.74.32L5.92 7H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.92l4.28 4.68a1 1 0 0 0 .74.32H11a1 1 0 0 0 1-1V3ZM15.1 20.75c-.58.14-1.1-.33-1.1-.92v-.03c0-.5.37-.92.85-1.05a7 7 0 0 0 0-13.5A1.11 1.11 0 0 1 14 4.2v-.03c0-.6.52-1.06 1.1-.92a9 9 0 0 1 0 17.5Z" />
        </svg>
    )
}

function Nodes({ nodes }: { nodes: MarkdownNode[] }) {
    return nodes.map((node, index) => <Fragment key={index}><Node node={node} /></Fragment>)
}

function Node({ node }: { node: MarkdownNode }) {
    const { transcript } = useTranscript()
    const { t, i18n } = useTranslation()

    switch (node.type) {
        case 'text': return node.text
        case 'strong': return <strong><Nodes nodes={node.children} /></strong>
        case 'em': return <em><Nodes nodes={node.children} /></em>
        case 'underline': return <u><Nodes nodes={node.children} /></u>
        case 'strike': return <s><Nodes nodes={node.children} /></s>
        case 'spoiler': return <Spoiler><Nodes nodes={node.children} /></Spoiler>
        case 'quote': return <blockquote><Nodes nodes={node.children} /></blockquote>
        case 'subtext': return <small className="dt-subtext"><Nodes nodes={node.children} /></small>
        // Not real headings: they would mix with the outline of the page
        case 'heading': return <span className={`dt-heading dt-heading-${node.level}`}><Nodes nodes={node.children} /></span>
        case 'code': return <code>{node.text}</code>
        case 'codeBlock': return <CodeBlock language={node.language} text={node.text} />
        case 'link': return <a href={node.url} target="_blank" rel="noreferrer noopener" title={node.url}><Nodes nodes={node.children} /></a>
        case 'everyone': return <span className="dt-mention">{node.text}</span>
        case 'command': return <span className="dt-mention">/{node.name}</span>
        case 'emoji': return <Emoji emoji={node} />
        case 'list': {
            const items = node.items.map((item, index) => <li key={index}><Nodes nodes={item} /></li>)
            return node.start === null ? <ul>{items}</ul> : <ol start={node.start}>{items}</ol>
        }
        case 'user': {
            const user = transcript.users[node.id]
            return <span className="dt-mention" title={user?.username}>@{user?.displayName ?? t('dashboard.transcriptDetail.unknownUser')}</span>
        }
        case 'role': {
            const role = transcript.roles[node.id]
            const style = role?.color ? { color: role.color, backgroundColor: `${role.color}1a` } : undefined
            return <span className="dt-mention" style={style}>@{role?.name ?? t('dashboard.transcriptDetail.unknownRole')}</span>
        }
        case 'channel': {
            const channel = transcript.channels[node.id]
            return <span className="dt-mention">{channel?.voice ? <SpeakerIcon /> : '#'}{channel?.name ?? t('dashboard.transcriptDetail.unknownChannel')}</span>
        }
        case 'timestamp': {
            const date = new Date(node.seconds * 1_000)
            if (Number.isNaN(date.getTime())) return `<t:${node.seconds}>`
            return <time className="dt-time" dateTime={date.toISOString()} title={formatTimestamp(date, 'F', i18n.language)}>{formatTimestamp(date, node.style, i18n.language)}</time>
        }
    }
}

/** `suffix` follows the last word, on the same line. */
export function DiscordMarkdown({ text, className = '', suffix }: { text: string, className?: string, suffix?: ReactNode }) {
    const nodes = useMemo(() => parseDiscordMarkdown(text), [text])
    const jumbo = useMemo(() => isEmojiOnly(text), [text])

    return <div className={`dt-markdown ${jumbo ? 'dt-jumbo' : ''} ${className}`}><Nodes nodes={nodes} />{suffix}</div>
}

export function UserAvatar({ userId, className }: { userId: string | null, className: string }) {
    const { transcript } = useTranscript()
    const user = userId ? transcript.users[userId] : undefined

    return user?.avatarUrl
        ? <FileImage key={user.avatarUrl} url={user.avatarUrl} alt="" className={className} />
        : <span className={`dt-image ${className}`} aria-hidden="true" />
}
