import type { ReactNode } from 'react'

type DashboardCardProps = {
    eyebrow?: ReactNode
    title?: ReactNode
    children: ReactNode
}

export function DashboardCard({ eyebrow, title, children }: DashboardCardProps) {
    return (
        <div className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            {title ? (
                <div className="flex flex-col gap-1">
                    {eyebrow ? <p className="eyebrow text-xs text-sky">{eyebrow}</p> : null}
                    <h2 className="text-[22px] font-bold leading-snug">{title}</h2>
                </div>
            ) : null}
            {children}
        </div>
    )
}
