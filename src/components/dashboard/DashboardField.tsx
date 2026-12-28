import type { ReactNode } from 'react'

type DashboardFieldProps = {
    label: ReactNode
    /** Short help under the control, which points to it with `aria-describedby={hintId}`. */
    hint?: ReactNode
    hintId?: string
    children: ReactNode
}

/** A form control under its label. */
export function DashboardField({ label, hint, hintId, children }: DashboardFieldProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-soft">{label}</span>
                {children}
            </label>
            {hint ? <p id={hintId} className="text-sm text-muted">{hint}</p> : null}
        </div>
    )
}
