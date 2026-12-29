import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardStateCard, LogsDays, LogsFiltersCard } from '../../components/dashboard'
import { DemoNotice } from '../../components/layouts/DemoNotice'
import { buildDemoServer, getDemoLogs } from '../../config/demoServer'
import { seoMeta } from '../../config/seoMeta'
import type { Locale } from '../../config/seoRoutes'
import { useHydrated } from '../../hooks/useHydrated'
import { useLocale } from '../../hooks/useLocale'
import type { DashboardLogsFilters } from '../../types'

const NO_FILTERS: DashboardLogsFilters = { category: '', search: '', days: '' }
const PAGE_SIZE = 20

export function DemoLogsPage() {
    const { t } = useTranslation()
    const { locale } = useLocale()
    const hydrated = useHydrated()
    const [filters, setFilters] = useState(NO_FILTERS)
    const [shownCount, setShownCount] = useState(PAGE_SIZE)

    const applyFilters = (changes: Partial<DashboardLogsFilters>) => {
        setFilters({ ...filters, ...changes })
        setShownCount(PAGE_SIZE)
    }

    return (
        <div className="flex flex-col gap-4">
            <LogsFiltersCard filters={filters} onChange={applyFilters} />

            {/* The events end now, in the visitor's timezone: they cannot be prerendered. */}
            {hydrated
                ? <DemoLogs key={locale} locale={locale} filters={filters} shownCount={shownCount} onShowMore={() => setShownCount(shownCount + PAGE_SIZE)} />
                : <div className="skeleton h-[1500px] w-full rounded-2xl" aria-hidden="true" />}

            <DemoNotice>{t('demo.logs.notice')}</DemoNotice>
        </div>
    )
}

type DemoLogsProps = {
    locale: Locale
    filters: DashboardLogsFilters
    shownCount: number
    onShowMore: () => void
}

function DemoLogs({ locale, filters, shownCount, onShowMore }: DemoLogsProps) {
    const { t } = useTranslation()
    const [server] = useState(() => buildDemoServer(locale))
    const events = useMemo(() => getDemoLogs(server, filters), [server, filters])
    const shownEvents = useMemo(() => events.slice(0, shownCount), [events, shownCount])

    if (events.length === 0) {
        return <DashboardStateCard Icon={MagnifyingGlassIcon}>{t('dashboard.logs.noResults')}</DashboardStateCard>
    }

    return (
        <>
            <LogsDays events={shownEvents} />
            {shownCount < events.length
                ? <ButtonOne className="self-center" label={t('dashboard.logs.loadMore')} variant="outline" onClick={onShowMore} />
                : null}
        </>
    )
}

export default DemoLogsPage

export const meta = seoMeta('demoLogs')
