import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'
import type { ReactNode } from 'react'

type DashboardAlertTone = 'info' | 'warning' | 'success' | 'error'

type DashboardAlertProps = {
    tone?: DashboardAlertTone
    children: ReactNode
    /** Button or link shown at the end of the message. */
    action?: ReactNode
}

/** `role` makes screen readers announce the message when it appears; `info` is static help text. */
const TONES = {
    info: { Icon: InformationCircleIcon, className: 'border-line bg-surface', iconClassName: 'text-sky', role: undefined },
    success: { Icon: CheckCircleIcon, className: 'border-success/30 bg-success/10', iconClassName: 'text-success', role: 'status' },
    warning: { Icon: ExclamationTriangleIcon, className: 'border-warning/30 bg-warning/10', iconClassName: 'text-warning', role: 'alert' },
    error: { Icon: XCircleIcon, className: 'border-error/40 bg-error/10', iconClassName: 'text-error', role: 'alert' },
} as const

export function DashboardAlert({ tone = 'info', children, action }: DashboardAlertProps) {
    const { Icon, className, iconClassName, role } = TONES[tone]

    return (
        <div role={role} className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border px-4 py-3.5 text-[15px] sm:px-6 ${className}`}>
            <div className="flex min-w-0 flex-[1_1_280px] items-start gap-3">
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClassName}`} strokeWidth={2} aria-hidden="true" />
                <div className="min-w-0">{children}</div>
            </div>
            {action}
        </div>
    )
}
