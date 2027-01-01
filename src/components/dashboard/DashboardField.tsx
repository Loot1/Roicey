import type { ReactNode } from 'react'

type DashboardFieldProps = {
    label: ReactNode
    /** The `id` of the control: RGAA 11.1.1 wants an explicit `for`, wrapping is not enough. */
    controlId: string
    /** Short help under the control, which points to it with `aria-describedby={hintId}`. */
    hint?: ReactNode
    hintId?: string
    children: ReactNode
}

/** A form control under its label. */
export function DashboardField({ label, controlId, hint, hintId, children }: DashboardFieldProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={controlId} className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-soft">{label}</span>
                {children}
            </label>
            {hint ? <p id={hintId} className="text-sm text-muted">{hint}</p> : null}
        </div>
    )
}
