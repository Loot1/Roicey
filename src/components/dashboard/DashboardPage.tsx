import type { ReactNode } from 'react'

type DashboardPageProps = {
    title: ReactNode
    description?: ReactNode
    actions?: ReactNode
    /** The page shows a skeleton while its data loads. */
    busy?: boolean
    children?: ReactNode
}

/** Frame of a dashboard page: its title, then its cards. */
export function DashboardPage({ title, description, actions, busy, children }: DashboardPageProps) {
    return (
        <section className="flex flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8" aria-busy={busy}>
            <header className="mb-2 flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2">
                    <h1 className="display text-[32px] sm:text-4xl">{title}</h1>
                    {description ? <p className="max-w-[720px] text-[15px] text-body">{description}</p> : null}
                </div>
                {actions}
            </header>
            {children}
        </section>
    )
}
