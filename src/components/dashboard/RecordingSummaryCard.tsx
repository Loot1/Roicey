import type { ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { ParticipantAvatar } from './ParticipantAvatar'
import { RecordingMetaChip } from './RecordingMetaChip'
import type { DashboardRecording, DashboardRecordingParticipant } from '../../types'
import { useFormatDateTime } from '../../hooks/useFormatDateTime'
import { formatDuration, getActualRecordingDurationSeconds, participantIndex, type UserRecordingGroup } from '../../utils'

type RecordingSummaryCardProps = {
    recording: DashboardRecording
    userGroups: UserRecordingGroup[]
    /** `h1` on the dashboard, `h2` in the demo, whose page has its own title. */
    headingLevel: 'h1' | 'h2'
    actions: ReactNode
    extraChips?: ReactNode
}

/** What was recorded, by whom and why: the block above the session player. */
export function RecordingSummaryCard({ recording, userGroups, headingLevel: Heading, actions, extraChips }: RecordingSummaryCardProps) {
    const { t } = useTranslation()
    const formatDateTime = useFormatDateTime()

    const participants: DashboardRecordingParticipant[] = recording.participants?.length ? recording.participants : userGroups
    const actualSeconds = getActualRecordingDurationSeconds(recording)
    const actualDuration = actualSeconds ? formatDuration(actualSeconds) : t('dashboard.recordingDetail.durationUnavailable')
    const requestedDuration = formatDuration(recording.durationSeconds)

    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1.5">
                    <Heading className="display text-[32px] wrap-anywhere">
                        {recording.channelName ?? t('dashboard.recordingDetail.channelFallback', { id: recording.channelId })}
                    </Heading>
                    <p className="text-[15px] text-body">
                        <Trans
                            i18nKey="dashboard.recordingDetail.requestedBy"
                            values={{ requester: recording.requesterName ?? recording.requesterId, date: formatDateTime(recording.requestedAt) }}
                            components={{ name: <strong className="text-base-content" title={recording.requesterId} /> }}
                        />
                    </p>
                </div>
                {actions}
            </div>

            <p className="rounded-md border-l-4 border-sky bg-inset px-4 py-3 text-[15px] text-soft wrap-anywhere">
                <span className="text-muted">{t('dashboard.recordingDetail.reason')}</span> {recording.reason}
            </p>

            <div className="flex flex-wrap gap-2.5">
                <RecordingMetaChip label={t('dashboard.recordingDetail.chipDuration')}>
                    {actualDuration === requestedDuration ? actualDuration : `${actualDuration} / ${requestedDuration}`}
                </RecordingMetaChip>
                <RecordingMetaChip label={t('dashboard.recordingDetail.chipVoiceRoom')}>
                    {recording.voiceRoomId
                        ? <span className="font-mono text-[13px]">#{recording.voiceRoomId}</span>
                        : t('dashboard.recordingDetail.noVoiceRoom')}
                </RecordingMetaChip>
                <RecordingMetaChip
                    label={t('dashboard.recordingDetail.chipParticipants')}
                    leading={participants.length > 0 ? (
                        <span className="flex -space-x-2">
                            {participants.slice(0, 6).map((participant) => (
                                <ParticipantAvatar
                                    key={participant.userId}
                                    name={participant.username}
                                    avatarUrl={participant.avatarUrl}
                                    index={participantIndex(userGroups, participant.userId)}
                                    className="h-6 w-6 border-2 border-chip text-[11px]"
                                />
                            ))}
                        </span>
                    ) : undefined}
                >
                    {participants.length}
                </RecordingMetaChip>
                <RecordingMetaChip label={t('dashboard.recordingDetail.chipSegments')}>{recording.outputFiles.length}</RecordingMetaChip>
                {extraChips}
            </div>
        </div>
    )
}
