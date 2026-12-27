import { ArrowPathIcon, ChevronDownIcon, PlusIcon, ServerStackIcon } from '@heroicons/react/24/outline'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate, useNavigation, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { DashboardAlert, DashboardStateCard } from '../dashboard'
import { ResponsiveSidebarLayout } from './ResponsiveSidebarLayout'
import { startDiscordLogin } from '../../api/discordAuth'
import { DASHBOARD_SIDEBAR_NAVIGATION, VOICEY_INVITE_URL } from '../../config'
import { SITE_URL } from '../../config/seoRoutes'
import { GUILD_PARAM, dashboardPath } from '../../utils/dashboardGuild'
import type { DashboardLayoutContextValue, DiscordGuild, DiscordUser } from '../../types'

export type DashboardErrorKey =
    | 'dashboard.layout.authCancelled'
    | 'dashboard.layout.authError'
    | 'dashboard.layout.loadError'

/** What the dashboard route's loader hands the layout (src/routes/dashboard/DashboardRoute.tsx). */
export type DashboardLayoutProps =
    | { user: null, guilds: DiscordGuild[], errorKey: DashboardErrorKey }
    | { user: DiscordUser, guilds: DiscordGuild[], errorKey: null }

/** Shown while the session and the server list load, and prerendered as the dashboard's HTML. */
export function DashboardLoadingScreen() {
    const { t } = useTranslation()

    return (
        <div className="flex flex-1 items-center justify-center px-5 py-16">
            <div className="flex items-center gap-4">
                <ArrowPathIcon className="h-6 w-6 shrink-0 animate-spin text-coral" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                    <h1 className="display text-2xl">{t('dashboard.layout.loadingTitle')}</h1>
                    <p className="text-[15px] text-body">{t('dashboard.layout.loadingDesc')}</p>
                </div>
            </div>
        </div>
    )
}

function GuildIcon({ guild }: { guild: DiscordGuild | null }) {
    return guild?.iconUrl ? (
        <img src={guild.iconUrl} alt="" crossOrigin="anonymous" className="h-10 w-10 shrink-0 rounded-[10px] object-cover" />
    ) : (
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-sky-tint text-xs font-extrabold text-sky">
            {guild?.name.slice(0, 2).toUpperCase() ?? '??'}
        </span>
    )
}

export function DashboardLayout({ user, guilds, errorKey }: DashboardLayoutProps) {
    const location = useLocation()
    const navigate = useNavigate()
    const navigation = useNavigation()
    const [searchParams] = useSearchParams()
    const { t } = useTranslation()
    const inviteBotUrl = useMemo(() => {
        const url = new URL(VOICEY_INVITE_URL)
        const origin = typeof window === 'undefined' ? SITE_URL : window.location.origin
        url.searchParams.set('redirect_uri', `${origin}/dashboard`)
        url.searchParams.set('response_type', 'code')
        return url.toString()
    }, [])
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [guildPickerOpen, setGuildPickerOpen] = useState(false)
    const guildPickerRef = useRef<HTMLDivElement | null>(null)

    // The loader has already checked it: it is one of `guilds`, or there is none.
    const selectedGuildId = searchParams.get(GUILD_PARAM)
    const selectedGuild = useMemo(() => guilds.find((guild) => guild.id === selectedGuildId) ?? null, [guilds, selectedGuildId])

    // Until the next page's code is in and its loader returns (its data then
    // loads behind a skeleton, see src/utils/pageData.ts), the current page
    // stays on screen: dim it, so a click visibly did something.
    const isLoadingPage = navigation.state === 'loading' && navigation.location.pathname.startsWith('/dashboard')

    const selectGuild = (guildId: string) => {
        const nextSearch = new URLSearchParams(location.search)
        nextSearch.set(GUILD_PARAM, guildId)
        navigate({ pathname: location.pathname, search: `?${nextSearch.toString()}` })
        setGuildPickerOpen(false)
        setSidebarOpen(false)
    }

    // GitHub Pages serves these pages at `/dashboard/`, links inside the
    // dashboard point to `/dashboard`. NavLink's `end` takes them for two
    // different pages, hence the comparison without the trailing slash.
    const currentPath = location.pathname.replace(/\/+$/, '')
    const isCurrent = (item: (typeof DASHBOARD_SIDEBAR_NAVIGATION)[number]) =>
        currentPath === item.href || (!('end' in item) && currentPath.startsWith(`${item.href}/`))

    useEffect(() => {
        if (!guildPickerOpen) {
            return
        }

        const handlePointerDown = (event: PointerEvent) => {
            if (guildPickerRef.current && !guildPickerRef.current.contains(event.target as Node)) {
                setGuildPickerOpen(false)
            }
        }

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setGuildPickerOpen(false)
            }
        }

        document.addEventListener('pointerdown', handlePointerDown)
        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [guildPickerOpen])

    if (!user) {
        return (
            <div className="flex flex-1 items-center justify-center px-5 py-16">
                <div className="flex w-full max-w-xl flex-col items-start gap-5 rounded-2xl border border-line bg-surface p-6">
                    <h1 className="display text-[32px]">{t('dashboard.layout.mobileTitle')}</h1>
                    <DashboardAlert tone="warning">
                        {errorKey ? t(errorKey) : t('dashboard.layout.noSession')}
                    </DashboardAlert>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                            void startDiscordLogin(`${location.pathname}`)
                        }}
                    >
                        {t('dashboard.layout.reconnectButton')}
                    </button>
                </div>
            </div>
        )
    }

    return (
        <ResponsiveSidebarLayout
            mobileTitle={t('dashboard.layout.mobileTitle')}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onCloseSidebar={() => setSidebarOpen(false)}
            asideClassName="fixed inset-y-0 left-0 z-40 w-72 shrink-0 overflow-y-auto border-r border-line bg-band p-4 lg:static lg:z-auto lg:pt-6"
            sidebar={
                <div className="flex flex-col gap-6">
                    <div>
                        <p className="eyebrow px-3 pb-2 text-xs text-muted">{t('dashboard.layout.serverSection')}</p>
                        {guilds.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-edge px-4 py-3.5 text-sm text-muted">
                                {t('dashboard.layout.noServer')}
                            </p>
                        ) : (
                            <div ref={guildPickerRef} className="flex flex-col gap-2">
                                <button
                                    type="button"
                                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left transition-colors hover:border-edge"
                                    onClick={() => setGuildPickerOpen((previous) => !previous)}
                                    aria-expanded={guildPickerOpen}
                                >
                                    <GuildIcon guild={selectedGuild} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[15px] font-bold">{selectedGuild?.name ?? t('dashboard.layout.noGuild')}</span>
                                        {selectedGuild ? (
                                            <span className="block text-xs text-muted">
                                                {selectedGuild.owner ? t('dashboard.layout.roleOwner') : t('dashboard.layout.roleMember')}
                                            </span>
                                        ) : null}
                                    </span>
                                    <ChevronDownIcon className={`h-4 w-4 shrink-0 text-muted transition-transform ${guildPickerOpen ? 'rotate-180' : ''}`} strokeWidth={2} aria-hidden="true" />
                                </button>

                                {guildPickerOpen ? (
                                    <div className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-2 shadow-xl">
                                        <a href={inviteBotUrl} className="flex w-full items-center gap-3 rounded-[10px] p-2 transition-colors hover:bg-chip">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-coral-tint text-coral">
                                                <PlusIcon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-semibold">{t('dashboard.layout.addVoicey')}</span>
                                                <span className="block text-xs text-muted">{t('dashboard.layout.addVoiceyDesc')}</span>
                                            </span>
                                        </a>
                                        {guilds.map((guild) => {
                                            const isSelected = guild.id === selectedGuildId

                                            return (
                                                <button
                                                    key={guild.id}
                                                    type="button"
                                                    onClick={() => selectGuild(guild.id)}
                                                    aria-current={isSelected ? true : undefined}
                                                    className={`flex w-full items-center gap-3 rounded-[10px] p-2 text-left transition-colors ${isSelected ? 'bg-coral-tint text-live' : 'hover:bg-chip'}`}
                                                >
                                                    <GuildIcon guild={guild} />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate text-sm font-semibold">{guild.name}</span>
                                                        <span className="block text-xs text-muted">{guild.owner ? t('dashboard.layout.roleOwner') : t('dashboard.layout.roleMember')}</span>
                                                    </span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>

                    <nav aria-label={t('dashboard.layout.mobileTitle')} className="flex flex-col gap-0.5">
                        <p className="eyebrow px-3 pb-2 text-xs text-muted">{t('dashboard.layout.navSection')}</p>
                        {DASHBOARD_SIDEBAR_NAVIGATION
                            .filter((item) => item.id !== 'settings' || selectedGuild?.canAccessSettings)
                            .map((item) => {
                                const IconComponent = item.icon

                                return (
                                    <Link
                                        key={item.id}
                                        to={dashboardPath(item.href, selectedGuildId)}
                                        aria-current={isCurrent(item) ? 'page' : undefined}
                                        className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 py-1.5 text-[15px] leading-snug transition-colors ${
                                            isCurrent(item)
                                                ? 'bg-coral-tint font-semibold text-live'
                                                : 'text-soft hover:text-coral'
                                        }`}
                                        onClick={() => setSidebarOpen(false)}
                                    >
                                        <IconComponent className="h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
                                        {t(item.title)}
                                    </Link>
                                )
                            })}
                    </nav>
                </div>
            }
        >
            <div aria-busy={isLoadingPage} className={`transition-opacity ${isLoadingPage ? 'pointer-events-none opacity-60' : ''}`}>
                {!selectedGuild ? (
                    <section className="px-4 py-6 sm:px-6 lg:px-8">
                        <DashboardStateCard Icon={ServerStackIcon}>{t('dashboard.layout.selectServer')}</DashboardStateCard>
                    </section>
                ) : (
                    <Outlet context={{ selectedGuild, selectedGuildId: selectedGuild.id, user } satisfies DashboardLayoutContextValue} />
                )}
            </div>
        </ResponsiveSidebarLayout>
    )
}

export default DashboardLayout
