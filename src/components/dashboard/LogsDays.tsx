import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { DashboardLogEvent } from '../../types'
import { LogEventRow } from './LogEventRow'

/** The events, newest first, under the day they happened. */
export function LogsDays({ events }: { events: DashboardLogEvent[] }) {
    const { i18n } = useTranslation()
    const days = useMemo(() => groupByDay(events, i18n.language), [events, i18n.language])

    return (
        <>
            {days.map((day) => (
                <section key={day.key} className="flex flex-col gap-2.5">
                    <h2 className="eyebrow mt-1 text-xs text-muted">{day.label}</h2>
                    <ul className="rounded-2xl border border-line bg-surface">
                        {day.events.map((event) => <LogEventRow key={event.id} event={event} />)}
                    </ul>
                </section>
            ))}
        </>
    )
}

type LogsDay = { key: string, label: string, events: DashboardLogEvent[] }

/** Splits the events, already sorted, by day in the visitor's timezone. */
function groupByDay(events: DashboardLogEvent[], locale: string): LogsDay[] {
    const today = new Date()
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
    const relativeFormat = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
    const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
    const days: LogsDay[] = []

    for (const event of events) {
        const date = new Date(event.at)
        const key = date.toDateString()
        const currentDay = days.at(-1)

        if (currentDay?.key === key) {
            currentDay.events.push(event)
            continue
        }

        const label = key === today.toDateString()
            ? relativeFormat.format(0, 'day')
            : key === yesterday.toDateString() ? relativeFormat.format(-1, 'day') : dateFormat.format(date)
        days.push({ key, label, events: [event] })
    }

    return days
}
