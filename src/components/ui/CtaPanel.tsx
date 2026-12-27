import type { ReactNode } from 'react'

type CtaPanelProps = {
    title: ReactNode
    description: ReactNode
    actions: ReactNode
}

/** Closing panel of the public pages: one sentence, one or two actions. */
export function CtaPanel({ title, description, actions }: CtaPanelProps) {
    return (
        <section className="page-column pb-24">
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] border border-cta-line bg-cta px-6 py-10 sm:px-12">
                <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-2.5 max-sm:basis-full">
                    <h2 className="display text-[clamp(28px,3vw,40px)]">{title}</h2>
                    <p className="text-[17px] text-cta-body">{description}</p>
                </div>
                <div className="flex flex-wrap gap-3">{actions}</div>
            </div>
        </section>
    )
}
