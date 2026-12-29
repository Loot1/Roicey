import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StatsPeriodCard, StatsView } from '../../components/dashboard'
import { DemoNotice } from '../../components/layouts/DemoNotice'
import { buildDemoServer, getDemoStats } from '../../config/demoServer'
import { seoMeta } from '../../config/seoMeta'
import type { Locale } from '../../config/seoRoutes'
import { useHydrated } from '../../hooks/useHydrated'
import { useLocale } from '../../hooks/useLocale'
import { DEFAULT_STATS_PERIOD, type StatsPeriod } from '../../utils/statsPeriods'

export function DemoStatsPage() {
    const { t } = useTranslation()
    const { locale } = useLocale()
    const hydrated = useHydrated()
    const [period, setPeriod] = useState<StatsPeriod>(DEFAULT_STATS_PERIOD)

    return (
        <div className="flex flex-col gap-4">
            <StatsPeriodCard period={period} onChange={setPeriod} />

            {/* The figures end today, in the visitor's timezone: they cannot be prerendered. */}
            {hydrated
                ? <DemoStats key={locale} locale={locale} period={period} />
                : <div className="skeleton h-[1600px] w-full rounded-2xl" aria-hidden="true" />}

            <DemoNotice>{t('demo.stats.notice')}</DemoNotice>
        </div>
    )
}

function DemoStats({ locale, period }: { locale: Locale, period: StatsPeriod }) {
    const [server] = useState(() => buildDemoServer(locale))
    const stats = useMemo(() => getDemoStats(server, period), [server, period])

    return <StatsView stats={stats} period={period} />
}

export default DemoStatsPage

export const meta = seoMeta('demoStats')
