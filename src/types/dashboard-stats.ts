export type DashboardStatsMember = {
    id: string
    /** `null`: no longer on the server */
    name: string | null
    avatarUrl: string | null
}

export type DashboardStatsTotal = {
    count: number
    /** Same length of time, just before. `null`: whole history, or Voicey was not there yet */
    previousCount: number | null
}

export type DashboardStatsRank = {
    member: DashboardStatsMember
    count: number
}

export type DashboardStatsBannedMember = DashboardStatsRank & {
    lastBanAt: string
    lastReason: string
}

export type DashboardStatsActivity = {
    unit: 'day' | 'month'
    /** Oldest first, without gaps. `date` is YYYY-MM-DD, the first of the month for months */
    points: { date: string, count: number }[]
}

export type DashboardStats = {
    rooms: DashboardStatsTotal
    /** Different members who created a room */
    creators: DashboardStatsTotal
    bans: DashboardStatsTotal
    /** `null`: no closed room with a known lifetime */
    lifetime: { roomCount: number, averageSeconds: number, medianSeconds: number } | null
    /** YYYY-MM-DD, since when lifetimes and creators are stored */
    trackedSince: string
    /** Some rooms are older than `trackedSince`: their last owner stands for their creator */
    creatorsEstimated: boolean
    activity: DashboardStatsActivity
    /** Rooms created per weekday (Monday first) and hour, in the visitor's timezone */
    heatmap: number[][]
    topCreators: DashboardStatsRank[]
    topBanners: DashboardStatsRank[]
    mostBanned: DashboardStatsBannedMember[]
}
