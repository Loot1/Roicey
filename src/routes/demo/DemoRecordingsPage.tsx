import { ArrowDownTrayIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ButtonOne } from '../../components/ButtonOne'
import { RecordingSummaryCard } from '../../components/dashboard'
import { RecordingSessionTracksPlayer } from '../../components/dashboard/RecordingSessionTracksPlayer'
import { demoRecording, demoRecordingMixPath, demoRecordingUserTrackPaths } from '../../config'
import { groupFilesByUser, type PreparedAudioSource } from '../../utils'
import { seoMeta } from '../../config/seoMeta'

export function DemoRecordingsPage() {
    const [tracksPrepared, setTracksPrepared] = useState(false)
    const [downloadLoadingUserId, setDownloadLoadingUserId] = useState<string | null>(null)
    const [downloadLoadingGlobalMix, setDownloadLoadingGlobalMix] = useState(false)
    const { t } = useTranslation()

    const recording = demoRecording
    const userGroups = useMemo(() => groupFilesByUser(recording), [recording])
    const userSources = useMemo<Record<string, PreparedAudioSource>>(() => {
        if (!tracksPrepared) {
            return {}
        }

        return Object.fromEntries(userGroups.flatMap((group) => {
            const streamPath = demoRecordingUserTrackPaths[group.userId]

            return streamPath
                ? [[group.userId, { objectUrl: streamPath } satisfies PreparedAudioSource] as const]
                : []
        }))
    }, [tracksPrepared, userGroups])
    const areTracksPrepared = userGroups.length > 0 && userGroups.every((group) => Boolean(userSources[group.userId]))

    const downloadStaticAsset = (path: string, fileName: string) => {
        const anchor = document.createElement('a')
        anchor.href = path
        anchor.download = fileName
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
    }

    const handleDownloadUserTrack = (userId: string) => {
        const group = userGroups.find((entry) => entry.userId === userId)
        const trackPath = demoRecordingUserTrackPaths[userId]
        if (!group || !trackPath) {
            return
        }

        setDownloadLoadingUserId(userId)

        try {
            downloadStaticAsset(trackPath, `${group.username.toLowerCase()}-${recording.id}.ogg`)
        } finally {
            setDownloadLoadingUserId((currentUserId) => (currentUserId === userId ? null : currentUserId))
        }
    }

    const handleDownloadGlobalMix = () => {
        setDownloadLoadingGlobalMix(true)

        try {
            downloadStaticAsset(demoRecordingMixPath, `mix-demo-${recording.id}.ogg`)
        } finally {
            setDownloadLoadingGlobalMix(false)
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <RecordingSummaryCard
                recording={recording}
                userGroups={userGroups}
                headingLevel="h2"
                actions={
                    <ButtonOne
                        label={areTracksPrepared ? t('dashboard.recordingDetail.tracksLoaded') : t('dashboard.recordingDetail.loadTracks')}
                        variant="outline"
                        Icon={ArrowDownTrayIcon}
                        onClick={() => setTracksPrepared(true)}
                        disabled={areTracksPrepared || recording.outputFiles.length === 0}
                    />
                }
            />

            <RecordingSessionTracksPlayer
                recording={recording}
                userGroups={userGroups}
                sourcesByUserId={userSources}
                isPreparing={false}
                onPrepare={() => setTracksPrepared(true)}
                onDownloadGlobalMix={handleDownloadGlobalMix}
                onDownloadUserTrack={handleDownloadUserTrack}
                downloadLoadingGlobalMix={downloadLoadingGlobalMix}
                downloadLoadingUserId={downloadLoadingUserId}
            />

            <p className="flex items-start gap-3 rounded-xl border border-dashed border-edge px-4.5 py-3.5 text-sm text-muted">
                <InformationCircleIcon className="h-5 w-5 shrink-0 text-sky" strokeWidth={2} aria-hidden="true" />
                {t('demo.recordings.notice')}
            </p>
        </div>
    )
}

export default DemoRecordingsPage

export const meta = seoMeta('demo')
