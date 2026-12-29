import { useTranslation } from 'react-i18next'
import { RecordingMetaChip } from './RecordingMetaChip'
import { useFormatDateTime } from '../../hooks/useFormatDateTime'
import type { DashboardTranscript } from '../../types'
import { formatRoomLifetime } from '../../utils'

type TranscriptSummaryCardProps = {
    transcript: DashboardTranscript
    /** `h1` on the dashboard, `h2` in the demo, whose page has its own title. */
    headingLevel: 'h1' | 'h2'
}

/** Which room it was, when and with whom: the block above the conversation. */
export function TranscriptSummaryCard({ transcript, headingLevel: Heading }: TranscriptSummaryCardProps) {
    const { t } = useTranslation()
    const formatDateTime = useFormatDateTime()

    const participants = new Set(transcript.messages.map((message) => message.authorId).filter((id) => !transcript.users[id]?.bot))
    const owner = transcript.ownerId ? transcript.users[transcript.ownerId] : undefined

    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="flex min-w-0 flex-col gap-1.5">
                <Heading className="display text-[32px] wrap-anywhere">{transcript.voiceRoomName}</Heading>
                <p className="text-[15px] text-body">
                    {t('dashboard.transcriptDetail.period', {
                        guild: transcript.guildName,
                        opened: formatDateTime(transcript.openedAt),
                        closed: formatDateTime(transcript.closedAt),
                    })}
                </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
                <RecordingMetaChip label={t('dashboard.transcriptDetail.chipMessages')}>{transcript.messages.length}</RecordingMetaChip>
                <RecordingMetaChip label={t('dashboard.recordingDetail.chipParticipants')}>{participants.size}</RecordingMetaChip>
                <RecordingMetaChip label={t('dashboard.recordingDetail.chipDuration')}>{formatRoomLifetime(transcript.openedAt, transcript.closedAt)}</RecordingMetaChip>
                {owner ? <RecordingMetaChip label={t('dashboard.transcriptDetail.chipOwner')}>{owner.displayName}</RecordingMetaChip> : null}
            </div>
        </div>
    )
}
