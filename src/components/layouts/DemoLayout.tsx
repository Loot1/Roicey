import { NavLink, Outlet } from 'react-router'
import { NoSymbolIcon, PlayCircleIcon, PlusIcon } from '@heroicons/react/24/outline'
import { Trans, useTranslation } from 'react-i18next'
import { ActionLink, CtaPanel, IconTile, PageBadge } from '../ui'
import { DEMO_SIDEBAR_NAVIGATION, VOICEY_INVITE_URL } from '../../config'
import { useLocalizedPath } from '../../hooks/useLocale'

/** Public preview of the dashboard: the app frame, with its own intro and closing panel. */
export function DemoLayout() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    return (
        <>
            <section className="page-column flex flex-wrap items-end justify-between gap-6 pb-10 pt-12 lg:pt-16">
                <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-4 max-sm:basis-full">
                    <PageBadge tag={t('demo.intro.tag')}>{t('demo.intro.badge')}</PageBadge>
                    <h1 className="display text-[clamp(36px,4.4vw,56px)] leading-[1.04] tracking-[-0.035em]">
                        <Trans i18nKey="demo.intro.title" components={{ accent: <span className="text-coral" /> }} />
                    </h1>
                    <p className="max-w-[620px] text-lg text-body">{t('demo.intro.description')}</p>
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
                                        className="flex min-h-11 items-center gap-2.5 rounded-[10px] bg-coral-tint px-3 text-[15px] font-semibold text-live"
                                    >
                                        <IconComponent className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                                        {t(item.title)}
                                    </NavLink>
                                )
                            })}
                            {/* Part of the real dashboard, which needs a session: shown, not linked. */}
                            <p className="flex min-h-11 items-center gap-2.5 px-3 text-[15px] text-muted">
                                <NoSymbolIcon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                                {t('demo.layout.restrictions')}
                                <span className="ml-auto rounded-full bg-chip px-2 py-0.5 text-[11px] font-bold">{t('demo.layout.loginRequired')}</span>
                            </p>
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
