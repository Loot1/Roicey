import type { ReactNode } from 'react'

type DocsPageHeaderProps = {
    title: ReactNode
    intro: ReactNode
    children?: ReactNode
}

/** Title and introduction of a documentation page. */
export function DocsPageHeader({ title, intro, children }: DocsPageHeaderProps) {
    return (
        <header className="mb-10 flex flex-col gap-3.5">
            <h1 className="display text-[clamp(36px,4vw,52px)] leading-[1.05] tracking-[-0.035em]">{title}</h1>
            <p className="max-w-[640px] text-lg text-body">{intro}</p>
            {children}
        </header>
    )
}
