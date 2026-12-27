import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type DocsStepProps = {
    step?: number
    title: ReactNode
    description?: ReactNode
    action?: ReactNode
    children?: ReactNode
}

export function DocsStep({
    step,
    title,
    description,
    action,
    children,
}: DocsStepProps) {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5.5 text-[15px] text-body">
            <h3 className="text-lg font-bold text-base-content">
                {typeof step === 'number' ? <><span className="text-coral">{t('docs.step')} {step} :</span> {title}</> : title}
            </h3>
            {description ? <p>{description}</p> : null}
            {action}
            {children}
        </div>
    )
}
