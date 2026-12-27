import type { ReactNode } from 'react'

type DashboardFieldProps = {
    label: ReactNode
    children: ReactNode
}

/** A form control under its label. */
export function DashboardField({ label, children }: DashboardFieldProps) {
    return (
        <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-soft">{label}</span>
            {children}
        </label>
    )
}
