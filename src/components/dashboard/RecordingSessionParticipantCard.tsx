import { ArrowDownTrayIcon, ArrowPathIcon, MicrophoneIcon } from '@heroicons/react/24/outline'
import { useWavesurfer } from '@wavesurfer/react'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ParticipantAvatar } from './ParticipantAvatar'
import type { DashboardRecording } from '../../types'
import { formatPlaybackClock, formatSize, getApproximateFileOffsetMs, getRecordingFileDurationMs, laneColor, type UserRecordingGroup } from '../../utils'

type ParticipantMetrics = {
    speakingDurationSeconds: number
    totalSizeBytes: number
    segmentsCount: number
}

type RecordingSessionParticipantCardProps = {
    group: UserRecordingGroup
    index: number
    recording: DashboardRecording
    isMuted: boolean
    isActive: boolean
    isReady: boolean
    isRequester: boolean
    metrics?: ParticipantMetrics
    timelineDurationSeconds: number
    /** Position of the playhead, in percent of the timeline. */
    progressPercent: number
    sourceUrl?: string
    currentTimeSeconds: number
    downloadLoadingUserId: string | null
    onToggleUserMute: (userId: string) => void
    onDownloadUserTrack: (userId: string) => void
}

/** Below this peak a track holds no sound at all. */
const SILENCE_PEAK = 0.001

function isSilent(audio: AudioBuffer): boolean {
    return audio.getChannelData(0).every((sample) => Math.abs(sample) < SILENCE_PEAK)
}

type ParticipantWaveformProps = {
    sourceUrl: string
    waveColor: string
    progressColor: string
    currentTimeSeconds: number
    opacity: number
    /**
     * Drawn while the track is decoded, and instead of a silent one: `normalize`
     * would scale its noise floor up to a lane full of bars.
     */
    fallback: ReactNode
}

function ParticipantWaveform({
    sourceUrl,
    waveColor,
    progressColor,
    currentTimeSeconds,
    opacity,
    fallback,
}: ParticipantWaveformProps) {
    const containerRef = useRef<HTMLDivElement | null>(null)

    const options = useMemo(() => ({
        container: containerRef,
        height: 'auto' as const,
        waveColor,
        progressColor,
        url: sourceUrl,
        cursorWidth: 0.3,
        barWidth: 2,
        barGap: 1,
        barRadius: 8,
        barMinHeight: 1,
        width: '100%',
        fillParent: true,
        minPxPerSec: 0,
        hideScrollbar: true,
        dragToSeek: false,
        interact: false,
        normalize: true,
    }), [progressColor, sourceUrl, waveColor])

    const { wavesurfer, isReady } = useWavesurfer(options)
    const hasSound = useMemo(() => {
        const audio = isReady ? wavesurfer?.getDecodedData() : null
        return Boolean(audio && !isSilent(audio))
    }, [isReady, wavesurfer])

    useEffect(() => {
        wavesurfer?.setTime(currentTimeSeconds)
    }, [currentTimeSeconds, wavesurfer])

    return (
        <>
            {hasSound ? null : fallback}
            <div
                ref={containerRef}
                className={`absolute inset-0 h-full w-full ${hasSound ? '' : 'invisible'}`}
                style={{ opacity }}
            />
        </>
    )
}

export function RecordingSessionParticipantCard({
    group,
    index,
    recording,
    isMuted,
    isActive,
    isReady,
    isRequester,
    metrics,
    timelineDurationSeconds,
    progressPercent,
    sourceUrl,
    currentTimeSeconds,
    downloadLoadingUserId,
    onToggleUserMute,
    onDownloadUserTrack,
}: RecordingSessionParticipantCardProps) {
    const { t, i18n } = useTranslation()
    const intlLocale = i18n.language.startsWith('fr') ? 'fr-FR' : 'en-US'
    const isSpeaking = isActive && !isMuted
    const statuses = [
        { label: t('recordingParticipantCard.statusMuted'), isCurrent: isMuted },
        { label: t('recordingParticipantCard.statusSpeaking'), isCurrent: isSpeaking },
        { label: t('recordingParticipantCard.statusWaiting'), isCurrent: !isMuted && !isActive },
    ]
    const laneOpacity = isMuted ? 0.25 : isActive ? 1 : 0.75
    const color = laneColor(index)

    const segments = group.files.map((file) => {
        const offsetMs = getApproximateFileOffsetMs(recording, file)
        const durationMs = getRecordingFileDurationMs(file)
        const leftPercent = (offsetMs / (timelineDurationSeconds * 1_000)) * 100
        const widthPercent = Math.max(1.5, (durationMs / (timelineDurationSeconds * 1_000)) * 100)

        return (
            <span
                key={file.index}
                className="absolute inset-y-2 rounded-md"
                style={{
                    left: `${leftPercent}%`,
                    width: `${Math.min(widthPercent, Math.max(1.5, 100 - leftPercent))}%`,
                    backgroundColor: color,
                    opacity: laneOpacity,
                }}
            />
        )
    })

    return (
        <article
            aria-label={group.username}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 rounded-[14px] border bg-inset p-3.5 transition-colors md:grid-cols-[180px_minmax(0,1fr)_96px] ${isSpeaking ? 'border-cta-line' : 'border-line'}`}
        >
            <div className="flex min-w-0 items-center gap-3">
                <span className="relative shrink-0">
                    <ParticipantAvatar name={group.username} avatarUrl={group.avatarUrl} index={index} className="h-10 w-10" />
                    <span aria-hidden="true" className={`absolute -bottom-px -right-px h-3 w-3 rounded-full border-2 border-inset ${isSpeaking ? 'bg-[#FF5C5C]' : 'bg-edge'}`}></span>
                </span>
                <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold">{group.username}</p>
                    <p className="text-xs text-muted">{isRequester ? t('recordingParticipantCard.roleRequester') : t('recordingParticipantCard.roleParticipant')}</p>
                </div>
            </div>

            {/* The lane stays dark in both themes: the participants' colours are picked for it. */}
            <div className="relative order-1 col-span-2 h-10 overflow-hidden rounded-[10px] bg-[#1A2540] md:order-none md:col-span-1">
                {isReady && sourceUrl ? (
                    <ParticipantWaveform
                        sourceUrl={sourceUrl}
                        waveColor={color}
                        progressColor={color}
                        currentTimeSeconds={currentTimeSeconds}
                        opacity={laneOpacity}
                        fallback={segments}
                    />
                ) : (
                    segments
                )}
                <span className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${progressPercent}%` }}></span>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    className={`btn btn-square border-edge ${isMuted ? 'bg-danger-tint text-danger' : 'btn-ghost text-soft'}`}
                    onClick={() => onToggleUserMute(group.userId)}
                    disabled={!isReady}
                    aria-label={isMuted ? t('recordingParticipantCard.unmuteAria', { name: group.username }) : t('recordingParticipantCard.muteAria', { name: group.username })}
                >
                    <span className="relative">
                        <MicrophoneIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                        {isMuted ? <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-0.5 w-6 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-full bg-current"></span> : null}
                    </span>
                </button>
                <button
                    type="button"
                    className="btn btn-square btn-ghost border-edge text-soft"
                    onClick={() => onDownloadUserTrack(group.userId)}
                    disabled={!isReady || downloadLoadingUserId === group.userId}
                    aria-label={t('recordingParticipantCard.downloadAria', { name: group.username })}
                >
                    {downloadLoadingUserId === group.userId
                        ? <ArrowPathIcon className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
                        : <ArrowDownTrayIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />}
                </button>
            </div>

            <div className="order-2 col-span-full flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-muted md:pl-13">
                {/* Every status is laid out in the same cell, so the badge keeps the width of the longest and the row never shifts. */}
                <span className={`grid rounded-full px-2.5 py-0.5 text-center text-xs font-bold ${isSpeaking ? 'bg-live-tint text-live' : 'bg-chip'}`}>
                    {statuses.map(({ label, isCurrent }) => (
                        <span key={label} className={`col-start-1 row-start-1 ${isCurrent ? '' : 'invisible'}`}>{label}</span>
                    ))}
                </span>
                <span>{t('recordingParticipantCard.speakingTime')} <strong className="text-soft">{formatPlaybackClock(metrics?.speakingDurationSeconds ?? 0)}</strong></span>
                <span>{t('recordingParticipantCard.sizeLabel')} <strong className="text-soft">{formatSize(metrics?.totalSizeBytes ?? 0, intlLocale)}</strong></span>
                <span>{t('recordingParticipantCard.segmentsLabel', { count: metrics?.segmentsCount ?? 0 })}</span>
                <span className="font-mono">ID {group.userId}</span>
            </div>
        </article>
    )
}
