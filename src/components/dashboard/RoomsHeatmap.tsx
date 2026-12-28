import { Fragment, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChartTooltip } from './ChartTooltip'

const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
/** From no room to the busiest hours. */
const LEVELS = ['bg-chip', 'bg-sky/30', 'bg-sky/50', 'bg-sky/75', 'bg-sky'] as const

type Cell = { day: number, hour: number }

/** Rooms created per weekday (Monday first) and hour. */
export function RoomsHeatmap({ heatmap }: { heatmap: number[][] }) {
    const { t, i18n } = useTranslation()
    const [hovered, setHovered] = useState<Cell | null>(null)

    const { shortDays, longDays, formatHour } = useMemo(() => {
        // 1 January 2024 is a Monday.
        const weekdays = (weekday: 'short' | 'long') => heatmap.map((_, day) => new Intl.DateTimeFormat(i18n.language, { weekday, timeZone: 'UTC' }).format(Date.UTC(2024, 0, 1 + day)))
        const hourFormat = new Intl.DateTimeFormat(i18n.language, { hour: 'numeric', timeZone: 'UTC' })
        return { shortDays: weekdays('short'), longDays: weekdays('long'), formatHour: (hour: number) => hourFormat.format(Date.UTC(2024, 0, 1, hour)) }
    }, [heatmap, i18n.language])

    const max = Math.max(...heatmap.flat())
    const peakDay = heatmap.findIndex((hours) => hours.includes(max))
    const levelOf = (count: number) => LEVELS[count === 0 ? 0 : Math.ceil(count / max * (LEVELS.length - 1))]
    const cellLabel = ({ day, hour }: Cell) => t('dashboard.stats.heatmapSlot', { day: longDays[day], hour: formatHour(hour) })

    return (
        <div className="flex flex-col gap-4">
            {max > 0 ? (
                <p className="text-[15px] text-body">
                    {t('dashboard.stats.heatmapPeak', { slot: cellLabel({ day: peakDay, hour: heatmap[peakDay].indexOf(max) }) })}
                </p>
            ) : null}

            <div className="relative">
                {/* On the table itself, sr-only would not limit its size. */}
                <div className="sr-only">
                    <table>
                        <caption>{t('dashboard.stats.heatmapTitle')}</caption>
                        <thead>
                            <tr>
                                <th scope="col">{t('dashboard.stats.dayColumn')}</th>
                                {HOURS.map((hour) => <th key={hour} scope="col">{formatHour(hour)}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {heatmap.map((hours, day) => (
                                <tr key={day}>
                                    <th scope="row">{longDays[day]}</th>
                                    {hours.map((count, hour) => <td key={hour}>{count}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div
                    aria-hidden="true"
                    className="grid grid-cols-[2.5rem_repeat(24,minmax(0,1fr))] text-xs text-muted"
                    onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHovered(null) }}
                >
                    {heatmap.map((hours, day) => (
                        <Fragment key={day}>
                            <span className="flex items-center">{shortDays[day]}</span>
                            {hours.map((count, hour) => (
                                // The padding is the gap between cells: the pointer never falls between two.
                                <div key={hour} className="relative h-7 p-px" onPointerEnter={() => setHovered({ day, hour })}>
                                    <div className={`h-full rounded-sm ${levelOf(count)} ${hovered?.day === day && hovered.hour === hour ? 'outline-2 outline-base-content' : ''}`} />
                                </div>
                            ))}
                        </Fragment>
                    ))}
                    <span />
                    {HOURS.filter((hour) => hour % 6 === 0).map((hour) => <span key={hour} className="col-span-6 pt-1.5">{formatHour(hour)}</span>)}
                </div>

                {hovered ? (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-10">
                        <ChartTooltip left={(hovered.hour + 0.5) / 24 * 100} top={`${hovered.day * 1.75}rem`} label={cellLabel(hovered)}>
                            {t('dashboard.stats.roomCount', { count: heatmap[hovered.day][hovered.hour], value: heatmap[hovered.day][hovered.hour].toLocaleString(i18n.language) })}
                        </ChartTooltip>
                    </div>
                ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted">
                <p>{t('dashboard.stats.heatmapTimezone')}</p>
                <div aria-hidden="true" className="flex items-center gap-2">
                    {t('dashboard.stats.heatmapLess')}
                    <span className="flex gap-0.5">{LEVELS.map((level) => <span key={level} className={`h-3.5 w-3.5 rounded-sm ${level}`} />)}</span>
                    {t('dashboard.stats.heatmapMore')}
                </div>
            </div>
        </div>
    )
}
