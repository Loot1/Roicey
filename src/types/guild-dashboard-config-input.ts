export interface GuildDashboardConfigInput {
    categoryId: string
    createChannelId: string
    logChannelId: string
    defaultMaxMembers: number
    defaultRecordingDurationSeconds: number
    /** Empty: the bot's default name */
    defaultVoiceRoomName: string
    renameEnabled: boolean
    deleteEnabled: boolean
    audioMessageEnabled: boolean
    transcriptEnabled: boolean
    transcriptTextEnabled: boolean
    adminRolesIds: string[]
}
