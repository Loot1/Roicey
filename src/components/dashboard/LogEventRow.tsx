import { ArrowUturnLeftIcon, MicrophoneIcon, NoSymbolIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import type { ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useFormatDateTime } from '../../hooks/useFormatDateTime'
import type { DashboardLogEvent, DashboardLogMember } from '../../types'
import { formatRoomLifetime } from '../../utils'
import { IconTile } from '../ui'

const EVENT_STYLES = {
    room_created: { Icon: PlusIcon, tone: 'sky' },
    room_deleted: { Icon: TrashIcon, tone: 'sky' },
    ban: { Icon: NoSymbolIcon, tone: 'coral' },
    unban: { Icon: ArrowUturnLeftIcon, tone: 'coral' },
    record_restriction: { Icon: MicrophoneIcon, tone: 'coral' },
} as const

const EVENT_TITLES = {
    room_created: 'dashboard.logs.roomCreated',
    room_deleted: 'dashboard.logs.roomDeleted',
    ban: 'dashboard.logs.ban',
    unban: 'dashboard.logs.unban',
    record_restriction: 'dashboard.logs.recordRestriction',
} as const

const DELETION_REASONS = {
    EMPTY: 'dashboard.logs.deletionEmpty',
    BUTTON: 'dashboard.logs.deletionButton',
    MANUAL: 'dashboard.logs.deletionManual',
    OFFLINE: 'dashboard.logs.deletionOffline',
} as const

/** One event of the logs: what happened, its details, where and when. */
export function LogEventRow({ event }: { event: DashboardLogEvent }) {
    const { t, i18n } = useTranslation()
    const formatDateTime = useFormatDateTime()
    const details = useEventDetails(event)
    const { Icon, tone } = EVENT_STYLES[event.type]

    const actor = 'owner' in event ? event.owner : event.executor
    const target = 'target' in event ? event.target : null
    const room = 'room' in event ? event.room : null
    const memberName = (member: DashboardLogMember | null) => member ? member.name ?? member.id : t('dashboard.logs.unknownMember')

    return (
        <li className="flex items-start gap-3.5 border-t border-line p-4 first:border-t-0 sm:items-center sm:px-6">
            <IconTile Icon={Icon} tone={tone} size="sm" />
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1.5">
                <div className="min-w-0 flex-[1_1_220px]">
                    <p className="text-[15px] text-soft wrap-anywhere">
                        <Trans
                            i18nKey={EVENT_TITLES[event.type]}
                            values={{ actor: memberName(actor), target: memberName(target) }}
                            components={{
                                actor: <LogMember member={actor} />,
                                target: <LogMember member={target} />,
                            }}
                        />
                    </p>
                    {details ? <p className="text-sm text-muted wrap-anywhere">{details}</p> : null}
                </div>
                {room ? (
                    <span className="max-w-full rounded-full bg-chip px-3 py-1 text-[13px] font-semibold text-soft wrap-anywhere" title={room.id}>
                        <span className="sr-only">{t('dashboard.logs.roomLabel')} </span>
                        {room.name ?? <span className="font-mono font-normal">#{room.id}</span>}
                    </span>
                ) : null}
            </div>
            <time dateTime={event.at} title={formatDateTime(event.at)} className="shrink-0 pt-0.5 text-right text-sm tabular-nums text-muted sm:min-w-16 sm:pt-0">
                {new Intl.DateTimeFormat(i18n.language, { timeStyle: 'short' }).format(new Date(event.at))}
            </time>
        </li>
    )
}

/** A member's name, always followed by their id. Without a known name, the id already stands for it. */
function LogMember({ member, children }: { member: DashboardLogMember | null, children?: ReactNode }) {
    return (
        <>
            <strong className="text-base-content">{children}</strong>
            {member?.name ? <span className="font-mono text-[13px] text-muted"> ({member.id})</span> : null}
        </>
    )
}

function useEventDetails(event: DashboardLogEvent): string | null {
    const { t } = useTranslation()

    switch (event.type) {
        case 'room_created':
            if (event.room.active) {
                return t('dashboard.logs.roomStillOpen')
            }
            return event.deletedAt ? null : t('dashboard.logs.roomClosedUndated')
        case 'room_deleted': {
            const reason = event.deletionReason ? t(DELETION_REASONS[event.deletionReason]) : null
            // Gone while the bot was offline: the date is not the deletion's, nor is the lifetime.
            const lifetime = event.deletionReason === 'OFFLINE'
                ? null
                : t('dashboard.logs.roomLifetime', { duration: formatRoomLifetime(event.createdAt, event.at) })
            return [reason, lifetime].filter(Boolean).join(' • ') || null
        }
        case 'unban':
            return t('dashboard.logs.banReason', { reason: event.reason })
        case 'ban':
        case 'record_restriction':
            return t('dashboard.logs.reason', { reason: event.reason ?? t('dashboard.logs.noReason') })
    }
}
