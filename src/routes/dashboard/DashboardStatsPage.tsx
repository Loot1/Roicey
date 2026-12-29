import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Await, useLoaderData, useOutletContext, useRevalidator, useSearchParams, type ClientLoaderFunctionArgs } from 'react-router'
import { getGuildDashboardStats } from '../../api/discordAuth'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardPage, StatsPeriodCard, StatsView } from '../../components/dashboard'
import type { DashboardLayoutContextValue, DashboardStats } from '../../types'
import { guildIdForLoader } from '../../utils/dashboardGuild'
import { pageData, type PageData } from '../../utils/pageData'
import { DEFAULT_STATS_PERIOD, STATS_PERIODS, type StatsPeriod } from '../../utils/statsPeriods'

/** `stats` is `null` when they could not be loaded. */
type StatsData = { stats: DashboardStats | null }

/** The period lives in the URL. An unknown value counts as the default one. */
function readPeriod(params: URLSearchParams): StatsPeriod {
    return STATS_PERIODS.find(({ id }) => id === params.get('days'))?.id ?? DEFAULT_STATS_PERIOD
}

export async function clientLoader({ request }: ClientLoaderFunctionArgs): Promise<PageData<StatsData>> {
    return pageData(request, loadStats(request))
}

async function loadStats(request: Request): Promise<StatsData> {
    const guildId = await guildIdForLoader(request)

    if (!guildId) {
        return { stats: null }
    }

    const period = readPeriod(new URL(request.url).searchParams)

    try {
        return { stats: await getGuildDashboardStats(guildId, period === 'all' ? null : period) }
    } catch {
        return { stats: null }
    }
}

export function DashboardStatsPage() {
    const { selectedGuildId } = useOutletContext<DashboardLayoutContextValue>()
    const { data } = useLoaderData<typeof clientLoader>()
    const { t } = useTranslation()
    const revalidator = useRevalidator()
    const [searchParams, setSearchParams] = useSearchParams()
    const period = readPeriod(searchParams)

    const selectPeriod = (value: StatsPeriod) => {
        const next = new URLSearchParams(searchParams)
        next.set('days', value)
        setSearchParams(next, { preventScrollReset: true })
    }

    return (
        <DashboardPage
            title={t('dashboard.stats.title')}
            description={t('dashboard.stats.description')}
            actions={<ButtonOne label={t('dashboard.stats.refreshButton')} variant="outline" Icon={ArrowPathIcon} onClick={() => { void revalidator.revalidate() }} loading={revalidator.state === 'loading'} />}
        >
            <StatsPeriodCard period={period} onChange={selectPeriod} />

            {/* Keyed by server and period, so the skeleton shows while other statistics load. */}
            <Suspense key={`${selectedGuildId}|${period}`} fallback={<StatsSkeleton />}>
                <Await resolve={data}>
                    {({ stats }) => stats
                        ? <StatsView stats={stats} period={period} />
                        : <DashboardAlert tone="error">{t('dashboard.stats.loadError')}</DashboardAlert>}
                </Await>
            </Suspense>
        </DashboardPage>
    )
}

function StatsSkeleton() {
    const { t } = useTranslation()

    return (
        <div aria-busy="true">
            <span className="sr-only">{t('dashboard.stats.loading')}</span>
            <div aria-hidden="true" className="flex flex-col gap-4">
                <div className="@container">
                    <div className="grid gap-4 @xl:grid-cols-2 @7xl:grid-cols-4">
                        {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-32 w-full rounded-2xl" />)}
                    </div>
                </div>
                {Array.from({ length: 2 }, (_, index) => <div key={index} className="skeleton h-80 w-full rounded-2xl" />)}
            </div>
        </div>
    )
}

export default DashboardStatsPage
