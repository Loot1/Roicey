import type { DashboardRecording, DashboardRecordingFile, DashboardRecordingParticipant } from '../types'

export type PreparedAudioSource = {
    objectUrl: string
}

export type UserRecordingGroup = {
    userId: string
    username: string
    avatarUrl: string | null
    files: DashboardRecordingFile[]
}

function getParticipantByUserId(recording: DashboardRecording, userId: string): DashboardRecordingParticipant | null {
    return recording.participants?.find((participant) => participant.userId === userId) ?? null
}

/**
 * Formats in the visitor's timezone with the browser's Intl data, so the result
 * differs from one machine to the next: on prerendered markup, go through
 * `useFormatDateTime` instead, which also handles a missing date.
 */
export function formatDateTime(value: string, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value))
}

export function formatDuration(seconds: number): string {
    if (seconds < 60) {
        return `${seconds}s`
    }

    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    if (remainingSeconds === 0) {
        return `${minutes} min`
    }

    return `${minutes} min ${remainingSeconds}s`
}

/** How long a voice room lasted: `2 h 43 min`, `12 min`, `< 1 min`. */
export function formatRoomLifetime(createdAt: string, deletedAt: string): string {
    return formatLifetime((new Date(deletedAt).getTime() - new Date(createdAt).getTime()) / 1_000)
}

export function formatLifetime(seconds: number): string {
    const totalMinutes = Math.floor(seconds / 60)

    if (totalMinutes < 1) {
        return '< 1 min'
    }

    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return [hours ? `${hours} h` : '', minutes ? `${minutes} min` : ''].filter(Boolean).join(' ')
}

/**
 * `1,5 Mo` in French, `1.5 MB` in English. Starts at the kilobyte: Intl has no
 * short English form for bytes (`512 byte`), and a track is never that small.
 */
export function formatSize(bytes: number, locale: string): string {
    const units = ['kilobyte', 'megabyte', 'gigabyte'] as const
    let value = bytes / 1024
    let unitIndex = 0

    while (value >= 1024 && unitIndex < units.length - 1) {
        value /= 1024
        unitIndex += 1
    }

    return new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: units[unitIndex],
        maximumFractionDigits: value >= 10 ? 0 : 1,
    }).format(value)
}

export function getActualRecordingDurationSeconds(recording: DashboardRecording): number | null {
    if (recording.startedAt && recording.finishedAt) {
        return Math.max(1, Math.round((new Date(recording.finishedAt).getTime() - new Date(recording.startedAt).getTime()) / 1_000))
    }

    const timelineDurationMs = getRecordingTimelineDurationMs(recording)

    if (timelineDurationMs <= 0) {
        return null
    }

    return Math.max(1, Math.round(timelineDurationMs / 1_000))
}

export function getPreparedSourceKey(scope: 'room' | 'user', recordingId: number, userId?: string): string {
    return scope === 'room' ? `room:${recordingId}` : `user:${recordingId}:${userId ?? 'unknown'}`
}

export function getApproximateFileOffsetMs(recording: DashboardRecording, file: DashboardRecordingFile): number {
    if (typeof file.startOffsetMs === 'number') {
        return Math.max(0, file.startOffsetMs)
    }

    const prefix = Number.parseInt(file.fileName.split('-')[0] ?? '', 10)
    if (Number.isFinite(prefix) && recording.startedAt) {
        return Math.max(0, prefix - new Date(recording.startedAt).getTime())
    }

    return 0
}

export function formatOffsetLabel(offsetMs: number): string {
    return `+${formatDuration(Math.max(0, Math.round(offsetMs / 1_000)))}`
}

export function formatPlaybackClock(totalSeconds: number): string {
    const normalizedSeconds = Math.max(0, Math.floor(totalSeconds))
    const minutes = Math.floor(normalizedSeconds / 60)
    const seconds = normalizedSeconds % 60

    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

export function getRecordingFileDurationMs(file: DashboardRecordingFile): number {
    return Math.max(250, (file.durationSeconds ?? 0) * 1_000)
}

export function isRecordingFileActiveAt(recording: DashboardRecording, file: DashboardRecordingFile, currentTimeMs: number): boolean {
    const offsetMs = getApproximateFileOffsetMs(recording, file)
    const endTimeMs = offsetMs + getRecordingFileDurationMs(file)

    return currentTimeMs >= offsetMs && currentTimeMs <= endTimeMs
}

export function getActiveSpeakerIds(recording: DashboardRecording, currentTimeMs: number): string[] {
    const activeSpeakerIds = new Set<string>()

    for (const file of recording.outputFiles) {
        if (isRecordingFileActiveAt(recording, file, currentTimeMs)) {
            activeSpeakerIds.add(file.userId)
        }
    }

    return Array.from(activeSpeakerIds)
}

export function sortFilesByTimeline(recording: DashboardRecording, files: DashboardRecordingFile[]): DashboardRecordingFile[] {
    return [...files].sort((left, right) => {
        const offsetDifference = getApproximateFileOffsetMs(recording, left) - getApproximateFileOffsetMs(recording, right)
        if (offsetDifference !== 0) {
            return offsetDifference
        }

        return left.fileName.localeCompare(right.fileName)
    })
}

export function groupFilesByUser(recording: DashboardRecording): UserRecordingGroup[] {
    const groups = new Map<string, UserRecordingGroup>()

    for (const file of sortFilesByTimeline(recording, recording.outputFiles)) {
        const existing = groups.get(file.userId)

        if (existing) {
            existing.files.push(file)
            continue
        }

        const participant = getParticipantByUserId(recording, file.userId)
        groups.set(file.userId, {
            userId: file.userId,
            username: participant?.username ?? file.userId,
            avatarUrl: participant?.avatarUrl ?? null,
            files: [file],
        })
    }

    return Array.from(groups.values())
}

export function getRecordingTimelineDurationMs(recording: DashboardRecording): number {
    const fromSession = recording.startedAt && recording.finishedAt
        ? Math.max(1_000, new Date(recording.finishedAt).getTime() - new Date(recording.startedAt).getTime())
        : recording.durationSeconds * 1_000
    const fromSegments = recording.outputFiles.reduce((currentMax, file) => {
        const offset = getApproximateFileOffsetMs(recording, file)
        const durationMs = (file.durationSeconds ?? 0) * 1_000
        return Math.max(currentMax, offset + durationMs)
    }, 0)

    return Math.max(fromSession, fromSegments, 1_000)
}

/** Colours of the participants' lanes, picked to stay apart on the player's dark lanes. */
const LANE_COLORS = ['#7CC4EA', '#F2B66D', '#B9A3FF', '#7CDDB0', '#FF9C9C', '#F5E07A', '#F3A6DC', '#9FB0FF'] as const

export function laneColor(index: number): string {
    return LANE_COLORS[index % LANE_COLORS.length]
}

/** Position of a participant's lane. Someone who never spoke has none, and gets the colour after the last one. */
export function participantIndex(groups: UserRecordingGroup[], userId: string): number {
    const index = groups.findIndex((group) => group.userId === userId)
    return index === -1 ? groups.length : index
}
