/** Periods offered by the statistics, in days. */
export const STATS_PERIODS = [
    { id: '7', label: 'dashboard.stats.period7' },
    { id: '30', label: 'dashboard.stats.period30' },
    { id: '90', label: 'dashboard.stats.period90' },
    { id: 'all', label: 'dashboard.stats.periodAll' },
] as const

export type StatsPeriod = (typeof STATS_PERIODS)[number]['id']

export const DEFAULT_STATS_PERIOD: StatsPeriod = '30'
