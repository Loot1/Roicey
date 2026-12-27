import { Trans, useTranslation } from 'react-i18next'
import { ExclamationTriangleIcon, EyeIcon, LockClosedIcon, NoSymbolIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import { ActionLink, IconTile, SimplePageHero } from '../components/ui'
import { VOICEY_HELP_DISCORD_URL } from '../config/externalLinks'
import { seoMeta } from '../config/seoMeta'

export function GuidelinesPage() {
    const { t } = useTranslation()

    const commitments = [
        { title: t('guidelines.transparencyTitle'), text: t('guidelines.transparencyText'), Icon: EyeIcon, tone: 'sky' },
        { title: t('guidelines.moderationTitle'), text: t('guidelines.moderationText'), Icon: ShieldCheckIcon, tone: 'sky' },
        { title: t('guidelines.accessTitle'), text: t('guidelines.accessText'), Icon: LockClosedIcon, tone: 'sky' },
        { title: t('guidelines.harassmentTitle'), text: t('guidelines.harassmentText'), Icon: NoSymbolIcon, tone: 'coral' },
    ] as const

    return (
        <>
            <SimplePageHero tag={t('nav.guidelines')} badge={t('guidelines.badge')} title={t('guidelines.title')} subtitle={t('guidelines.subtitle')}>
                <blockquote className="mt-3 flex max-w-[900px] items-start gap-5 rounded-[20px] border border-line bg-surface px-6 py-7 sm:px-8">
                    <svg viewBox="0 0 24 24" className="h-9 w-9 shrink-0 fill-coral max-sm:hidden" aria-hidden="true">
                        <path d="M4 18v-5c0-4 2-7 6-8l1 2c-2 .8-3 2.4-3 4h3v7zm9 0v-5c0-4 2-7 6-8l1 2c-2 .8-3 2.4-3 4h3v7z" />
                    </svg>
                    <p className="display text-[clamp(26px,2.8vw,36px)] leading-[1.2]">
                        <Trans i18nKey="guidelines.quote" components={{ accent: <span className="text-coral" /> }} />
                    </p>
                </blockquote>
            </SimplePageHero>

            <section className="page-column flex flex-col gap-8 pb-12 pt-8">
                <h2 className="display text-[clamp(28px,3vw,40px)]">{t('guidelines.commitmentsTitle')}</h2>
                <ol className="grid gap-5 lg:grid-cols-2">
                    {commitments.map(({ title, text, Icon, tone }, index) => (
                        <li key={title} className="flex flex-col gap-5 rounded-[20px] border border-line bg-surface p-6 sm:flex-row sm:p-8">
                            <IconTile Icon={Icon} tone={tone} />
                            <div className="flex min-w-0 flex-col gap-2.5">
                                <span aria-hidden="true" className="display text-[15px] text-muted">0{index + 1}</span>
                                <h3 className="text-[22px] font-bold leading-snug">{title}</h3>
                                <p className="text-body">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="page-column pb-24 pt-4">
                <div className="flex flex-wrap items-center gap-6 rounded-3xl border border-cta-line bg-cta px-6 py-9 sm:px-10">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-danger-tint text-live">
                        <ExclamationTriangleIcon className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2 max-sm:basis-full">
                        <h2 className="display text-[28px]">{t('guidelines.noncomplianceTitle')}</h2>
                        <p className="text-[17px] text-cta-body">{t('guidelines.noncomplianceText')}</p>
                    </div>
                    <ActionLink href={VOICEY_HELP_DISCORD_URL} variant="outline-cta">{t('guidelines.contact')}</ActionLink>
                </div>
            </section>
        </>
    )
}

export default GuidelinesPage

export const meta = seoMeta('guidelines')
