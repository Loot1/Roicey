import type { ReactNode } from 'react'

type RecordingMetaChipProps = {
    label: string
    children: ReactNode
    leading?: ReactNode
    toneClassName?: string
}

export function RecordingMetaChip({ label, children, leading, toneClassName }: RecordingMetaChipProps) {
    return (
        <div className={`inline-flex min-h-9 max-w-full items-center gap-2 rounded-full py-1 pr-3 text-sm ${leading ? 'pl-1.5' : 'pl-3'} ${toneClassName ?? 'bg-chip'}`}>
            {leading}
            <span className={toneClassName ? '' : 'text-muted'}>{label}</span>
            <strong className="min-w-0 wrap-anywhere">{children}</strong>
        </div>
    )
}
