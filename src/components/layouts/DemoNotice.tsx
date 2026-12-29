import { InformationCircleIcon } from '@heroicons/react/24/outline'
import type { ReactNode } from 'react'

/** What is made up in a page of the demo. */
export function DemoNotice({ children }: { children: ReactNode }) {
    return (
        <p className="flex items-start gap-3 rounded-xl border border-dashed border-edge px-4.5 py-3.5 text-sm text-muted">
            <InformationCircleIcon className="h-5 w-5 shrink-0 text-sky" strokeWidth={2} aria-hidden="true" />
            {children}
        </p>
    )
}
