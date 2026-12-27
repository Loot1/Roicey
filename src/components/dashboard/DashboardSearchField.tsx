import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useId, type InputHTMLAttributes } from 'react'

type DashboardSearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className' | 'onChange' | 'value'> & {
    label: string
    value: string
    onValueChange: (value: string) => void
    clearLabel: string
    onClear: () => void
}

/** Search box with a clear button. The focus ring is drawn around the whole box (daisyUI's `input`). */
export function DashboardSearchField({ label, value, onValueChange, clearLabel, onClear, ...props }: DashboardSearchFieldProps) {
    const inputId = useId()

    return (
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <label htmlFor={inputId} className="text-sm font-semibold text-soft">{label}</label>
            <div className="input w-full border-edge pr-1">
                <MagnifyingGlassIcon className="h-[18px] w-[18px] shrink-0 text-muted" strokeWidth={2} aria-hidden="true" />
                <input
                    {...props}
                    id={inputId}
                    value={value}
                    onChange={(event) => onValueChange(event.target.value)}
                />
                {value ? (
                    <button type="button" onClick={onClear} className="btn btn-ghost btn-square btn-sm text-muted" aria-label={clearLabel}>
                        <XMarkIcon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                ) : null}
            </div>
        </div>
    )
}
