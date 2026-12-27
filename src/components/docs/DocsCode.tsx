import type { ReactNode } from 'react'

/** A slash command, inline in a sentence or alone in a table cell. */
export function DocsCode({ children }: { children: ReactNode }) {
    return (
        <code className="whitespace-nowrap rounded-md bg-chip px-2 py-0.5 font-mono text-[0.93em] text-sky">{children}</code>
    )
}
