export interface TranscriptUser {
    id: string
    username: string
    displayName: string
    avatarUrl: string | null
    /** `#rrggbb`, null for the default colour */
    color: string | null
    bot: boolean
    verifiedBot: boolean
}

export interface TranscriptAttachment {
    id: string
    name: string
    url: string
    contentType: string | null
    size: number
    width: number | null
    height: number | null
    spoiler: boolean
    description: string | null
}

export interface TranscriptEmoji {
    id: string | null
    name: string | null
    animated?: boolean
}

export interface TranscriptMedia {
    url: string
    proxy_url?: string
    width?: number | null
    height?: number | null
    content_type?: string
}

/** Embed as sent by the Discord API, limited to what is displayed. */
export interface TranscriptEmbed {
    type?: string
    title?: string
    description?: string
    url?: string
    timestamp?: string
    color?: number
    author?: { name: string, url?: string, icon_url?: string, proxy_icon_url?: string }
    provider?: { name?: string }
    footer?: { text: string, icon_url?: string, proxy_icon_url?: string }
    image?: TranscriptMedia
    thumbnail?: TranscriptMedia
    video?: Partial<TranscriptMedia>
    fields?: { name: string, value: string, inline?: boolean }[]
}

/**
 * Message component as sent by the Discord API. One loose shape rather than a
 * union: Discord adds component types regularly, and an archive may hold some
 * this version of the dashboard does not know.
 */
export interface TranscriptComponent {
    type: number
    components?: TranscriptComponent[]
    accessory?: TranscriptComponent
    content?: string
    accent_color?: number | null
    spoiler?: boolean
    divider?: boolean
    spacing?: number
    media?: TranscriptMedia
    items?: { media: TranscriptMedia, description?: string | null, spoiler?: boolean }[]
    description?: string | null
    file?: TranscriptMedia
    name?: string
    size?: number
    style?: number
    label?: string
    emoji?: TranscriptEmoji
    url?: string
    disabled?: boolean
    placeholder?: string
    options?: { label: string, default?: boolean, emoji?: TranscriptEmoji }[]
}

export interface TranscriptMessageBody {
    content: string
    flags: number
    attachments: TranscriptAttachment[]
    embeds: TranscriptEmbed[]
    components: TranscriptComponent[]
    /** `url` is null for the animated stickers that are not images */
    stickers: { id: string, name: string, url: string | null }[]
}

export interface TranscriptMessage extends TranscriptMessageBody {
    id: string
    type: number
    /** Key in `users` */
    authorId: string
    createdAt: string
    editedAt: string | null
    /** `content` is null when the original message is not in the transcript */
    reply: { messageId: string, authorId: string | null, content: string | null } | null
    command: { userId: string, name: string } | null
    reactions: { emoji: TranscriptEmoji, count: number }[]
    poll: { question: string, answers: { text: string | null, emoji: TranscriptEmoji | null, votes: number }[] } | null
    forwarded: TranscriptMessageBody[]
}

export interface DashboardTranscript {
    source: string
    sourceMessageUrl: string | null
    voiceRoomId: string
    voiceRoomName: string
    guildId: string
    guildName: string
    ownerId: string | null
    openedAt: string
    closedAt: string
    /** Some messages are missing: too many of them, or a channel deleted by hand */
    incomplete: boolean
    users: Record<string, TranscriptUser>
    roles: Record<string, { name: string, color: string | null }>
    channels: Record<string, { name: string, voice: boolean }>
    messages: TranscriptMessage[]
    /** Files kept in the archive, found by the URL the messages use */
    files: { url: string, name: string, contentType: string, sizeBytes: number }[]
}
