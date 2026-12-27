import type { ReactNode } from 'react'
import { PageBadge } from './PageBadge'

type SimplePageHeroProps = {
    tag?: ReactNode
    badge: ReactNode
    title: ReactNode
    subtitle: ReactNode
    children?: ReactNode
}

/** Opening block of the text pages: guidelines, legal notice, privacy policy. */
export function SimplePageHero({ tag, badge, title, subtitle, children }: SimplePageHeroProps) {
    return (
        <section className="page-column flex flex-col gap-6.5 pb-16 pt-14 lg:pt-22">
            <PageBadge tag={tag}>{badge}</PageBadge>
            <h1 className="display max-w-[900px] text-[clamp(40px,5vw,64px)] leading-[1.03] tracking-[-0.035em]">{title}</h1>
            <p className="max-w-[680px] text-[19px] leading-[1.6] text-body">{subtitle}</p>
            {children}
        </section>
    )
}
