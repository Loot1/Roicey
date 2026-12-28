export type VoiceRoomDeletionReason = 'EMPTY' | 'BUTTON' | 'MANUAL' | 'OFFLINE'

export type DashboardLogMember = {
    id: string
    /** `null`: no longer on the server */
    name: string | null
}

export type DashboardLogRoom = {
    id: string
    /** Only known while the channel exists */
    name: string | null
    active: boolean
}

export type DashboardLogEvent = {
    /** Unique across event types */
    id: string
    at: string
} & (
    | {
        type: 'room_created'
        room: DashboardLogRoom
        /** Current or last owner: the creator is not kept after a transfer */
        owner: DashboardLogMember
        /** `null`: open, or closed before deletions were dated */
        deletedAt: string | null
    }
    | {
        type: 'room_deleted'
        room: DashboardLogRoom
        owner: DashboardLogMember
        createdAt: string
        deletionReason: VoiceRoomDeletionReason | null
    }
    | {
        type: 'ban' | 'unban'
        room: DashboardLogRoom | null
        executor: DashboardLogMember | null
        target: DashboardLogMember
        /** The ban's reason, for both types */
        reason: string
    }
    | {
        type: 'record_restriction'
        executor: DashboardLogMember
        target: DashboardLogMember
        reason: string | null
    }
)

export type DashboardLogsPage = {
    events: DashboardLogEvent[]
    /** Sent back as `before` to load older events; `null` on the last page */
    nextBefore: string | null
}

export type DashboardLogsFilters = {
    category: '' | 'rooms' | 'moderation'
    search: string
    /** Number of days, empty for the whole history */
    days: string
}
