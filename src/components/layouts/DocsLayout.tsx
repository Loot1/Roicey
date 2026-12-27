import { Link, NavLink, Outlet } from 'react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChatBubbleOvalLeftIcon } from '@heroicons/react/24/outline'
import { ResponsiveSidebarLayout } from './ResponsiveSidebarLayout'
import { IconTile } from '../ui'
import { DOCS_SIDEBAR_NAVIGATION } from '../../config'
import { VOICEY_HELP_DISCORD_URL } from '../../config/externalLinks'
import { useLocale, useLocalizedPath } from '../../hooks/useLocale'

const PAGER_LINK_CLASS_NAME = 'flex min-w-0 flex-col gap-1 rounded-2xl border border-line px-5.5 py-5 transition-colors hover:border-edge hover:text-coral'

export function DocsLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()
    const { basePath } = useLocale()

    // The sidebar's order is the reading order the pager follows.
    const currentIndex = DOCS_SIDEBAR_NAVIGATION.findIndex((item) => item.href === basePath)
    const currentPage = DOCS_SIDEBAR_NAVIGATION[currentIndex]
    const previousPage = DOCS_SIDEBAR_NAVIGATION[currentIndex - 1]
    const nextPage = currentPage ? DOCS_SIDEBAR_NAVIGATION[currentIndex + 1] : undefined

    return (
        <ResponsiveSidebarLayout
            mobileTitle={t('docs.layout.mobileTitle')}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onCloseSidebar={() => setSidebarOpen(false)}
            containerClassName="mx-auto w-full max-w-[1200px] lg:gap-12 lg:px-8 lg:pb-24 lg:pt-12"
            asideClassName="fixed inset-y-0 left-0 z-40 w-72 shrink-0 overflow-y-auto border-r border-line bg-band p-4 lg:static lg:z-auto lg:w-65 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0"
            contentWrapperClassName="flex flex-col gap-14 px-5 pb-20 pt-8 sm:px-8 lg:p-0"
            sidebar={
                <div className="flex flex-col gap-6">
                    <nav aria-label={t('docs.layout.navSection')} className="flex flex-col gap-0.5">
                        <p className="eyebrow px-3 pb-2 text-xs text-muted">{t('docs.layout.navSection')}</p>
                        {DOCS_SIDEBAR_NAVIGATION.map((item) => {
                            const IconComponent = item.icon

                            return (
                                <NavLink
                                    key={item.id}
                                    to={localizedPath(item.href)}
                                    end={item.href === '/docs'}
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] transition-colors ${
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

                    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
                        <p className="flex items-center gap-2.5 font-bold">
                            <IconTile Icon={ChatBubbleOvalLeftIcon} size="sm" />
                            {t('docs.layout.helpTitle')}
                        </p>
                        <p className="text-sm text-muted">{t('docs.layout.helpText')}</p>
                        <a href={VOICEY_HELP_DISCORD_URL} target="_blank" rel="noreferrer" className="btn btn-primary">
                            {t('docs.layout.helpButton')}
                        </a>
                    </div>
                </div>
            }
        >
            <div className="flex flex-col gap-3.5">
                {currentPage ? (
                    <nav aria-label={t('docs.layout.breadcrumbAria')} className="text-sm text-muted">
                        <ol className="flex flex-wrap gap-1.5">
                            <li>{t('docs.layout.navSection')}</li>
                            <li aria-hidden="true">/</li>
                            <li aria-current="page" className="text-soft">{t(currentPage.title)}</li>
                        </ol>
                    </nav>
                ) : null}
                <Outlet />
            </div>

            {previousPage || nextPage ? (
                <nav aria-label={t('docs.layout.pagerAria')} className="grid gap-4 sm:grid-cols-2">
                    {previousPage ? (
                        <Link to={localizedPath(previousPage.href)} className={PAGER_LINK_CLASS_NAME}>
                            <span className="text-[13px] text-muted"><span aria-hidden="true">← </span>{t('docs.layout.previous')}</span>
                            <span className="text-[17px] font-semibold">{t(previousPage.title)}</span>
                        </Link>
                    ) : null}
                    {nextPage ? (
                        <Link to={localizedPath(nextPage.href)} className={`${PAGER_LINK_CLASS_NAME} text-right sm:col-start-2`}>
                            <span className="text-[13px] text-muted">{t('docs.layout.next')}<span aria-hidden="true"> →</span></span>
                            <span className="text-[17px] font-semibold">{t(nextPage.title)}</span>
                        </Link>
                    ) : null}
                </nav>
            ) : null}
        </ResponsiveSidebarLayout>
    )
}

export default DocsLayout
