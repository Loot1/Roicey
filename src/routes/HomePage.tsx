import { useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { ChatBubbleLeftRightIcon, CheckIcon, MicrophoneIcon, PlusIcon, RectangleStackIcon, ShieldCheckIcon, TrashIcon, UserPlusIcon } from '@heroicons/react/24/outline'
import logoSansFond from '../assets/images/voicey-logo-640.webp'
import { FeaturedServers } from '../components/FeaturedServers'
import { DocsCode } from '../components/docs/DocsCode'
import { DocsCollapse } from '../components/docs/DocsCollapse'
import { ControlPanelPreview } from '../components/home/ControlPanelPreview'
import { LogsPreview } from '../components/home/LogsPreview'
import { WaveformDecoration } from '../components/home/WaveformDecoration'
import { ActionLink, ArrowLink, IconTile, PageBadge } from '../components/ui'
import { getPublicStats } from '../api/discordAuth'
import { VOICEY_HELP_DISCORD_URL, VOICEY_INVITE_URL } from '../config'
import type { FeaturedServer } from '../types'
import { useLocalizedPath } from '../hooks/useLocale'
import { seoMeta } from '../config/seoMeta'

type PublicStats = Awaited<ReturnType<typeof getPublicStats>>['stats']

const CARD_CLASS_NAME = 'flex flex-col gap-3.5 rounded-[20px] border border-line bg-surface p-6 sm:p-8'
const SECTION_TITLE_CLASS_NAME = 'display text-[clamp(32px,3.6vw,48px)]'
const KEY_CLASS_NAME = 'rounded-lg px-3.5 py-2 text-sm font-semibold'

export function HomePage() {
    const { t, i18n } = useTranslation()
    const localizedPath = useLocalizedPath()
    const locale = i18n.language.startsWith('fr') ? 'fr-FR' : 'en-US'
    const [stats, setStats] = useState<PublicStats | null>(null)
    const [featuredServers, setFeaturedServers] = useState<FeaturedServer[]>([])
    const [homeDataLoading, setHomeDataLoading] = useState(true)
    const [homeDataFailed, setHomeDataFailed] = useState(false)

    useEffect(() => {
        let ignore = false

        const loadHomeData = async () => {
            try {
                const publicHomeData = await getPublicStats()
                if (!ignore) {
                    setStats(publicHomeData.stats)
                    setFeaturedServers(publicHomeData.servers)
                    setHomeDataFailed(false)
                }
            } catch {
                if (!ignore) {
                    setStats(null)
                    setFeaturedServers([])
                    setHomeDataFailed(true)
                }
            } finally {
                if (!ignore) {
                    setHomeDataLoading(false)
                }
            }
        }

        void loadHomeData()

        return () => {
            ignore = true
        }
    }, [])

    // Nothing to show until the API answers: a dash, rather than a false zero.
    const formatStat = (value: number | undefined) => value === undefined ? '–' : value.toLocaleString(locale)

    const statItems = [
        { label: t('home.stats.roomsTotal'), value: formatStat(stats?.totalVoiceRooms) },
        { label: t('home.stats.activeServers'), value: formatStat(stats?.totalActiveServers) },
        { label: t('home.stats.creationTime'), value: '< 1 s' },
        { label: t('home.stats.roomsCreatedToday'), value: formatStat(stats?.createdVoiceRoomsToday), highlighted: true },
    ]

    const heroPoints = [t('home.hero.point0'), t('home.hero.point1'), t('home.hero.point2')]
    const moderationPoints = [t('home.moderation.point0'), t('home.moderation.point1'), t('home.moderation.point2'), t('home.moderation.point3'), t('home.moderation.point4')]

    const smallFeatures = [
        { Icon: ChatBubbleLeftRightIcon, title: t('home.features.transcripts.title'), description: t('home.features.transcripts.description'), link: t('home.features.transcripts.link'), to: '/docs/transcripts' },
        { Icon: ShieldCheckIcon, title: t('home.features.bans.title'), description: t('home.features.bans.description'), link: t('home.features.bans.link'), to: '/docs/moderation' },
        { Icon: TrashIcon, title: t('home.features.cleanup.title'), description: t('home.features.cleanup.description'), link: t('home.features.cleanup.link'), to: '/auto-voice-channels' },
        { Icon: UserPlusIcon, title: t('home.features.permissions.title'), description: t('home.features.permissions.description'), link: t('home.features.permissions.link'), to: '/docs/settings' },
    ]

    const steps = [
        { title: t('home.setup.step1'), description: t('home.setup.step1Desc') },
        { title: <Trans i18nKey="home.setup.step2" components={{ command: <DocsCode>{null}</DocsCode> }} />, description: t('home.setup.step2Desc') },
        { title: t('home.setup.step3'), description: t('home.setup.step3Desc') },
    ]

    return (
        <>
            <section className="page-column grid items-center gap-14 pb-18 pt-14 lg:grid-cols-2 lg:pt-22">
                <div className="flex min-w-0 flex-col gap-7">
                    <PageBadge tag={t('home.hero.tag')}>{t('home.hero.badge')}</PageBadge>
                    <h1 className="display text-[clamp(42px,5.4vw,72px)] leading-[1.02] tracking-[-0.035em]">
                        <Trans i18nKey="home.hero.title" components={{ accent: <span className="text-coral" /> }} />
                    </h1>
                    <p className="max-w-[540px] text-[19px] leading-[1.6] text-body">{t('home.hero.description')}</p>
                    <div className="flex flex-wrap gap-3">
                        <ActionLink href={VOICEY_INVITE_URL} Icon={PlusIcon}>{t('nav.addBot')}</ActionLink>
                        <ActionLink href={VOICEY_HELP_DISCORD_URL} variant="outline">{t('home.hero.joinDiscord')}</ActionLink>
                    </div>
                    <ul className="flex flex-wrap gap-x-5.5 gap-y-2 text-sm text-muted">
                        {heroPoints.map((point) => (
                            <li key={point} className="flex items-center gap-2">
                                <CheckIcon className="h-4 w-4 shrink-0 text-sky" strokeWidth={2.4} aria-hidden="true" />
                                {point}
                            </li>
                        ))}
                    </ul>
                </div>
                <ControlPanelPreview />
            </section>

            <section aria-label={t('home.stats.aria')} className="border-y border-rule bg-band">
                <dl className="page-column grid grid-cols-2 gap-x-10 gap-y-7 py-9 lg:grid-cols-4">
                    {statItems.map(({ label, value, highlighted }) => (
                        <div key={label} className="flex flex-col-reverse justify-end gap-1">
                            <dt className="text-[15px] text-muted">{label}</dt>
                            <dd className={`display text-[34px] sm:text-[44px] ${highlighted ? 'text-coral' : ''}`}>{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section className="page-column flex flex-col gap-12 pb-10 pt-18 lg:pt-26">
                <div className="flex max-w-[680px] flex-col gap-3.5">
                    <p className="eyebrow text-sm text-sky">{t('home.features.eyebrow')}</p>
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('home.features.title')}</h2>
                    <p className="text-lg text-body">{t('home.features.subtitle')}</p>
                </div>

                <div className="grid gap-5 lg:grid-cols-6">
                    <article className={`${CARD_CLASS_NAME} lg:col-span-4`}>
                        <IconTile Icon={RectangleStackIcon} tone="coral" />
                        <h3 className="text-[22px] font-bold">{t('home.features.buttons.title')}</h3>
                        <p className="max-w-[520px] text-body">{t('home.features.buttons.description')}</p>
                        <div className="flex flex-wrap gap-2 pt-2" aria-hidden="true">
                            <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.lock')}</span>
                            <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.limitTo')}</span>
                            <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.transfer')}</span>
                            <span className={`${KEY_CLASS_NAME} bg-key`}>{t('home.keys.kick')}</span>
                            <span className={`${KEY_CLASS_NAME} bg-danger-tint text-danger`}>{t('home.keys.ban')}</span>
                        </div>
                        <ArrowLink to={localizedPath('/docs/commands')}>{t('home.features.buttons.link')}</ArrowLink>
                    </article>

                    <article className={`${CARD_CLASS_NAME} lg:col-span-2`}>
                        <IconTile Icon={MicrophoneIcon} tone="coral" />
                        <h3 className="text-[22px] font-bold">{t('home.features.recording.title')}</h3>
                        <p className="text-body">{t('home.features.recording.description')}</p>
                        <WaveformDecoration />
                        <ArrowLink to={localizedPath('/docs/recording')}>{t('home.features.recording.link')}</ArrowLink>
                    </article>

                    {smallFeatures.map(({ Icon, title, description, link, to }) => (
                        <article key={title} className={`${CARD_CLASS_NAME} lg:col-span-3`}>
                            <IconTile Icon={Icon} />
                            <h3 className="text-xl font-bold">{title}</h3>
                            <p className="text-body">{description}</p>
                            <ArrowLink to={localizedPath(to)}>{link}</ArrowLink>
                        </article>
                    ))}
                </div>
            </section>

            <section className="page-column grid items-center gap-14 py-16 lg:grid-cols-[minmax(0,0.87fr)_minmax(0,1fr)] lg:py-20">
                <div className="flex min-w-0 flex-col gap-5">
                    <p className="eyebrow text-sm text-coral">{t('home.moderation.eyebrow')}</p>
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('home.moderation.title')}</h2>
                    <p className="text-lg text-body">{t('home.moderation.description')}</p>
                    <ul className="flex flex-col gap-3.5">
                        {moderationPoints.map((point) => (
                            <li key={point} className="flex gap-3">
                                <CheckIcon className="h-5.5 w-5.5 shrink-0 text-sky" strokeWidth={2.4} aria-hidden="true" />
                                {point}
                            </li>
                        ))}
                    </ul>
                    <div className="pt-1.5">
                        <ActionLink to={localizedPath('/docs/moderation')} variant="outline">{t('home.moderation.link')}</ActionLink>
                    </div>
                </div>
                <LogsPreview />
            </section>

            <section className="page-column flex flex-col gap-10 py-14 lg:py-18">
                <div className="flex flex-wrap items-center justify-between gap-5">
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('home.setup.title')}</h2>
                    <ActionLink to={localizedPath('/docs')} variant="outline">{t('home.setup.link')}</ActionLink>
                </div>
                <ol className="grid gap-8 md:grid-cols-3 md:gap-5">
                    {steps.map(({ title, description }, index) => (
                        <li key={index} className={`flex flex-col gap-2.5 border-t-2 pt-5.5 ${index === 0 ? 'border-primary' : 'border-edge'}`}>
                            <span aria-hidden="true" className={`display text-xl ${index === 0 ? 'text-coral' : 'text-muted'}`}>0{index + 1}</span>
                            <h3 className="text-[22px] font-bold">{title}</h3>
                            <p className="text-body">{description}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <FeaturedServers
                servers={featuredServers}
                nonFeaturedActiveServers={stats?.nonFeaturedActiveServers}
                loading={homeDataLoading}
                error={homeDataFailed ? t('home.dataError') : null}
            />

            {/*
              * These three questions are also declared as a FAQPage in the
              * page's JSON-LD, so they are real headings with real answers
              * rather than styled divs.
              */}
            <section className="page-column grid gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)]">
                <h2 className="display text-[clamp(28px,3vw,40px)]">{t('home.setup.faq.title')}</h2>
                <div className="flex flex-col gap-3">
                    <DocsCollapse name="faq-voicey" title={t('home.setup.faq.q1')} defaultOpen>
                        <p>{t('home.setup.faq.a1')}</p>
                    </DocsCollapse>
                    <DocsCollapse name="faq-voicey" title={t('home.setup.faq.q2')}>
                        <p>{t('home.setup.faq.a2')}</p>
                    </DocsCollapse>
                    <DocsCollapse name="faq-voicey" title={t('home.setup.faq.q3')}>
                        <p>{t('home.setup.faq.a3')}</p>
                    </DocsCollapse>
                </div>
            </section>

            <section className="page-column pb-24 pt-12">
                <div className="grid items-center gap-10 rounded-[28px] border border-cta-line bg-cta px-6 py-10 sm:p-12 md:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
                    <div className="flex min-w-0 flex-col gap-4.5">
                        <h2 className="display text-[clamp(32px,3.8vw,52px)] leading-[1.05]">{t('home.cta.title')}</h2>
                        <p className="max-w-[560px] text-lg text-cta-body">{t('home.cta.description')}</p>
                        <div className="flex flex-wrap gap-3 pt-1.5">
                            <ActionLink href={VOICEY_INVITE_URL}>{t('nav.addBot')}</ActionLink>
                            <ActionLink to={localizedPath('/docs')} variant="outline-cta">{t('home.cta.docs')}</ActionLink>
                        </div>
                    </div>
                    <img
                        src={logoSansFond}
                        alt={t('home.hero.logoAlt')}
                        width={640}
                        height={640}
                        loading="lazy"
                        decoding="async"
                        className="mx-auto w-full max-w-[340px] object-contain"
                    />
                </div>
            </section>
        </>
    )
}

export default HomePage

export const meta = seoMeta('home')
