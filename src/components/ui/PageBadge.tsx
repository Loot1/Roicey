import type { ReactNode } from 'react'

type PageBadgeProps = {
    /** Short label in the filled part of the pill. */
    tag?: ReactNode
    children: ReactNode
}

/** Pill shown above a page's main title. */
export function PageBadge({ tag, children }: PageBadgeProps) {
    return (
        <p className={`inline-flex items-center gap-2 self-start rounded-full border border-line bg-pill py-1.5 pr-3.5 text-sm font-medium text-soft ${tag ? 'pl-2' : 'pl-3.5'}`}>
            {tag ? (
                <span className="shrink-0 whitespace-nowrap rounded-full bg-sky px-2 py-0.5 text-xs font-bold uppercase text-base-100">{tag}</span>
            ) : null}
            <span>{children}</span>
        </p>
    )
}
