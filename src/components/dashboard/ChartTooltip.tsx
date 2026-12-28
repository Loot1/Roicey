import type { ReactNode } from 'react'

type ChartTooltipProps = {
    /** Horizontal position in the chart, from 0 to 100. */
    left: number
    /** Any CSS length, from the top of the chart. */
    top: string
    label: ReactNode
    children: ReactNode
}

/** Value of the hovered mark. Slides along its own width, so it never leaves the chart. */
export function ChartTooltip({ left, top, label, children }: ChartTooltipProps) {
    return (
        <div
            className="pointer-events-none absolute z-10 rounded-[10px] border border-edge bg-pill px-3 py-1.5 text-sm whitespace-nowrap shadow-xl"
            style={{ left: `${left}%`, top, transform: `translate(-${left}%, calc(-100% - 6px))` }}
        >
            <p className="text-muted">{label}</p>
            <p className="font-bold">{children}</p>
        </div>
    )
}
