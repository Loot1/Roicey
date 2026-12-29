import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'
import { PlayIcon } from '@heroicons/react/24/solid'
import { useTranslation } from 'react-i18next'
import { DiscordAvatar } from './DiscordAvatar'

/** The logs channel with a recording, a ban alert and a transcript. One image to assistive tech. */
export function LogsPreview() {
    const { t } = useTranslation()

    return (
        <div role="img" aria-label={t('home.preview.logsAria')} className="flex flex-col gap-4 rounded-[20px] border border-line bg-surface p-4 sm:p-5.5">
            <p className="flex items-center gap-2 border-b border-line pb-3 font-semibold text-soft">
                <span className="text-xl text-muted">#</span>{t('home.preview.logsChannel')}
            </p>
            <div className="flex gap-3">
                <DiscordAvatar />
                <div className="flex min-w-0 flex-1 flex-col gap-2.5 rounded-md border-l-4 border-primary bg-inset px-4 py-3.5">
                    <p className="text-[15px] font-bold">{t('home.preview.recordingTitle')}</p>
                    <p className="text-[13px] text-muted">{t('home.preview.recordingMeta')}</p>
                    <div className="flex items-center gap-3 rounded-lg bg-chip px-3 py-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-base-content text-base-100">
                            <PlayIcon className="h-3.5 w-3.5" />
                        </span>
                        <span className="h-1.5 flex-1 rounded-full bg-edge">
                            <span className="block h-full w-[38%] rounded-full bg-coral"></span>
                        </span>
                        <span className="text-xs text-muted">0:51</span>
                    </div>
                </div>
            </div>
            <div className="flex gap-3">
                <DiscordAvatar />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-md border-l-4 border-sky bg-inset px-4 py-3.5">
                    <p className="text-[15px] font-bold">{t('home.preview.banTitle')}</p>
                    <p className="text-sm text-soft">{t('home.preview.banText')}</p>
                    <p className="text-[13px] text-muted">{t('home.preview.banMeta')}</p>
                </div>
            </div>
            <div className="flex gap-3">
                <DiscordAvatar />
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <div className="flex w-full flex-col gap-1.5 rounded-md border-l-4 border-primary bg-inset px-4 py-3.5">
                        <p className="text-[15px] font-bold">{t('home.preview.transcriptTitle')}</p>
                        <p className="text-[13px] text-muted">{t('home.preview.transcriptMeta')}</p>
                    </div>
                    <span className="flex items-center gap-1.5 rounded-lg bg-key px-3.5 py-2 text-sm font-semibold">
                        {t('home.preview.transcriptButton')}
                        <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                    </span>
                </div>
            </div>
        </div>
    )
}
