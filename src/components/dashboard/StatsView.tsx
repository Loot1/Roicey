import { ChartBarIcon, ClockIcon, NoSymbolIcon, ShieldCheckIcon, SpeakerWaveIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import type { ComponentType, ReactNode, SVGProps } from 'react'
import { useTranslation } from 'react-i18next'
import { useFormatDateTime } from '../../hooks/useFormatDateTime'
import type { DashboardStats, DashboardStatsBannedMember, DashboardStatsTotal } from '../../types'
import { formatLifetime } from '../../utils'
import type { StatsPeriod } from '../../utils/statsPeriods'
import { DocsTable, type DocsTableColumn } from '../docs/DocsTable'
import { IconTile } from '../ui'
import { DashboardCard } from './DashboardCard'
import { DashboardStateCard } from './DashboardStateCard'
import { MemberRanking } from './MemberRanking'
import { RoomsActivityChart } from './RoomsActivityChart'
import { RoomsHeatmap } from './RoomsHeatmap'

/** Every figure of a period: totals, charts, then rankings. */
export function StatsView({ stats, period }: { stats: DashboardStats, period: StatsPeriod }) {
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
            {/* Columns follow the width of the page, not of the screen: the demo frames it in a narrower column. */}
            <div className="@container">
                <div className="grid gap-4 @xl:grid-cols-2 @7xl:grid-cols-4">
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
