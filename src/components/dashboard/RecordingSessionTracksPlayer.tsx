import { ArrowDownTrayIcon, ArrowPathIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from '@heroicons/react/24/outline'
import { PauseIcon, PlayIcon } from '@heroicons/react/24/solid'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RecordingSessionParticipantCard } from './RecordingSessionParticipantCard'
import type { DashboardRecording } from '../../types'
import { formatPlaybackClock, getActiveSpeakerIds, getRecordingFileDurationMs, getRecordingTimelineDurationMs, type PreparedAudioSource, type UserRecordingGroup } from '../../utils'

const AUDIO_SYNC_THRESHOLD_SECONDS = 0.2
const KEYBOARD_SEEK_SECONDS = 5

type RecordingSessionTracksPlayerProps = {
    recording: DashboardRecording
    userGroups: UserRecordingGroup[]
    sourcesByUserId: Record<string, PreparedAudioSource>
    isPreparing: boolean
    onPrepare: () => void
    onDownloadGlobalMix: (mutedUserIds: string[]) => void
    onDownloadUserTrack: (userId: string) => void
    downloadLoadingGlobalMix: boolean
    downloadLoadingUserId: string | null
}

export function RecordingSessionTracksPlayer({
    ...props
}: RecordingSessionTracksPlayerProps) {
    return <RecordingSessionTracksPlayerContent key={props.recording.id} {...props} />
}

function RecordingSessionTracksPlayerContent({
    recording,
    userGroups,
    sourcesByUserId,
    isPreparing,
    onPrepare,
    onDownloadGlobalMix,
    onDownloadUserTrack,
    downloadLoadingGlobalMix,
    downloadLoadingUserId,
}: RecordingSessionTracksPlayerProps) {
    const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({})
    const { t } = useTranslation()
    const [mutedUserIds, setMutedUserIds] = useState<string[]>([])
    const [currentTimeSeconds, setCurrentTimeSeconds] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const shouldAutoPlayAfterPrepare = useRef(false)

    const playableGroups = useMemo(
        () => userGroups.filter((group) => sourcesByUserId[group.userId]),
        [sourcesByUserId, userGroups],
    )
    const downloadEligibleGroups = useMemo(
        () => userGroups.filter((group) => !mutedUserIds.includes(group.userId)),
        [mutedUserIds, userGroups],
    )

    const primaryUserId = playableGroups[0]?.userId ?? null
    const hasPreparedSources = playableGroups.length > 0
    const timelineDurationSeconds = useMemo(
        () => Math.max(1, Math.round(getRecordingTimelineDurationMs(recording) / 1_000)),
        [recording],
    )
    const activeSpeakerIds = useMemo(
        () => getActiveSpeakerIds(recording, currentTimeSeconds * 1_000),
        [currentTimeSeconds, recording],
    )
    const userMetrics = useMemo(() => Object.fromEntries(userGroups.map((group) => {
        const speakingDurationSeconds = Math.max(1, Math.round(group.files.reduce((total, file) => total + getRecordingFileDurationMs(file), 0) / 1_000))
        const totalSizeBytes = group.files.reduce((total, file) => total + file.sizeBytes, 0)

        return [group.userId, {
            speakingDurationSeconds,
            totalSizeBytes,
            segmentsCount: group.files.length,
        }]
    })), [userGroups])

    useEffect(() => {
        const primaryAudio = primaryUserId ? audioRefs.current[primaryUserId] : null
        if (!primaryAudio) {
            return
        }

        const handleTimeUpdate = () => {
            setCurrentTimeSeconds(primaryAudio.currentTime)

            for (const group of playableGroups) {
                if (group.userId === primaryUserId) {
                    continue
                }

                const audio = audioRefs.current[group.userId]
                if (!audio) {
                    continue
                }

                if (Math.abs(audio.currentTime - primaryAudio.currentTime) > AUDIO_SYNC_THRESHOLD_SECONDS) {
                    audio.currentTime = primaryAudio.currentTime
                }
            }
        }

        const handlePlay = () => {
            setIsPlaying(true)
        }

        const handlePause = () => {
            setIsPlaying(false)
        }

        const handleEnded = () => {
            setIsPlaying(false)
            setCurrentTimeSeconds(0)

            for (const group of playableGroups) {
                const audio = audioRefs.current[group.userId]
                if (!audio) {
                    continue
                }

                audio.pause()
                audio.currentTime = 0
            }
        }

        primaryAudio.addEventListener('timeupdate', handleTimeUpdate)
        primaryAudio.addEventListener('play', handlePlay)
        primaryAudio.addEventListener('pause', handlePause)
        primaryAudio.addEventListener('ended', handleEnded)

        return () => {
            primaryAudio.removeEventListener('timeupdate', handleTimeUpdate)
            primaryAudio.removeEventListener('play', handlePlay)
            primaryAudio.removeEventListener('pause', handlePause)
            primaryAudio.removeEventListener('ended', handleEnded)
        }
    }, [playableGroups, primaryUserId])

    useEffect(() => {
        for (const group of playableGroups) {
            const audio = audioRefs.current[group.userId]
            if (!audio) {
                continue
            }

            audio.muted = mutedUserIds.includes(group.userId)
        }
    }, [mutedUserIds, playableGroups])

    const syncAllAudios = (nextTimeSeconds: number) => {
        for (const group of playableGroups) {
            const audio = audioRefs.current[group.userId]
            if (!audio) {
                continue
            }

            audio.currentTime = nextTimeSeconds
        }

        setCurrentTimeSeconds(nextTimeSeconds)
    }

    const playAll = async () => {
        for (const group of playableGroups) {
            const audio = audioRefs.current[group.userId]
            if (!audio) {
                continue
            }

            audio.currentTime = currentTimeSeconds
        }

        await Promise.all(playableGroups.map(async (group) => {
            const audio = audioRefs.current[group.userId]
            if (!audio) {
                return
            }

            await audio.play()
        }))
    }

    useEffect(() => {
        if (!shouldAutoPlayAfterPrepare.current || !hasPreparedSources || isPreparing || isPlaying) {
            return
        }

        shouldAutoPlayAfterPrepare.current = false

        const autoPlay = async () => {
            for (const group of playableGroups) {
                const audio = audioRefs.current[group.userId]
                if (audio) {
                    audio.currentTime = currentTimeSeconds
                }
            }
            await Promise.all(playableGroups.map(async (group) => {
                const audio = audioRefs.current[group.userId]
                if (audio) {
                    await audio.play()
                }
            }))
        }

        void autoPlay()
    }, [hasPreparedSources, isPlaying, isPreparing, playableGroups, currentTimeSeconds])

    const pauseAll = () => {
        for (const group of playableGroups) {
            const audio = audioRefs.current[group.userId]
            audio?.pause()
        }
    }

    const togglePlayback = async () => {
        if (!hasPreparedSources) {
            shouldAutoPlayAfterPrepare.current = true
            onPrepare()
            return
        }

        if (isPlaying) {
            pauseAll()
            return
        }

        await playAll()
    }

    const seekTo = (nextTimeSeconds: number) => {
        const boundedTime = Math.max(0, Math.min(timelineDurationSeconds, nextTimeSeconds))
        syncAllAudios(boundedTime)
    }

    const toggleUserMute = (userId: string) => {
        setMutedUserIds((currentIds) => currentIds.includes(userId)
            ? currentIds.filter((currentId) => currentId !== userId)
            : [...currentIds, userId])
    }

    const progressPercent = Math.min(100, (currentTimeSeconds / timelineDurationSeconds) * 100)
    const playLabel = hasPreparedSources
        ? (isPlaying ? t('recordingPlayer.pause') : t('recordingPlayer.play'))
        : t('recordingPlayer.prepare')

    return (
        <section className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <p className="eyebrow text-xs text-sky">{t('recordingPlayer.sessionLabel')}</p>
                    <h2 className="text-[22px] font-bold leading-snug">{t('recordingPlayer.tracksTitle')}</h2>
                </div>
                <p className="max-w-[420px] text-sm text-muted">{t('recordingPlayer.muteDesc')}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <button
                    type="button"
                    className="btn btn-square btn-ghost border-edge text-soft"
                    onClick={() => seekTo(currentTimeSeconds - 10)}
                    disabled={!hasPreparedSources}
                    aria-label={t('recordingPlayer.backward10')}
                    title={t('recordingPlayer.backward10')}
                >
                    <ChevronDoubleLeftIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    className="btn btn-circle btn-primary h-14 w-14"
                    onClick={() => { void togglePlayback() }}
                    disabled={isPreparing}
                    aria-label={playLabel}
                    title={playLabel}
                >
                    {isPreparing
                        ? <ArrowPathIcon className="h-5.5 w-5.5 animate-spin" aria-hidden="true" />
                        : isPlaying
                            ? <PauseIcon className="h-5.5 w-5.5" aria-hidden="true" />
                            : <PlayIcon className="h-5.5 w-5.5" aria-hidden="true" />}
                </button>
                <button
                    type="button"
                    className="btn btn-square btn-ghost border-edge text-soft"
                    onClick={() => seekTo(currentTimeSeconds + 10)}
                    disabled={!hasPreparedSources}
                    aria-label={t('recordingPlayer.forward10')}
                    title={t('recordingPlayer.forward10')}
                >
                    <ChevronDoubleRightIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                </button>
                <p className="ml-1 font-mono text-[15px]">
                    <strong>{formatPlaybackClock(currentTimeSeconds)}</strong>
                    <span className="text-muted"> / {formatPlaybackClock(timelineDurationSeconds)}</span>
                </p>
                <button
                    type="button"
                    className="btn btn-ghost border-edge sm:ml-auto"
                    onClick={() => onDownloadGlobalMix(mutedUserIds)}
                    disabled={downloadLoadingGlobalMix || downloadEligibleGroups.length === 0}
                    title={downloadEligibleGroups.length === 0 ? t('recordingPlayer.currentMixEmptyTitle') : t('recordingPlayer.currentMixTitle')}
                >
                    {downloadLoadingGlobalMix
                        ? <ArrowPathIcon className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
                        : <ArrowDownTrayIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />}
                    {t('recordingPlayer.currentMix')}
                </button>
            </div>

            <div className="flex flex-col gap-2.5">
                {/* Same columns as the participants' rows, so the seek bar lines up with their lanes. */}
                <div className="grid items-center gap-4 px-[15px] pb-1 md:grid-cols-[180px_minmax(0,1fr)_96px]">
                    <p className="eyebrow text-xs text-muted max-md:order-1">{t('recordingPlayer.participantsLabel')}</p>
                    <div className="relative h-2 rounded bg-line">
                        <div className="h-full rounded bg-coral" style={{ width: `${progressPercent}%` }}></div>
                        <input
                            type="range"
                            className="seek-input"
                            aria-label={t('recordingPlayer.seekAria')}
                            aria-valuetext={`${formatPlaybackClock(currentTimeSeconds)} / ${formatPlaybackClock(timelineDurationSeconds)}`}
                            min={0}
                            max={timelineDurationSeconds}
                            step={0.1}
                            value={currentTimeSeconds}
                            onChange={(event) => seekTo(Number(event.target.value))}
                            onKeyDown={(event) => {
                                // The native step is a tenth of a second: far too fine for a key press.
                                const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
                                if (direction !== 0) {
                                    event.preventDefault()
                                    seekTo(currentTimeSeconds + direction * KEYBOARD_SEEK_SECONDS)
                                }
                            }}
                        />
                    </div>
                </div>

                {userGroups.map((group, index) => (
                    <RecordingSessionParticipantCard
                        key={group.userId}
                        group={group}
                        index={index}
                        recording={recording}
                        isMuted={mutedUserIds.includes(group.userId)}
                        isActive={activeSpeakerIds.includes(group.userId)}
                        isReady={Boolean(sourcesByUserId[group.userId])}
                        isRequester={group.userId === recording.requesterId}
                        metrics={userMetrics[group.userId]}
                        timelineDurationSeconds={timelineDurationSeconds}
                        progressPercent={progressPercent}
                        sourceUrl={sourcesByUserId[group.userId]?.objectUrl}
                        currentTimeSeconds={currentTimeSeconds}
                        downloadLoadingUserId={downloadLoadingUserId}
                        onToggleUserMute={toggleUserMute}
                        onDownloadUserTrack={onDownloadUserTrack}
                    />
                ))}
            </div>

            {playableGroups.map((group) => (
                <audio
                    key={group.userId}
                    ref={(element) => {
                        audioRefs.current[group.userId] = element
                    }}
                    src={sourcesByUserId[group.userId]?.objectUrl}
                    preload="metadata"
                    className="hidden"
                    aria-hidden="true"
                />
            ))}
        </section>
    )
}