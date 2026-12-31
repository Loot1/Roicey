import { Trans, useTranslation } from 'react-i18next'
import { PlusIcon } from '@heroicons/react/24/outline'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsCollapse } from '../../components/docs/DocsCollapse'
import { DocsTable } from '../../components/docs/DocsTable'
import { ControlPanelPreview } from '../../components/home/ControlPanelPreview'
import { LogsPreview } from '../../components/home/LogsPreview'
import { ActionLink, CtaPanel, PageBadge } from '../../components/ui'
import { VOICEY_INVITE_URL } from '../../config'
import { seoMeta } from '../../config/seoMeta'
import { useLocalizedPath } from '../../hooks/useLocale'

const SECTION_TITLE_CLASS_NAME = 'display text-[clamp(32px,3.6vw,48px)]'
const KEY_CLASS_NAME = 'rounded-lg px-4 py-2.5 font-semibold'

export function AutoVoiceChannelsPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    const steps = [
        { title: t('landing.autoVoiceChannels.step0Title'), text: t('landing.autoVoiceChannels.step0Text') },
        { title: t('landing.autoVoiceChannels.step1Title'), text: t('landing.autoVoiceChannels.step1Text') },
        { title: t('landing.autoVoiceChannels.step2Title'), text: t('landing.autoVoiceChannels.step2Text') },
    ]

    const setupSteps = [
        { title: t('landing.autoVoiceChannels.setup0Title'), text: t('landing.autoVoiceChannels.setup0Text') },
        { title: <Trans i18nKey="landing.autoVoiceChannels.setup1Title" components={{ command: <DocsCode>{null}</DocsCode> }} />, text: t('landing.autoVoiceChannels.setup1Text') },
        { title: t('landing.autoVoiceChannels.setup2Title'), text: t('landing.autoVoiceChannels.setup2Text') },
    ]

    const comparison = [
        { fixed: t('landing.autoVoiceChannels.compare0Fixed'), auto: t('landing.autoVoiceChannels.compare0Auto') },
        { fixed: t('landing.autoVoiceChannels.compare1Fixed'), auto: t('landing.autoVoiceChannels.compare1Auto') },
        { fixed: t('landing.autoVoiceChannels.compare2Fixed'), auto: t('landing.autoVoiceChannels.compare2Auto') },
    ]

    return (
        <>
            <section className="page-column grid items-center gap-14 pb-18 pt-14 lg:grid-cols-2 lg:pt-22">
                <div className="flex min-w-0 flex-col gap-7">
                    <PageBadge tag={t('home.hero.tag')}>{t('landing.autoVoiceChannels.name')}</PageBadge>
                    <h1 className="display text-[clamp(40px,5vw,64px)] leading-[1.03] tracking-[-0.035em]">
                        <Trans i18nKey="landing.autoVoiceChannels.title" components={{ accent: <span className="text-coral" /> }} />
                    </h1>
                    <p className="max-w-[540px] text-[19px] leading-[1.6] text-body">{t('landing.autoVoiceChannels.description')}</p>
                    <div className="flex flex-wrap gap-3">
                        <ActionLink href={VOICEY_INVITE_URL} Icon={PlusIcon}>{t('nav.addBot')}</ActionLink>
                        <ActionLink to={localizedPath('/docs')} variant="outline">{t('landing.autoVoiceChannels.setupLink')}</ActionLink>
                    </div>
                </div>
                <ControlPanelPreview />
            </section>

            <section className="border-y border-rule bg-band">
                <div className="page-column flex flex-col gap-10 py-16 lg:py-20">
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('landing.autoVoiceChannels.stepsTitle')}</h2>
                    <ol className="grid gap-8 md:grid-cols-3 md:gap-5">
                        {steps.map(({ title, text }, index) => (
                            <li key={title} className={`flex flex-col gap-2.5 border-t-2 pt-5.5 ${index === 0 ? 'border-primary' : 'border-edge'}`}>
                                <span aria-hidden="true" className={`display text-xl ${index === 0 ? 'text-coral' : 'text-muted'}`}>0{index + 1}</span>
                                <h3 className="text-[22px] font-bold">{title}</h3>
                                <p className="text-body">{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="page-column grid items-start gap-10 pb-10 pt-18 lg:grid-cols-2 lg:gap-14 lg:pt-24">
                <div className="flex min-w-0 flex-col gap-5">
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('landing.autoVoiceChannels.setupTitle')}</h2>
                    <div className="pt-1.5">
                        <ActionLink to={localizedPath('/docs')} variant="outline">{t('home.setup.link')}</ActionLink>
                    </div>
                </div>
                <ol className="flex flex-col gap-3">
                    {setupSteps.map(({ title, text }, index) => (
                        <li key={index} className="flex gap-4 rounded-[20px] border border-line bg-surface p-5.5 sm:p-6">
                            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coral-tint font-bold text-coral">{index + 1}</span>
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h3 className="text-xl font-bold">{title}</h3>
                                <p className="text-body">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="page-column grid items-center gap-10 pb-10 pt-18 lg:grid-cols-2 lg:gap-14 lg:pt-24">
                <div className="flex min-w-0 flex-col gap-5">
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('landing.autoVoiceChannels.buttonsTitle')}</h2>
                    <p className="text-lg text-body">{t('landing.autoVoiceChannels.buttonsText')}</p>
                    <div className="pt-1.5">
                        <ActionLink to={localizedPath('/docs/commands')} variant="outline">{t('home.features.buttons.link')}</ActionLink>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3 rounded-[20px] border border-line bg-surface p-6 sm:p-8" aria-hidden="true">
                    <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.lock')}</span>
                    <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.limit')}</span>
                    <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.transfer')}</span>
                    <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.claim')}</span>
                    <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.kick')}</span>
                    <span className={`${KEY_CLASS_NAME} bg-danger-tint text-danger`}>{t('home.keys.ban')}</span>
                </div>
            </section>

            <section className="page-column flex flex-col gap-8 py-14 lg:py-18">
                <h2 className={SECTION_TITLE_CLASS_NAME}>{t('landing.autoVoiceChannels.compareTitle')}</h2>
                <DocsTable
                    columns={[
                        { key: 'fixed', header: t('landing.autoVoiceChannels.compareFixed'), headerClassName: 'w-1/2', render: (row) => row.fixed },
                        { key: 'auto', header: t('landing.autoVoiceChannels.compareAuto'), headerClassName: 'w-1/2', cellClassName: 'font-semibold', render: (row) => row.auto },
                    ]}
                    rows={comparison}
                />
            </section>

            <section className="page-column grid items-center gap-14 py-14 lg:grid-cols-[minmax(0,0.87fr)_minmax(0,1fr)] lg:py-18">
                <div className="flex min-w-0 flex-col gap-5">
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('landing.autoVoiceChannels.moderationTitle')}</h2>
                    <p className="text-lg text-body">{t('landing.autoVoiceChannels.moderationText')}</p>
                    <div className="pt-1.5">
                        <ActionLink to={localizedPath('/docs/moderation')} variant="outline">{t('home.moderation.link')}</ActionLink>
                    </div>
                </div>
                <LogsPreview />
            </section>

            {/* Also declared as a FAQPage in the page's JSON-LD: see structuredData.ts. */}
            <section className="page-column grid gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)]">
                <h2 className="display text-[clamp(28px,3vw,40px)]">{t('home.setup.faq.title')}</h2>
                <div className="flex flex-col gap-3">
                    <DocsCollapse name="faq-auto-voice-channels" title={t('landing.autoVoiceChannels.faq.q1')} defaultOpen>
                        <p>{t('landing.autoVoiceChannels.faq.a1')}</p>
                    </DocsCollapse>
                    <DocsCollapse name="faq-auto-voice-channels" title={t('landing.autoVoiceChannels.faq.q2')}>
                        <p>{t('landing.autoVoiceChannels.faq.a2')}</p>
                    </DocsCollapse>
                    <DocsCollapse name="faq-auto-voice-channels" title={t('landing.autoVoiceChannels.faq.q3')}>
                        <p>{t('landing.autoVoiceChannels.faq.a3')}</p>
                    </DocsCollapse>
                    <DocsCollapse name="faq-auto-voice-channels" title={t('landing.autoVoiceChannels.faq.q4')}>
                        <p>{t('landing.autoVoiceChannels.faq.a4')}</p>
                    </DocsCollapse>
                </div>
            </section>

            <CtaPanel
                title={t('landing.autoVoiceChannels.ctaTitle')}
                description={t('home.setup.step1Desc')}
                actions={
                    <>
                        <ActionLink href={VOICEY_INVITE_URL}>{t('nav.addBot')}</ActionLink>
                        <ActionLink to={localizedPath('/docs')} variant="outline-cta">{t('home.cta.docs')}</ActionLink>
                    </>
                }
            />
        </>
    )
}

export default AutoVoiceChannelsPage

export const meta = seoMeta('autoVoiceChannels')
