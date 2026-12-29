import type { HLJSApi } from 'highlight.js'
import { useEffect, useMemo, useState } from 'react'

let loading: Promise<HLJSApi> | null = null

/** Only downloaded by the conversations that need it, once for all their blocks. */
function loadHighlighter(): Promise<HLJSApi> {
    loading ??= import('highlight.js/lib/common').then((module) => module.default).catch((error: unknown) => {
        loading = null
        throw error
    })
    return loading
}

/** Coloured like Discord does: only when the language is given and known. */
export function CodeBlock({ language, text }: { language: string | null, text: string }) {
    const [highlighter, setHighlighter] = useState<HLJSApi | null>(null)

    useEffect(() => {
        if (!language) {
            return
        }

        let isCurrent = true
        loadHighlighter().then((loaded) => {
            if (isCurrent) setHighlighter(loaded)
        }).catch(() => {
            // The code stays readable without its colours
        })
        return () => { isCurrent = false }
    }, [language])

    const html = useMemo(
        () => language && highlighter?.getLanguage(language) ? highlighter.highlight(text, { language, ignoreIllegals: true }).value : null,
        [highlighter, language, text],
    )

    return (
        <pre>
            {/* highlight.js escapes the code: the only tags are its own <span> */}
            {html === null ? <code key="plain">{text}</code> : <code key="highlighted" dangerouslySetInnerHTML={{ __html: html }} />}
        </pre>
    )
}
