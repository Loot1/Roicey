import { ArrowPathIcon, ChartBarIcon, ClockIcon, NoSymbolIcon, ShieldCheckIcon, SpeakerWaveIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { Suspense, type ComponentType, type ReactNode, type SVGProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Await, useLoaderData, useOutletContext, useRevalidator, useSearchParams, type ClientLoaderFunctionArgs } from 'react-router'
import { getGuildDashboardStats } from '../../api/discordAuth'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardCard, DashboardField, DashboardPage, DashboardStateCard, MemberRanking, RoomsActivityChart, RoomsHeatmap } from '../../components/dashboard'
import { DocsTable, type DocsTableColumn } from '../../components/docs/DocsTable'
import { IconTile } from '../../components/ui'
import { useFormatDateTime } from '../../hooks/useFormatDateTime'
import type { DashboardLayoutContextValue, DashboardStats, DashboardStatsBannedMember, DashboardStatsTotal } from '../../types'
import { formatLifetime } from '../../utils'
import { guildIdForLoader } from '../../utils/dashboardGuild'
import { pageData, type PageData } from '../../utils/pageData'

/** `stats` is `null` when they could not be loaded. */
type StatsData = { stats: DashboardStats | null }

const PERIODS = [
    { id: '7', label: 'dashboard.stats.period7' },
    { id: '30', label: 'dashboard.stats.period30' },
    { id: '90', label: 'dashboard.stats.period90' },
    { id: 'all', label: 'dashboard.stats.periodAll' },
] as const

type Period = (typeof PERIODS)[number]['id']

const DEFAULT_PERIOD: Period = '30'

/** The period lives in the URL. An unknown value counts as the default one. */
function readPeriod(params: URLSearchParams): Period {
    return PERIODS.find(({ id }) => id === params.get('days'))?.id ?? DEFAULT_PERIOD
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

    const selectPeriod = (value: string) => {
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
            <DashboardCard>
                <div className="w-full sm:w-56">
                    <DashboardField label={t('dashboard.stats.periodLabel')}>
                        <select className="select w-full border-edge" value={period} onChange={(event) => selectPeriod(event.target.value)}>
                            {PERIODS.map(({ id, label }) => <option key={id} value={id}>{t(label)}</option>)}
                        </select>
                    </DashboardField>
                </div>
            </DashboardCard>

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
                <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                    {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-32 w-full rounded-2xl" />)}
                </div>
                {Array.from({ length: 2 }, (_, index) => <div key={index} className="skeleton h-80 w-full rounded-2xl" />)}
            </div>
        </div>
    )
}

function StatsView({ stats, period }: { stats: DashboardStats, period: Period }) {
    const { t, i18n } = useTranslation()

    if (stats.rooms.count === 0 && stats.bans.count === 0) {
        return <DashboardStateCard Icon={ChartBarIcon}>{t(period === 'all' ? 'dashboard.stats.empty' : 'dashboard.stats.emptyPeriod')}</DashboardStateCard>
    }

    const formatNumber = (value: number) => value.toLocaleString(i18n.language, { maximumFractionDigits: 1 })
    const trackedSince = new Intl.DateTimeFormat(i18n.language, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(stats.trackedSince))

    const comparison = ({ count, previousCount }: DashboardStatsTotal) => {
        if (previousCount === null) {
            return null
        }

        // No percentage from zero.
        return previousCount === 0
            ? t('dashboard.stats.previousNone', { days: period })
            : t('dashboard.stats.previousChange', {
                change: (count / previousCount - 1).toLocaleString(i18n.language, { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' }),
                days: period,
            })
    }

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                <StatCard Icon={SpeakerWaveIcon} label={t('dashboard.stats.roomsLabel')} value={formatNumber(stats.rooms.count)}>
                    {comparison(stats.rooms)}
                </StatCard>
                <StatCard Icon={UserGroupIcon} label={t('dashboard.stats.creatorsLabel')} value={formatNumber(stats.creators.count)}>
                    {comparison(stats.creators)}
                </StatCard>
                <StatCard Icon={ClockIcon} label={t('dashboard.stats.lifetimeLabel')} value={stats.lifetime ? formatLifetime(stats.lifetime.averageSeconds) : t('dashboard.stats.lifetimeUnknown')}>
                    {stats.lifetime ? <span className="block">{t('dashboard.stats.lifetimeMedian', { duration: formatLifetime(stats.lifetime.medianSeconds) })}</span> : null}
                    <span className="block text-muted">{t('dashboard.stats.lifetimeSince', { date: trackedSince })}</span>
                </StatCard>
                <StatCard Icon={NoSymbolIcon} tone="coral" label={t('dashboard.stats.bansLabel')} value={formatNumber(stats.bans.count)}>
                    {stats.rooms.count > 0 ? <span className="block">{t('dashboard.stats.banRate', { rate: formatNumber(stats.bans.count / stats.rooms.count * 100) })}</span> : null}
                    {comparison(stats.bans)}
                </StatCard>
            </div>

            {stats.rooms.count > 0 ? (
                <>
                    <DashboardCard title={t('dashboard.stats.activityTitle')}>
                        <RoomsActivityChart activity={stats.activity} />
                    </DashboardCard>
                    <DashboardCard title={t('dashboard.stats.heatmapTitle')}>
                        <RoomsHeatmap heatmap={stats.heatmap} />
                    </DashboardCard>
                </>
            ) : null}

            <div className="grid items-start gap-4 xl:grid-cols-2">
                {stats.topCreators.length > 0 ? (
                    <DashboardCard title={t('dashboard.stats.topCreatorsTitle')}>
                        <MemberRanking ranks={stats.topCreators} tone="sky" />
                        {stats.creatorsEstimated ? <p className="text-sm text-muted">{t('dashboard.stats.creatorsEstimated', { date: trackedSince })}</p> : null}
                    </DashboardCard>
                ) : null}
                {stats.topBanners.length > 0 ? (
                    <DashboardCard title={t('dashboard.stats.topBannersTitle')}>
                        <MemberRanking ranks={stats.topBanners} tone="coral" />
                    </DashboardCard>
                ) : null}
            </div>

            <section className="mt-2 flex flex-col gap-3">
                <h2 className="text-[22px] font-bold leading-snug">{t('dashboard.stats.mostBannedTitle')}</h2>
                {stats.mostBanned.length > 0
                    ? <MostBannedTable members={stats.mostBanned} />
                    : <DashboardStateCard Icon={ShieldCheckIcon}>{t('dashboard.stats.noBans')}</DashboardStateCard>}
            </section>
        </>
    )
}

type StatCardProps = {
    Icon: ComponentType<SVGProps<SVGSVGElement>>
    tone?: 'sky' | 'coral'
    label: string
    value: string
    children?: ReactNode
}

function StatCard({ Icon, tone = 'sky', label, value, children }: StatCardProps) {
    return (
        <div className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <IconTile Icon={Icon} tone={tone} />
            <div className="flex min-w-0 flex-col gap-1">
                <p className="eyebrow text-xs text-muted">{label}</p>
                <p className="text-[22px] font-bold leading-snug">{value}</p>
                {children ? <div className="text-sm text-body">{children}</div> : null}
            </div>
        </div>
    )
}

function MostBannedTable({ members }: { members: DashboardStatsBannedMember[] }) {
    const { t, i18n } = useTranslation()
    const formatDateTime = useFormatDateTime()

    const columns: DocsTableColumn<DashboardStatsBannedMember>[] = [
        {
            key: 'member',
            header: t('dashboard.stats.memberColumn'),
            render: ({ member }) => (
                <>
                    {member.name ? <strong className="block text-base-content wrap-anywhere">{member.name}</strong> : null}
                    <span className="font-mono text-[13px] text-muted">{member.id}</span>
                </>
            ),
        },
        {
            key: 'count',
            header: t('dashboard.stats.bansLabel'),
            headerClassName: 'text-right',
            cellClassName: 'text-right font-bold tabular-nums',
            render: ({ count }) => count.toLocaleString(i18n.language),
        },
        {
            key: 'lastBan',
            header: t('dashboard.stats.lastBanColumn'),
            cellClassName: 'whitespace-nowrap',
            render: ({ lastBanAt }) => <time dateTime={lastBanAt}>{formatDateTime(lastBanAt)}</time>,
        },
        {
            key: 'reason',
            header: t('dashboard.stats.lastReasonColumn'),
            cellClassName: 'min-w-56 wrap-anywhere',
            render: ({ lastReason }) => lastReason,
        },
    ]

    return <DocsTable columns={columns} rows={members} rowKey={({ member }) => member.id} />
}

export default DashboardStatsPage
