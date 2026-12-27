import type { ReactNode } from 'react'

type DocsCardProps = {
    title: ReactNode
    description?: ReactNode
    children?: ReactNode
}

export function DocsCard({ title, description, children }: DocsCardProps) {
    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5.5 text-[15px] text-body">
            <h3 className="text-lg font-bold text-base-content">{title}</h3>
            {description ? <p>{description}</p> : null}
            {children}
        </div>
    )
}
