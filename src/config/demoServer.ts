import type { DashboardLogEvent, DashboardLogsFilters, DashboardStats, DashboardStatsRank, DashboardStatsTotal } from '../types'
import type { StatsPeriod } from '../utils/statsPeriods'
import type { Locale } from './seoRoutes'

/**
 * The made-up server behind the statistics and logs demos.
 *
 * Its rooms and bans are drawn once, then both pages read them the way the API
 * reads its database: a figure of the statistics can be found in the logs. The
 * draw is seeded by the hour, so both pages show the same history for a whole
 * day, and it always ends now. Hence, never build it while prerendering.
 */

type DemoMember = { id: string, name: string }

type DemoRoom = {
    id: string
    owner: DemoMember
    createdAt: number
    /** In the future when the room is still open */
    deletedAt: number
    deletionReason: 'EMPTY' | 'BUTTON' | 'MANUAL'
}

type DemoBan = {
    id: string
    room: DemoRoom
    executor: DemoMember
    target: DemoMember
    reason: string
    createdAt: number
    unbannedAt: number | null
}

type DemoRestriction = {
    id: string
    executor: DemoMember
    target: DemoMember
    reason: string
    createdAt: number
}

export type DemoServer = {
    now: number
    startedAt: number
    locale: Locale
    rooms: DemoRoom[]
    bans: DemoBan[]
    restrictions: DemoRestriction[]
}

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const HISTORY_MONTHS = 14
const DISCORD_EPOCH = 1_420_070_400_000

const REASONS: Record<Locale, { bans: string[], restrictions: string[], roomOf: (name: string) => string }> = {
    fr: {
        bans: ['Insultes répétées', 'Micro ouvert avec de la musique', 'Cris dans le micro', 'Provocations envers un membre', 'Entre et sort du salon en boucle', 'Propos déplacés'],
        restrictions: ['Enregistrements lancés sans motif', 'Motifs d\'enregistrement fantaisistes'],
        roomOf: (name) => `Salon de ${name}`,
    },
    en: {
        bans: ['Repeated insults', 'Open mic playing music', 'Screaming into the mic', 'Provoking another member', 'Joining and leaving in a loop', 'Inappropriate remarks'],
        restrictions: ['Recordings started for no reason', 'Joke recording reasons'],
        roomOf: (name) => `Room of ${name}`,
    },
}

const NAMES = [
    'Lina', 'Milo', 'Nora', 'Maël', 'Sacha', 'Inès', 'Noah', 'Jade', 'Tom', 'Aria', 'Hugo', 'Zoé', 'Léo', 'Mila', 'Yanis',
    'Chloé', 'Enzo', 'Lou', 'Nathan', 'Rose', 'Adam', 'Eva', 'Axel', 'Lena', 'Robin', 'Alix', 'Théo', 'Ambre', 'Oscar', 'Iris',
]
const MEMBER_COUNT = 160
/** Share of the rooms created by each of the most active members; the others split the rest. */
const REGULAR_SHARES = [0.052, 0.045, 0.039, 0.034, 0.03, 0.026, 0.023, 0.02]

/** Rooms created per hour on an ordinary day, from midnight. */
const HOURLY_RATES = [0.35, 0.2, 0.1, 0.04, 0.02, 0.01, 0.02, 0.04, 0.08, 0.12, 0.2, 0.25, 0.3, 0.4, 0.5, 0.5, 0.6, 0.8, 1, 1.1, 1.6, 1.9, 1.5, 0.9]
/** Monday first. */
const WEEKDAY_RATES = [0.7, 0.75, 0.95, 0.8, 1.25, 1.5, 1.2]

const memberId = (index: number) => String(290_100_000_000_000_000n + BigInt(index + 1))

const MEMBERS: DemoMember[] = Array.from({ length: MEMBER_COUNT }, (_, index) => ({
    id: memberId(index),
    name: NAMES[index] ?? `${NAMES[index % NAMES.length].toLowerCase()}_${index}`,
}))
const MODERATORS = [MEMBERS[2], MEMBERS[0], MEMBERS[6], MEMBERS[13]]
const TROUBLEMAKERS: DemoMember[] = ['Zed', 'kraken_77', 'Pixel', 'xX_Nox_Xx', 'Tartine', 'Gobelin', 'mute_me', 'Bruno', 'Faucon', 'Lapinou', 'o7', 'Vortex']
    .map((name, index) => ({ id: memberId(500 + index), name }))

/** Mulberry32: the same seed always gives the same numbers, from 0 to 1. */
function createRandom(seed: number): () => number {
    let state = Math.imul(seed, 0x9E3779B1) >>> 0

    return () => {
        state = (state + 0x6D2B79F5) >>> 0
        let value = Math.imul(state ^ (state >>> 15), state | 1)
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
        return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296
    }
}

/** Favours the first items. */
const pickFirst = <T>(items: T[], random: number): T => items[Math.floor(random ** 1.8 * items.length)]

function pickCreator(random: number): DemoMember {
    let rest = random

    for (const [index, share] of REGULAR_SHARES.entries()) {
        if (rest < share) {
            return MEMBERS[index]
        }
        rest -= share
    }

    const others = MEMBERS.slice(REGULAR_SHARES.length)
    const regularsShare = random - rest
    return others[Math.min(others.length - 1, Math.floor(rest / (1 - regularsShare) * others.length))]
}

/** Local days as whole numbers, whatever the changes of the clocks. */
const dayNumber = (date: Date) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / (24 * HOUR_MS))
const snowflake = (timestamp: number, sequence: number) => String((BigInt(timestamp - DISCORD_EPOCH) << 22n) + BigInt(sequence))

export function buildDemoServer(locale: Locale): DemoServer {
    const today = new Date()
    const now = today.getTime()
    const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
    const start = new Date(today.getFullYear(), today.getMonth() - HISTORY_MONTHS, 9)
    const server: DemoServer = { now, startedAt: start.getTime(), locale, rooms: [], bans: [], restrictions: [] }

    for (let day = start; day <= today; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
        const weekday = (day.getDay() + 6) % 7
        const growth = 0.4 + 0.6 * (day.getTime() - server.startedAt) / (midnight - server.startedAt)
        const dayRate = WEEKDAY_RATES[weekday] * growth * (0.75 + createRandom(dayNumber(day))() * 0.5)

        for (let hour = 0; hour < 24; hour += 1) {
            const random = createRandom(dayNumber(day) * 24 + hour)
            const afternoon = (weekday === 2 || weekday >= 5) && hour >= 13 && hour < 19 ? 1.7 : 1
            const roomCount = Math.floor(HOURLY_RATES[hour] * dayRate * afternoon + random())

            for (let index = 0; index < roomCount; index += 1) {
                const createdAt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour).getTime() + Math.floor(random() * HOUR_MS)
                addRoom(server, createdAt, index, random)
            }
        }
    }

    return server
}

function addRoom(server: DemoServer, createdAt: number, index: number, random: () => number) {
    // Every number is drawn before leaving: what follows must not depend on the time of the visit.
    const [creator, lifetime, ending, banned, banTime, byModerator, moderator, target, reason, unbanned, restricted] = Array.from({ length: 11 }, random)

    if (createdAt >= server.now) {
        return
    }

    const lifetimeMs = Math.round((3 + 230 * lifetime ** 2.6) * MINUTE_MS)
    const room: DemoRoom = {
        id: snowflake(createdAt, index),
        owner: pickCreator(creator),
        createdAt,
        deletedAt: createdAt + lifetimeMs,
        deletionReason: ending < 0.88 ? 'EMPTY' : ending < 0.98 ? 'BUTTON' : 'MANUAL',
    }
    server.rooms.push(room)

    const reasons = REASONS[server.locale]
    const bannedAt = createdAt + Math.round(lifetimeMs * (0.2 + banTime * 0.5))

    if (banned < 0.05 && bannedAt < server.now) {
        const unbannedAt = bannedAt + Math.round(lifetimeMs * 0.25)
        server.bans.push({
            id: snowflake(bannedAt, index),
            room,
            executor: byModerator < 0.65 ? pickFirst(MODERATORS, moderator) : room.owner,
            target: pickFirst(TROUBLEMAKERS, target),
            reason: pickFirst(reasons.bans, reason),
            createdAt: bannedAt,
            unbannedAt: unbanned < 0.2 && unbannedAt < server.now ? unbannedAt : null,
        })
    }

    if (restricted < 0.006 && room.deletedAt < server.now) {
        server.restrictions.push({
            id: snowflake(room.deletedAt, index),
            executor: pickFirst(MODERATORS, moderator),
            target: pickFirst(TROUBLEMAKERS, target),
            reason: pickFirst(reasons.restrictions, reason),
            createdAt: room.deletedAt,
        })
    }
}

/** Members by number of entries, the highest first. */
function rank<T>(entries: T[], memberOf: (entry: T) => DemoMember, size: number): (DashboardStatsRank & { entries: T[] })[] {
    const byMember = new Map<DemoMember, T[]>()

    for (const entry of entries) {
        const member = memberOf(entry)
        const memberEntries = byMember.get(member)

        if (memberEntries) {
            memberEntries.push(entry)
        } else {
            byMember.set(member, [entry])
        }
    }

    return [...byMember]
        .sort(([left, leftEntries], [right, rightEntries]) => rightEntries.length - leftEntries.length || left.id.localeCompare(right.id))
        .slice(0, size)
        .map(([member, memberEntries]) => ({ member: { ...member, avatarUrl: null }, count: memberEntries.length, entries: memberEntries }))
}

function countActivity(rooms: DemoRoom[], since: Date, now: number, unit: 'day' | 'month'): DashboardStats['activity'] {
    const toKey = (date: Date) => {
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        return unit === 'day' ? `${month}-${String(date.getDate()).padStart(2, '0')}` : `${month}-01`
    }
    const counts = new Map<string, number>()

    for (let day = since; day.getTime() <= now; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
        counts.set(toKey(day), 0)
    }
    for (const { createdAt } of rooms) {
        const key = toKey(new Date(createdAt))
        counts.set(key, (counts.get(key) ?? 0) + 1)
    }

    return { unit, points: Array.from(counts, ([date, count]) => ({ date, count })) }
}

/** The statistics the API would send for this server. */
export function getDemoStats(server: DemoServer, period: StatsPeriod): DashboardStats {
    const now = new Date(server.now)
    const days = period === 'all' ? null : Number(period)
    const shiftDays = (date: Date, count: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - count, date.getHours(), date.getMinutes(), date.getSeconds())
    const since = days ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1) : new Date(server.startedAt)

    const between = <T extends { createdAt: number }>(entries: T[], from: Date, to: Date) => entries.filter(({ createdAt }) => createdAt >= from.getTime() && createdAt <= to.getTime())
    const countCreators = (rooms: DemoRoom[]) => new Set(rooms.map(({ owner }) => owner.id)).size

    const rooms = between(server.rooms, since, now)
    const bans = between(server.bans, since, now)
    const previousRooms = days ? between(server.rooms, shiftDays(since, days), shiftDays(now, days)) : null
    const previousBans = days ? between(server.bans, shiftDays(since, days), shiftDays(now, days)) : null
    const total = (count: number, previousCount: number | undefined): DashboardStatsTotal => ({ count, previousCount: previousCount ?? null })

    const lifetimes = rooms.filter(({ deletedAt }) => deletedAt <= server.now).map(({ createdAt, deletedAt }) => (deletedAt - createdAt) / 1_000).sort((left, right) => left - right)
    const heatmap = Array.from({ length: 7 }, () => new Array<number>(24).fill(0))
    for (const { createdAt } of rooms) {
        const date = new Date(createdAt)
        heatmap[(date.getDay() + 6) % 7][date.getHours()] += 1
    }

    return {
        rooms: total(rooms.length, previousRooms?.length),
        creators: total(countCreators(rooms), previousRooms ? countCreators(previousRooms) : undefined),
        bans: total(bans.length, previousBans?.length),
        lifetime: lifetimes.length > 0
            ? {
                roomCount: lifetimes.length,
                averageSeconds: Math.round(lifetimes.reduce((sum, seconds) => sum + seconds, 0) / lifetimes.length),
                medianSeconds: Math.round(lifetimes[Math.floor(lifetimes.length / 2)]),
            }
            : null,
        trackedSince: new Date(server.startedAt).toISOString().slice(0, 10),
        creatorsEstimated: false,
        activity: countActivity(rooms, since, server.now, days ? 'day' : 'month'),
        heatmap,
        topCreators: rank(rooms, ({ owner }) => owner, 5),
        topBanners: rank(bans, ({ executor }) => executor, 5),
        mostBanned: rank(bans, ({ target }) => target, 10).map(({ entries, ...ranked }) => {
            const lastBan = entries.reduce((last, ban) => ban.createdAt > last.createdAt ? ban : last)
            return { ...ranked, lastBanAt: new Date(lastBan.createdAt).toISOString(), lastReason: lastBan.reason }
        }),
    }
}

/** The events matching the filters, newest first. */
export function getDemoLogs(server: DemoServer, { category, search, days }: DashboardLogsFilters): DashboardLogEvent[] {
    const toIso = (timestamp: number) => new Date(timestamp).toISOString()
    // As on the real dashboard, a room only has a name while it exists.
    const toRoom = ({ id, owner, deletedAt }: DemoRoom) => {
        const active = deletedAt > server.now
        return { id, name: active ? REASONS[server.locale].roomOf(owner.name) : null, active }
    }

    const roomEvents = server.rooms.flatMap((room): DashboardLogEvent[] => {
        const { id, owner, createdAt, deletedAt, deletionReason } = room
        const closed = deletedAt <= server.now
        const created: DashboardLogEvent = { id: `room_created:${id}`, type: 'room_created', at: toIso(createdAt), room: toRoom(room), owner, deletedAt: closed ? toIso(deletedAt) : null }

        return closed
            ? [created, { id: `room_deleted:${id}`, type: 'room_deleted', at: toIso(deletedAt), room: toRoom(room), owner, createdAt: toIso(createdAt), deletionReason }]
            : [created]
    })
    const banEvents = server.bans.flatMap(({ id, room, executor, target, reason, createdAt, unbannedAt }): DashboardLogEvent[] => {
        const details = { room: toRoom(room), executor, target, reason }
        const ban: DashboardLogEvent = { id: `ban:${id}`, type: 'ban', at: toIso(createdAt), ...details }

        return unbannedAt === null ? [ban] : [ban, { id: `unban:${id}`, type: 'unban', at: toIso(unbannedAt), ...details }]
    })
    const restrictionEvents = server.restrictions.map(({ id, executor, target, reason, createdAt }): DashboardLogEvent => (
        { id: `record_restriction:${id}`, type: 'record_restriction', at: toIso(createdAt), executor, target, reason }
    ))

    const since = days ? toIso(server.now - Number(days) * 24 * HOUR_MS) : ''
    const text = search.trim().toLowerCase()
    const matches = (event: DashboardLogEvent) => {
        const members = 'owner' in event ? [event.owner] : [event.executor, event.target]
        return members.some((member) => member && (member.id === text || member.name?.toLowerCase().includes(text)))
            || ('room' in event && event.room?.id === text)
            || ('reason' in event && Boolean(event.reason?.toLowerCase().includes(text)))
    }

    return [
        ...(category === 'moderation' ? [] : roomEvents),
        ...(category === 'rooms' ? [] : [...banEvents, ...restrictionEvents]),
    ]
        .filter((event) => event.at >= since && (!text || matches(event)))
        .sort((left, right) => right.at.localeCompare(left.at) || right.id.localeCompare(left.id))
}
