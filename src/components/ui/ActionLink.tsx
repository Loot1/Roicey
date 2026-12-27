import type { ComponentType, ReactNode, SVGProps } from 'react'
import { Link } from 'react-router'

type ActionLinkProps = {
    /** `to` stays on the site, `href` leaves it and opens a new tab. */
    variant?: 'primary' | 'outline' | 'outline-cta'
    Icon?: ComponentType<SVGProps<SVGSVGElement>>
    children: ReactNode
} & ({ to: string, href?: never } | { href: string, to?: never })

const VARIANT_CLASS_NAMES = {
    primary: 'btn-primary',
    outline: 'btn-ghost border-edge',
    'outline-cta': 'btn-ghost border-cta-edge',
} as const

/** Large call-to-action link of the public pages. */
export function ActionLink({ variant = 'primary', Icon, children, to, href }: ActionLinkProps) {
    const className = `btn h-auto min-h-[54px] rounded-xl px-6 py-2 text-[17px] font-semibold ${VARIANT_CLASS_NAMES[variant]}`
    const content = (
        <>
            {Icon ? <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" /> : null}
            {children}
        </>
    )

    if (to !== undefined) {
        return <Link to={to} className={className}>{content}</Link>
    }

    return <a href={href} target="_blank" rel="noreferrer" className={className}>{content}</a>
}
