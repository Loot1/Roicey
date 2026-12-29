import type { ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { ArrowDownIcon, ExclamationTriangleIcon, FaceFrownIcon, FaceSmileIcon, ShieldCheckIcon, SpeakerWaveIcon } from '@heroicons/react/24/outline'
import { ActionLink, CtaPanel, IconTile, PageBadge } from '../components/ui'
import { ROICEY_GITHUB_URL, VOICEY_HELP_DISCORD_URL } from '../config/externalLinks'
import { useLocalizedPath } from '../hooks/useLocale'
import { seoMeta } from '../config/seoMeta'

const SECTION_TITLE_CLASS_NAME = 'display text-[clamp(32px,3.6vw,48px)]'

type RoadmapStep = {
    title: string
    period: string
    content: ReactNode
    /** The line only links a step to the next: its colour fades as the steps get further away. */
    lineClassName: string
    numberClassName: string
    cardClassName: string
    periodClassName: string
}

function RoadmapList({ items }: { items: string[] }) {
    return (
        <ul className="flex flex-col gap-2 text-[15px] text-soft">
            {items.map((item) => (
                <li key={item} className="flex gap-2.5"><span aria-hidden="true" className="text-sky">→</span>{item}</li>
            ))}
        </ul>
    )
}

export function AboutPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    const principles = [
        { title: t('about.principle0Title'), text: t('about.principle0Text'), Icon: ExclamationTriangleIcon, tone: 'coral' },
        { title: t('about.principle1Title'), text: t('about.principle1Text'), Icon: ShieldCheckIcon, tone: 'sky' },
        { title: t('about.principle2Title'), text: t('about.principle2Text'), Icon: SpeakerWaveIcon, tone: 'coral' },
    ] as const

    const roadmapSteps: RoadmapStep[] = [
        {
            title: t('about.roadmap0Title'),
            period: t('about.roadmap0Period'),
            content: <p className="text-body">{t('about.roadmap0Text')}</p>,
            lineClassName: 'bg-primary',
            numberClassName: 'bg-primary text-primary-content',
            cardClassName: 'border-line',
            periodClassName: 'bg-sky-tint text-sky',
        },
        {
            title: t('about.roadmap1Title'),
            period: t('about.roadmap1Period'),
            content: <p className="text-body">{t('about.roadmap1Text')}</p>,
            lineClassName: 'bg-primary',
            numberClassName: 'bg-primary text-primary-content',
            cardClassName: 'border-line',
            periodClassName: 'bg-sky-tint text-sky',
        },
        {
            title: t('about.roadmap2Title'),
            period: t('about.roadmap2Period'),
            content: (
                <RoadmapList
                    items={[
                        t('about.roadmap2Item0'),
                        t('about.roadmap2Item1'),
                        t('about.roadmap2Item2'),
                        t('about.roadmap2Item3'),
                        t('about.roadmap2Item4'),
                    ]}
                />
            ),
            lineClassName: 'bg-primary',
            numberClassName: 'bg-primary text-primary-content',
            cardClassName: 'border-line',
            periodClassName: 'bg-sky-tint text-sky',
        },
        {
            title: t('about.roadmap3Title'),
            period: t('about.roadmap3Period'),
            content: (
                <RoadmapList
                    items={[t('about.roadmap3Item0'), t('about.roadmap3Item1'), t('about.roadmap3Item2'), t('about.roadmap3Item3')]}
                />
            ),
            lineClassName: 'bg-line',
            numberClassName: 'bg-primary text-primary-content',
            cardClassName: 'border-cta-line',
            periodClassName: 'bg-live-tint text-live',
        },
    ]

    return (
        <>
            <section className="page-column grid items-center gap-14 pb-20 pt-14 lg:grid-cols-2 lg:pt-22">
                <div className="flex min-w-0 flex-col gap-6.5">
                    <PageBadge tag={t('nav.about')}>{t('about.badge')}</PageBadge>
                    <h1 className="display text-[clamp(40px,5vw,64px)] leading-[1.03] tracking-[-0.035em]">
                        <Trans i18nKey="about.title" components={{ accent: <span className="text-coral" /> }} />
                    </h1>
                    <p className="max-w-[560px] text-lg leading-[1.65] text-body">{t('about.description')}</p>
                    <div className="flex flex-wrap gap-3">
                        <ActionLink to={localizedPath('/docs/recording')}>{t('about.ctaRecord')}</ActionLink>
                        <ActionLink to={localizedPath('/guidelines')} variant="outline">{t('about.ctaGuidelines')}</ActionLink>
                    </div>
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                    <figure className="flex flex-col gap-3.5 rounded-[20px] border border-dashed border-edge bg-inset p-6.5 text-muted">
                        <div className="flex items-center justify-between gap-3 text-xs">
                            <p className="eyebrow">{t('about.beforeLabel')}</p>
                            <p className="rounded-full bg-chip px-2.5 py-0.5 font-bold">{t('about.beforeSublabel')}</p>
                        </div>
                        <blockquote className="font-display text-2xl font-semibold leading-tight">{t('about.beforeQuote')}</blockquote>
                        <figcaption className="flex items-center gap-2.5 text-sm">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-line"><FaceFrownIcon className="h-4 w-4" strokeWidth={2} aria-hidden="true" /></span>
                            {t('about.beforeAuthor')}
                        </figcaption>
                    </figure>
                    <div aria-hidden="true" className="relative -my-7.5 flex h-11 w-11 items-center justify-center self-center rounded-full border border-line bg-pill text-sky">
                        <ArrowDownIcon className="h-[18px] w-[18px]" strokeWidth={2.2} />
                    </div>
                    <figure className="flex flex-col gap-3.5 rounded-[20px] border border-cta-line bg-surface p-6.5 shadow-[0_30px_80px_rgba(0,0,0,0.25)]">
                        <div className="flex items-center justify-between gap-3 text-xs">
                            <p className="eyebrow text-coral">{t('about.afterLabel')}</p>
                            <p className="flex items-center gap-1.5 rounded-full bg-live-tint px-2.5 py-0.5 font-bold text-live">
                                <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-[#FF5C5C]"></span>
                                {t('about.afterSublabel')}
                            </p>
                        </div>
                        <blockquote className="font-display text-2xl font-semibold leading-tight">{t('about.afterQuote')}</blockquote>
                        <figcaption className="flex items-center gap-2.5 text-sm text-soft">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-coral-tint text-coral"><FaceSmileIcon className="h-4 w-4" strokeWidth={2} aria-hidden="true" /></span>
                            {t('about.afterAuthor')}
                        </figcaption>
                    </figure>
                </div>
            </section>

            <section className="border-t border-rule bg-band">
                <div className="page-column flex flex-col gap-11 py-18 lg:py-24">
                    <div className="flex max-w-[640px] flex-col gap-3">
                        <p className="eyebrow text-sm text-sky">{t('about.principlesBadge')}</p>
                        <h2 className={SECTION_TITLE_CLASS_NAME}>{t('about.principlesTitle')}</h2>
                    </div>
                    <div className="grid gap-5 md:grid-cols-3">
                        {principles.map(({ title, text, Icon, tone }) => (
                            <article key={title} className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-surface p-6 lg:p-8">
                                <IconTile Icon={Icon} tone={tone} />
                                <h3 className="text-[21px] font-bold leading-[1.3]">{title}</h3>
                                <p className="text-body">{text}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="page-column flex flex-col gap-12 pb-24 pt-18 lg:pt-24">
                <div className="flex max-w-[680px] flex-col gap-3">
                    <p className="eyebrow text-sm text-coral">{t('about.roadmapBadge')}</p>
                    <h2 className={SECTION_TITLE_CLASS_NAME}>{t('about.roadmapTitle')}</h2>
                </div>
                <ol className="grid gap-8 md:grid-cols-2 md:gap-5 xl:grid-cols-4">
                    {roadmapSteps.map((step, index) => (
                        <li key={step.title} className="flex min-w-0 flex-col gap-4.5">
                            <div aria-hidden="true" className="flex items-center gap-3">
                                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold ${step.numberClassName}`}>{index + 1}</span>
                                <span className={`h-0.5 flex-1 ${step.lineClassName}`}></span>
                            </div>
                            <div className={`flex flex-1 flex-col gap-2.5 rounded-[18px] border bg-surface p-6.5 ${step.cardClassName}`}>
                                <p className={`self-start rounded-full px-2.5 py-0.5 text-xs font-bold ${step.periodClassName}`}>{step.period}</p>
                                <h3 className="text-[21px] font-bold">{step.title}</h3>
                                {step.content}
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <CtaPanel
                title={t('about.cta.title')}
                description={t('about.cta.description')}
                actions={
                    <>
                        <ActionLink href={VOICEY_HELP_DISCORD_URL}>{t('home.hero.joinDiscord')}</ActionLink>
                        <ActionLink href={ROICEY_GITHUB_URL} variant="outline-cta">{t('about.cta.github')}</ActionLink>
                    </>
                }
            />
        </>
    )
}

export default AboutPage

export const meta = seoMeta('about')
