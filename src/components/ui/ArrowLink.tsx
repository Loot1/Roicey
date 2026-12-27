import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRightIcon } from '@heroicons/react/24/outline'

type ArrowLinkProps = {
    to: string
    children: ReactNode
}

/** "Learn more" link closing a card. `mt-auto` lines it up across a row of cards. */
export function ArrowLink({ to, children }: ArrowLinkProps) {
    return (
        <Link to={to} className="group mt-auto inline-flex min-h-11 items-center gap-2 self-start font-semibold text-coral underline-offset-4 hover:underline">
            {children}
            <ArrowRightIcon className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" strokeWidth={2.4} aria-hidden="true" />
        </Link>
    )
}
