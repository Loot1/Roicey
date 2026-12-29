import { NavLink, Outlet } from 'react-router'
import { PlayCircleIcon, PlusIcon } from '@heroicons/react/24/outline'
import { Trans, useTranslation } from 'react-i18next'
import { ActionLink, CtaPanel, IconTile, PageBadge } from '../ui'
import { DEMO_SIDEBAR_NAVIGATION, VOICEY_INVITE_URL } from '../../config'
import { useLocale, useLocalizedPath } from '../../hooks/useLocale'

/** What each page shows, by path. */
const INTROS = {
    '/demo': { title: 'demo.recordings.title', description: 'demo.recordings.description' },
    '/demo/transcripts': { title: 'demo.transcripts.title', description: 'demo.transcripts.description' },
    '/demo/stats': { title: 'demo.stats.title', description: 'demo.stats.description' },
    '/demo/logs': { title: 'demo.logs.title', description: 'demo.logs.description' },
} as const

/** Public preview of the dashboard: the app frame, with its own intro and closing panel. */
export function DemoLayout() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()
    const { basePath } = useLocale()
    const page = basePath in INTROS ? basePath as keyof typeof INTROS : '/demo'

    return (
        <>
            <section className="page-column flex flex-wrap items-end justify-between gap-6 pb-10 pt-12 lg:pt-16">
                <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-4 max-sm:basis-full">
                    <PageBadge tag={t('demo.intro.tag')}>{t('demo.intro.badge')}</PageBadge>
                    <h1 className="display text-[clamp(36px,4.4vw,56px)] leading-[1.04] tracking-[-0.035em]">
                        <Trans i18nKey={INTROS[page].title} components={{ accent: <span className="text-coral" /> }} />
                    </h1>
                    <p className="max-w-[620px] text-lg text-body">{t(INTROS[page].description)}</p>
                </div>
                <ActionLink href={VOICEY_INVITE_URL} Icon={PlusIcon}>{t('nav.addBot')}</ActionLink>
            </section>

            <section aria-label={t('demo.layout.frameAria')} className="page-column pb-18">
                <div className="flex flex-col gap-5 rounded-3xl border border-line bg-band p-3 sm:p-5 lg:flex-row">
                    <aside className="flex shrink-0 flex-col gap-4.5 lg:w-60">
                        <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-4.5">
                            <p className="flex items-center gap-2.5 font-bold">
                                <IconTile Icon={PlayCircleIcon} tone="coral" size="sm" />
                                {t('demo.layout.sidebarTitle')}
                            </p>
                            <p className="text-sm text-muted">{t('demo.layout.sidebarDesc')}</p>
                        </div>

                        <nav aria-label={t('demo.layout.navAria')} className="flex flex-col gap-1">
                            <p className="eyebrow px-3 pb-1.5 text-xs text-muted">{t('demo.layout.navSection')}</p>
                            {DEMO_SIDEBAR_NAVIGATION.map((item) => {
                                const IconComponent = item.icon

                                return (
                                    <NavLink
                                        key={item.id}
                                        to={localizedPath(item.href)}
                                        end={item.end}
                                        className={({ isActive }) => `flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-[15px] transition-colors ${
                                            isActive
                                                ? 'bg-coral-tint font-semibold text-live'
                                                : 'text-soft hover:text-coral'
                                        }`}
                                    >
                                        <IconComponent className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                                        {t(item.title)}
                                    </NavLink>
                                )
                            })}
                        </nav>
                    </aside>

                    <div className="min-w-0 flex-1">
                        <Outlet />
                    </div>
                </div>
            </section>

            <CtaPanel
                title={t('demo.cta.title')}
                description={t('demo.cta.description')}
                actions={
                    <>
                        <ActionLink href={VOICEY_INVITE_URL}>{t('nav.addBot')}</ActionLink>
                        <ActionLink to={localizedPath('/docs')} variant="outline-cta">{t('nav.docs')}</ActionLink>
                    </>
                }
            />
        </>
    )
}

export default DemoLayout
