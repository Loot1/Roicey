import { useRef, type ReactNode } from 'react'
import { LockClosedIcon, PhoneXMarkIcon, PlusIcon, SpeakerWaveIcon, SpeakerXMarkIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import { friendsIn, useVoiceRoomDemo, type DemoAction, type DemoReply, type MemberId } from '../../hooks/useVoiceRoomDemo'
import { useDiscordUser } from '../../hooks/useDiscordUser'
import { DiscordAvatar } from './DiscordAvatar'

const MEMBER_COLORS: Record<MemberId, string> = {
    you: '#FF9C9C',
    Mila: '#7CC4EA',
    Noah: '#F2B66D',
    Sacha: '#B9A3FF',
}

const LIMIT_CHOICES = [2, 3, 5, 10]

const KEY_CLASS_NAME = 'flex min-h-10 cursor-pointer items-center justify-center rounded-lg px-1 text-center text-[13px] font-semibold transition hover:brightness-110 active:scale-95'
const TOOL_CLASS_NAME = 'flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg transition hover:brightness-110'

/** A voice room to play with: join it, then use Voicey's control panel, as in Discord. */
export function ControlPanelPreview() {
    const { t } = useTranslation()
    const user = useDiscordUser()
    const { state, occupants, muted, toggleMuted, join, leave, press, setLimit, pick } = useVoiceRoomDemo()
    const { phase, owner, members, banned, limit, locked, recording, menu, reply } = state
    const joinButtonRef = useRef<HTMLButtonElement>(null)
    const menuKeyRef = useRef<HTMLButtonElement>(null)

    const nameOf = (member: MemberId) => member === 'you' ? t('home.demo.you') : member
    const room = owner === 'you' ? t('home.demo.yourRoom') : t('home.demo.roomOf', { name: owner })

    const keys: { action: DemoAction, label: string, tone?: string }[] = [
        { action: 'lock', label: locked ? t('home.keys.unlock') : t('home.keys.lock') },
        { action: 'limit', label: t('home.keys.limit') },
        { action: 'transfer', label: t('home.keys.transfer') },
        { action: 'claim', label: t('home.keys.claim') },
        { action: 'kick', label: t('home.keys.kick') },
        { action: 'ban', label: t('home.keys.ban'), tone: 'bg-danger-tint text-danger' },
        { action: 'unban', label: t('home.keys.unban') },
        { action: 'record', label: recording && phase === 'connected' ? t('home.keys.stop') : t('home.keys.record'), tone: 'bg-primary text-primary-content' },
    ]

    const replyText = (answer: DemoReply) => {
        switch (answer.kind) {
            case 'idle': return t('home.demo.replies.idle')
            case 'left': return t('home.demo.replies.left')
            case 'connecting': return t('home.demo.replies.connecting')
            case 'created': return t('home.demo.replies.created')
            case 'notInRoom': return t('home.demo.replies.notInRoom')
            case 'notOwner': return t('home.demo.replies.notOwner')
            case 'locked': return t('home.demo.replies.locked')
            case 'unlocked': return t('home.demo.replies.unlocked')
            case 'nobody': return t('home.demo.replies.nobody')
            case 'nobodyBanned': return t('home.demo.replies.nobodyBanned')
            case 'alreadyOwner': return t('home.demo.replies.alreadyOwner')
            case 'ownerPresent': return t('home.demo.replies.ownerPresent')
            case 'claimed': return t('home.demo.replies.claimed')
            case 'recording': return t('home.demo.replies.recording')
            case 'recorded': return t('home.demo.replies.recorded')
            case 'limit': return t('home.demo.replies.limit')
            case 'kick': return t('home.demo.replies.kick')
            case 'ban': return t('home.demo.replies.ban')
            case 'unban': return t('home.demo.replies.unban')
            case 'transfer': return t('home.demo.replies.transfer')
            case 'limitSet': return t('home.demo.replies.limitSet', { limit: answer.limit })
            case 'kicked': return t('home.demo.replies.kicked', { name: answer.name })
            case 'banned': return t('home.demo.replies.banned', { name: answer.name })
            case 'unbanned': return t('home.demo.replies.unbanned', { name: answer.name })
            case 'transferred': return t('home.demo.replies.transferred', { name: answer.name })
            case 'ownerLeft': return t('home.demo.replies.ownerLeft', { name: answer.name })
        }
    }

    // The choices vanish once used: focus goes back to the button that opened them.
    const choose = (apply: () => void) => {
        apply()
        menuKeyRef.current?.focus()
    }

    return (
        <div role="group" aria-label={t('home.preview.panelAria')} className="relative min-w-0">
            <div className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-surface p-4 shadow-[0_30px_80px_rgba(0,0,0,0.25)] sm:p-5">
                <p className="eyebrow text-xs text-muted">{t('home.preview.voiceChannels')}</p>
                <div className="flex items-center gap-2">
                    <button
                        ref={joinButtonRef}
                        type="button"
                        onClick={join}
                        aria-disabled={phase !== 'idle'}
                        className={`flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-3 text-left text-[15px] text-body transition ${phase === 'idle' ? 'cursor-pointer hover:bg-chip' : 'cursor-default'}`}
                    >
                        <PlusIcon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span className="min-w-0 flex-1">{t('home.preview.joinToCreate')}</span>
                        {phase === 'idle' && (
                            <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-content">{t('home.demo.tryIt')}</span>
                        )}
                        {phase === 'connecting' && <Member id="you" name={nameOf('you')} avatarUrl={user?.avatarUrl} />}
                    </button>
                    {phase === 'connected' && (
                        <button
                            type="button"
                            onClick={() => {
                                leave()
                                joinButtonRef.current?.focus()
                            }}
                            aria-label={t('home.demo.leave')}
                            title={t('home.demo.leave')}
                            className={`${TOOL_CLASS_NAME} bg-danger-tint text-danger`}
                        >
                            <PhoneXMarkIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={toggleMuted}
                        aria-label={muted ? t('home.demo.unmute') : t('home.demo.mute')}
                        title={muted ? t('home.demo.unmute') : t('home.demo.mute')}
                        className={`${TOOL_CLASS_NAME} bg-chip text-muted`}
                    >
                        {muted
                            ? <SpeakerXMarkIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                            : <SpeakerWaveIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />}
                    </button>
                </div>

                <div className="flex flex-col gap-2.5 rounded-xl bg-chip p-3">
                    <div className="flex min-h-6 items-center justify-between gap-2.5">
                        <p className="flex min-w-0 items-center gap-2.5 text-[15px] font-semibold">
                            {locked
                                ? <LockClosedIcon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                                : <SpeakerWaveIcon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />}
                            {room}
                        </p>
                        <span className="flex shrink-0 items-center gap-2">
                            {limit !== null && (
                                <span role="img" aria-label={t('home.demo.occupancy', { count: occupants, limit })} className="text-xs font-semibold text-muted">
                                    {occupants}/{limit}
                                </span>
                            )}
                            {recording && (
                                <span className="flex items-center gap-1.5 rounded-full bg-live-tint px-2.5 py-0.5 text-xs font-bold text-live">
                                    <span className="h-[7px] w-[7px] rounded-full bg-[#FF5C5C]"></span>REC
                                </span>
                            )}
                        </span>
                    </div>
                    {/* Room for three members and Voicey, so that the page does not move as they come and go. */}
                    <ul className="flex min-h-28.5 flex-col gap-1.5 pl-7 text-sm text-soft">
                        {members.map((member) => (
                            <li key={member}><Member id={member} name={nameOf(member)} avatarUrl={member === 'you' ? user?.avatarUrl : undefined} /></li>
                        ))}
                        {recording && (
                            <li className="flex items-center gap-2.5"><DiscordAvatar className="h-6 w-6" />Voicey</li>
                        )}
                    </ul>
                </div>

                <div className="flex gap-3 pt-1.5">
                    <DiscordAvatar />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <p className="flex items-center gap-2 text-[15px] font-semibold">
                            Voicey <span className="rounded bg-[#3C45A5] px-1.5 py-px text-[10px] font-bold text-white">BOT</span>
                        </p>
                        <div className="flex flex-col gap-3 rounded-md border-l-4 border-primary bg-inset px-3 py-3.5 sm:px-4">
                            <p className="text-[15px] font-bold">{t('home.demo.panelTitle', { room })}</p>
                            <p className="min-h-10 text-[13px] text-muted sm:min-h-0 lg:min-h-10 xl:min-h-0">
                                {t('home.demo.status', {
                                    limit: limit ?? t('home.demo.noLimit'),
                                    status: locked ? t('home.demo.locked') : t('home.demo.open'),
                                    owner: nameOf(owner),
                                })}
                            </p>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
                                {keys.map(({ action, label, tone = 'bg-key' }) => (
                                    <button
                                        key={action}
                                        type="button"
                                        onClick={(event) => {
                                            menuKeyRef.current = event.currentTarget
                                            press(action)
                                        }}
                                        className={`${KEY_CLASS_NAME} ${tone}`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            {/* Fixed height too: two lines, or one line and the choices. */}
                            <div className="flex min-h-17 flex-col gap-2">
                                <p role="status" className="text-[13px] text-soft">{replyText(reply)}</p>
                                {menu !== null && (
                                    <div className="flex flex-wrap gap-2">
                                        {menu === 'limit'
                                            ? LIMIT_CHOICES.map((choice) => (
                                                <Choice key={choice} onClick={() => choose(() => setLimit(choice))}>{choice}</Choice>
                                            ))
                                            : (menu === 'unban' ? banned : friendsIn(members)).map((friend) => (
                                                <Choice key={friend} onClick={() => choose(() => pick(friend))}>{friend}</Choice>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <p className="absolute -top-4.5 right-2 whitespace-nowrap rounded-xl bg-sky px-4 py-2.5 text-sm font-bold text-base-100 shadow-lg xl:-right-2.5">
                {t('home.preview.createdIn')}
            </p>
        </div>
    )
}

function Member({ id, name, avatarUrl }: { id: MemberId, name: string, avatarUrl?: string }) {
    return (
        <span className="flex items-center gap-2.5">
            {avatarUrl
                ? <img src={avatarUrl} crossOrigin="anonymous" alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-full object-cover" />
                : (
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold uppercase text-[#0B1220]" style={{ backgroundColor: MEMBER_COLORS[id] }}>
                        {name.slice(0, 2)}
                    </span>
                )}
            {name}
        </span>
    )
}

function Choice({ onClick, children }: { onClick: () => void, children: ReactNode }) {
    return (
        <button type="button" onClick={onClick} className="min-h-9 min-w-11 cursor-pointer rounded-lg border border-edge px-3 text-[13px] font-semibold transition hover:bg-key">
            {children}
        </button>
    )
}
