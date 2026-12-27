import type { ReactNode } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'

type DocsCollapseProps = {
    /** Groups the panels: opening one closes its siblings, like a radio set. */
    name: string
    title: ReactNode
    defaultOpen?: boolean
    children: ReactNode
}

/**
 * A question that opens and closes.
 *
 * Built on `<details>` rather than the hidden radio input daisyUI also accepts,
 * for three reasons: a radio has no accessible name here, so a screen reader
 * announces the panel as an unlabelled radio button; a radio cannot be
 * unchecked, so an opened question could never be closed again; and the title
 * has to be a real heading, because these panels are the FAQ that the page's
 * FAQPage JSON-LD declares.
 */
export function DocsCollapse({
    name,
    title,
    defaultOpen = false,
    children,
}: DocsCollapseProps) {
    return (
        <details
            name={name}
            open={defaultOpen}
            className="group rounded-[14px] border border-edge bg-surface px-5.5"
        >
            <summary className="flex min-h-15 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] [&::-webkit-details-marker]:hidden">
                <h3 className="font-semibold">{title}</h3>
                <ChevronDownIcon className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" strokeWidth={2} aria-hidden="true" />
            </summary>
            <div className="max-w-[70ch] pb-5 text-body">{children}</div>
        </details>
    )
}
