/** Choices offered by the filters of the logs. An empty value filters nothing. */
export const LOGS_CATEGORIES = [
    { id: '', label: 'dashboard.logs.categoryAll' },
    { id: 'rooms', label: 'dashboard.logs.categoryRooms' },
    { id: 'moderation', label: 'dashboard.logs.categoryModeration' },
] as const

export const LOGS_PERIODS = [
    { days: '', label: 'dashboard.logs.periodAll' },
    { days: '7', label: 'dashboard.logs.period7' },
    { days: '30', label: 'dashboard.logs.period30' },
] as const
