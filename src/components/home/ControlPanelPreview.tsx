import { PlusIcon, SpeakerWaveIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import { DiscordAvatar } from './DiscordAvatar'

const MEMBERS = [
    { name: 'Mila', color: '#7CC4EA' },
    { name: 'Noah', color: '#F2B66D' },
    { name: 'Sacha', color: '#B9A3FF' },
] as const

const KEY_CLASS_NAME = 'flex min-h-10 items-center justify-center rounded-lg px-1 text-center text-[13px] font-semibold'

/** A temporary channel and its control panel, as they look in Discord. One image to assistive tech. */
export function ControlPanelPreview() {
    const { t } = useTranslation()

    return (
        <div role="img" aria-label={t('home.preview.panelAria')} className="relative">
            <div className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-surface p-4 shadow-[0_30px_80px_rgba(0,0,0,0.25)] sm:p-5">
                <p className="eyebrow text-xs text-muted">{t('home.preview.voiceChannels')}</p>
                <p className="flex items-center gap-2.5 px-3 py-2.5 text-[15px] text-body">
                    <PlusIcon className="h-[18px] w-[18px]" strokeWidth={2} />
                    {t('home.preview.joinToCreate')}
                </p>

                <div className="flex flex-col gap-2.5 rounded-xl bg-chip p-3">
                    <div className="flex items-center justify-between gap-2.5">
                        <p className="flex items-center gap-2.5 text-[15px] font-semibold">
                            <SpeakerWaveIcon className="h-[18px] w-[18px]" strokeWidth={2} />
                            {t('home.preview.channel')}
                        </p>
                        <span className="flex items-center gap-1.5 rounded-full bg-live-tint px-2.5 py-0.5 text-xs font-bold text-live">
                            <span className="h-[7px] w-[7px] rounded-full bg-[#FF5C5C]"></span>REC
                        </span>
                    </div>
                    <div className="flex flex-col gap-1.5 pl-7 text-sm text-soft">
                        {MEMBERS.map(({ name, color }) => (
                            <span key={name} className="flex items-center gap-2.5">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold uppercase text-[#0B1220]" style={{ backgroundColor: color }}>
                                    {name.slice(0, 2)}
                                </span>
                                {name}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex gap-3 pt-1.5">
                    <DiscordAvatar />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <p className="flex items-center gap-2 text-[15px] font-semibold">
                            Voicey <span className="rounded bg-[#3C45A5] px-1.5 py-px text-[10px] font-bold text-white">BOT</span>
                        </p>
                        <div className="flex flex-col gap-3 rounded-md border-l-4 border-primary bg-inset px-3 py-3.5 sm:px-4">
                            <p className="text-[15px] font-bold">{t('home.preview.panelTitle')}</p>
                            <p className="text-[13px] text-muted">{t('home.preview.panelStatus')}</p>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.lock')}</span>
                                <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.limit')}</span>
                                <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.transfer')}</span>
                                <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.kick')}</span>
                                <span className={`${KEY_CLASS_NAME} bg-danger-tint text-danger`}>{t('home.keys.ban')}</span>
                                <span className={`${KEY_CLASS_NAME} bg-primary text-primary-content`}>{t('home.keys.record')}</span>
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
