import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { DashboardStatsActivity } from '../../types'
import { ChartTooltip } from './ChartTooltip'

const MAX_LABELS = 7

/** Round top of the axis, even so that its middle is a whole number too. */
function axisMax(highest: number): number {
    const magnitude = 10 ** Math.floor(Math.log10(Math.max(highest, 1)))
    const step = [1, 2, 4, 6, 8, 10].find((candidate) => candidate * magnitude >= highest) ?? 10
    return Math.max(2, step * magnitude)
}

/** Rooms created per day, or per month on a long history. */
export function RoomsActivityChart({ activity: { unit, points } }: { activity: DashboardStatsActivity }) {
    const { t, i18n } = useTranslation()
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
    const max = axisMax(Math.max(...points.map(({ count }) => count)))
    const labelStep = Math.ceil(points.length / MAX_LABELS)
    const hovered = hoveredIndex === null ? undefined : points[hoveredIndex]

    // The dates are calendar days, already in the visitor's timezone: UTC keeps them as they are.
    const { shortDate, longDate } = useMemo(() => {
        const short = new Intl.DateTimeFormat(i18n.language, unit === 'day' ? { day: 'numeric', month: 'short', timeZone: 'UTC' } : { month: 'short', year: '2-digit', timeZone: 'UTC' })
        const long = new Intl.DateTimeFormat(i18n.language, unit === 'day' ? { dateStyle: 'full', timeZone: 'UTC' } : { month: 'long', year: 'numeric', timeZone: 'UTC' })
        return { shortDate: (date: string) => short.format(new Date(date)), longDate: (date: string) => long.format(new Date(date)) }
    }, [i18n.language, unit])
    const formatCount = (count: number) => count.toLocaleString(i18n.language)
    const center = (index: number) => (index + 0.5) / points.length * 100

    return (
        <div className="relative">
            {/* On the table itself, sr-only would not limit its size. */}
            <div className="sr-only">
                <table>
                    <caption>{t('dashboard.stats.activityTitle')}</caption>
                    <thead>
                        <tr>
                            <th scope="col">{t('dashboard.stats.dateColumn')}</th>
                            <th scope="col">{t('dashboard.stats.roomsLabel')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {points.map(({ date, count }) => <tr key={date}><th scope="row">{longDate(date)}</th><td>{count}</td></tr>)}
                    </tbody>
                </table>
            </div>

            <div aria-hidden="true" className="flex gap-3 pt-2">
                <div className="flex h-52 flex-col justify-between text-right text-xs tabular-nums text-muted">
                    {[max, max / 2, 0].map((tick) => <span key={tick} className="flex h-0 items-center justify-end">{formatCount(tick)}</span>)}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="relative h-52" onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHoveredIndex(null) }}>
                        <div className="absolute inset-0 flex flex-col justify-between">
                            {[0, 1, 2].map((line) => <div key={line} className="h-px bg-line" />)}
                        </div>
                        <div className="absolute inset-0 flex">
                            {points.map(({ date, count }, index) => (
                                // The whole column reacts, the bar itself may be tiny.
                                <div key={date} className="flex min-w-0 flex-1 items-end justify-center px-px" onPointerEnter={() => setHoveredIndex(index)}>
                                    <div
                                        className={`w-full max-w-6 rounded-t-sm bg-sky transition-opacity ${hoveredIndex === null || hoveredIndex === index ? '' : 'opacity-50'}`}
                                        style={{ height: `${count / max * 100}%`, minHeight: count > 0 ? 2 : 0 }}
                                    />
                                </div>
                            ))}
                        </div>
                        {hovered && hoveredIndex !== null ? (
                            <ChartTooltip left={center(hoveredIndex)} top={`${100 - hovered.count / max * 100}%`} label={longDate(hovered.date)}>
                                {t('dashboard.stats.roomCount', { count: hovered.count, value: formatCount(hovered.count) })}
                            </ChartTooltip>
                        ) : null}
                    </div>
                    <div className="relative mt-2 h-4 text-xs text-muted">
                        {points.map(({ date }, index) => index % labelStep === 0 ? (
                            <span
                                key={date}
                                className={`absolute whitespace-nowrap ${index / labelStep % 2 === 1 ? 'max-sm:hidden' : ''}`}
                                style={{ left: `${center(index)}%`, transform: 'translateX(-50%)' }}
                            >
                                {shortDate(date)}
                            </span>
                        ) : null)}
                    </div>
                </div>
            </div>
        </div>
    )
}
