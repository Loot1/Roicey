import { useId } from 'react'
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { DashboardField } from './DashboardField'

interface SelectOption {
    id: string
    name: string
}

interface DashboardSelectFieldProps<TFieldValues extends FieldValues> {
    label: string
    hint?: string
    control: Control<TFieldValues>
    name: Path<TFieldValues>
    disabled?: boolean
    placeholder: string
    options: SelectOption[]
}

export function DashboardSelectField<TFieldValues extends FieldValues>({
    label,
    hint,
    control,
    name,
    disabled = false,
    placeholder,
    options,
}: DashboardSelectFieldProps<TFieldValues>) {
    const selectId = useId()
    const hintId = hint ? `${name}-hint` : undefined

    return (
        <Controller
            control={control}
            name={name}
            render={({ field }) => (
                <DashboardField label={label} controlId={selectId} hint={hint} hintId={hintId}>
                    <select
                        id={selectId}
                        aria-describedby={hintId}
                        className="select w-full border-edge"
                        value={field.value}
                        onChange={field.onChange}
                        disabled={disabled}
                    >
                        <option value="">{placeholder}</option>
                        {options.map((option) => (
                            <option key={option.id} value={option.id}>{option.name}</option>
                        ))}
                    </select>
                </DashboardField>
            )}
        />
    )
}
