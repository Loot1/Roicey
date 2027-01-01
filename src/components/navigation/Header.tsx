import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Bars3Icon, MoonIcon, SunIcon } from '@heroicons/react/24/outline'
import logoSansFond from '../../assets/images/voicey-logo-96.webp'
import { getDiscordSession, logoutDiscord, onAuthChanged, startDiscordLogin } from '../../api/discordAuth'
import { HEADER_NAVIGATION, VOICEY_INVITE_URL, type HeaderNavigationItem } from '../../config'
import type { DiscordUser } from '../../types'
import { useTheme } from '../../hooks/useTheme'
import { useLocale, useLocalizedPath, storeLocale } from '../../hooks/useLocale'
import { publicPath, type Locale } from '../../config/seoRoutes'

const MENU_CLASS_NAME = 'dropdown-content z-50 mt-3 rounded-box border border-line bg-surface p-2 shadow-xl'

export function Header() {
    const location = useLocation()
    const navigate = useNavigate()
    const { toggleTheme } = useTheme()
    const { i18n, t } = useTranslation()
    const { locale: currentLang, basePath, isPublicRoute } = useLocale()
    const localizedPath = useLocalizedPath()

    const languages = [
        { code: 'fr', label: 'Français', flag: '🇫🇷', display: 'FR' },
        { code: 'en', label: 'English', flag: '🇺🇸', display: 'EN' },
    ] as const

    const headerRef = useRef<HTMLElement | null>(null)
    const langDropdownRef = useRef<HTMLDetailsElement | null>(null)

    const closeMenus = useCallback((except?: Node) => {
        headerRef.current?.querySelectorAll('details[open]').forEach((menu) => {
            if (!except || !menu.contains(except)) {
                menu.removeAttribute('open')
            }
        })
    }, [])

    /**
     * Every menu here is a `<details>`, which browsers expose to assistive tech
     * with a real expanded state and operate with the keyboard for free. What
     * `<details>` does not do on its own is close, and Escape plus a click
     * outside are what a menu is expected to answer to.
     */
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeMenus()
            }
        }

        const handlePointerDown = (event: PointerEvent) => closeMenus(event.target as Node)

        document.addEventListener('keydown', handleKeyDown)
        document.addEventListener('pointerdown', handlePointerDown)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            document.removeEventListener('pointerdown', handlePointerDown)
        }
    }, [closeMenus])

    // A menu left open across a navigation hides the page the visitor just asked for.
    useEffect(() => closeMenus(), [closeMenus, location.key])

    const handleChangeLang = (code: Locale) => {
        storeLocale(code)

        if (isPublicRoute) {
            // Each language has its own URL, so switching is a navigation.
            navigate(`${publicPath(basePath, code)}${location.search}${location.hash}`)
        } else {
            void i18n.changeLanguage(code)
        }

        if (langDropdownRef.current) {
            langDropdownRef.current.removeAttribute('open')
        }
    }

    const currentCode = languages.find((l) => l.code === currentLang)?.display ?? 'EN'
    // The accessible name contains the visible text (RGAA 7.1.3), or voice control cannot find the button.
    const languageMenuLabel = `${currentCode} – ${t('nav.changeLanguageAria')}`
    const [user, setUser] = useState<DiscordUser | null>(null)
    const [loadingUser, setLoadingUser] = useState(true)
    const currentPath = `${location.pathname}${location.search}`

    const isActive = (item: HeaderNavigationItem) => basePath === item.href || (!item.exact && basePath.startsWith(`${item.href}/`))

    useEffect(() => {
        let ignore = false

        const loadSession = async () => {
            try {
                const sessionUser = await getDiscordSession()
                if (!ignore) {
                    setUser(sessionUser)
                }
            } catch {
                if (!ignore) {
                    setUser(null)
                }
            } finally {
                if (!ignore) {
                    setLoadingUser(false)
                }
            }
        }

        void loadSession()

        return () => {
            ignore = true
        }
    }, [])

    useEffect(() => {
        return onAuthChanged(() => {
            void (async () => {
                const sessionUser = await getDiscordSession()
                setUser(sessionUser)
            })()
        })
    }, [])

    const handleLogout = async () => {
        await logoutDiscord()
        setUser(null)
    }

    const handleLoginClick = () => void startDiscordLogin(currentPath).catch(console.error)
    const handleLogoutClick = () => void handleLogout().catch(console.error)

    return (
        <header ref={headerRef} className="border-b border-rule">
            <div className="page-column flex items-center justify-between gap-3 py-4.5 sm:gap-4">
                <div className="flex items-center gap-1">
                    <details className="dropdown xl:hidden">
                        <summary className="btn btn-ghost btn-square" aria-label={t('nav.openMenuAria')}>
                            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                        </summary>
                        <nav aria-label={t('nav.mainMenuAria')} className={`${MENU_CLASS_NAME} w-64`}>
                            <ul className="menu w-full p-0 text-[15px]">
                                {HEADER_NAVIGATION.map((item) => (
                                    <li key={item.label}>
                                        <Link
                                            to={localizedPath(item.href)}
                                            aria-current={isActive(item) ? 'page' : undefined}
                                            className={`min-h-11 content-center ${isActive(item) ? 'bg-pill font-semibold text-coral' : ''}`}
                                        >
                                            {t(item.label)}
                                        </Link>
                                    </li>
                                ))}
                                {!user && !loadingUser ? (
                                    <li className="sm:hidden">
                                        <button type="button" className="min-h-11" onClick={handleLoginClick}>
                                            {t('nav.login')}
                                        </button>
                                    </li>
                                ) : null}
                                {user ? (
                                    <>
                                        <li className="menu-title px-3 py-1 sm:hidden">
                                            <span>{user.global_name ?? user.username}</span>
                                        </li>
                                        <li className="sm:hidden"><Link to="/dashboard" className="min-h-11 content-center">{t('nav.dashboard')}</Link></li>
                                        <li className="sm:hidden">
                                            <button type="button" className="min-h-11" onClick={handleLogoutClick}>{t('nav.logout')}</button>
                                        </li>
                                    </>
                                ) : null}
                                <li className="mt-1 md:hidden">
                                    <a href={VOICEY_INVITE_URL} target="_blank" rel="noreferrer" className="min-h-11 content-center bg-primary font-semibold text-primary-content">
                                        {t('nav.addBot')}
                                    </a>
                                </li>
                            </ul>
                        </nav>
                    </details>
                    <Link to={localizedPath('/')} className="flex items-center gap-2.5 rounded-lg transition-colors hover:text-coral">
                        <img
                            src={logoSansFond}
                            alt=""
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded-[10px] object-cover"
                        />
                        <span className="display text-[22px]">Voicey</span>
                    </Link>
                </div>

                <nav aria-label={t('nav.mainMenuAria')} className="hidden xl:block">
                    <ul className="flex gap-1 text-[15px] font-medium">
                        {HEADER_NAVIGATION.map((item) => (
                            <li key={item.label}>
                                <Link
                                    to={localizedPath(item.href)}
                                    aria-current={isActive(item) ? 'page' : undefined}
                                    className={`flex min-h-11 items-center rounded-lg px-3.5 transition-colors hover:text-coral ${isActive(item) ? 'bg-pill text-coral' : ''}`}
                                >
                                    {t(item.label)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="flex items-center gap-2">
                    <details ref={langDropdownRef} className="dropdown dropdown-end">
                        <summary
                            className="btn btn-ghost border-edge px-3 text-[13px] text-soft"
                            aria-label={languageMenuLabel}
                            title={languageMenuLabel}
                        >
                            {currentCode}
                        </summary>
                        <ul className={`${MENU_CLASS_NAME} menu w-44`}>
                            {languages.map((lang) => (
                                <li key={lang.code}>
                                    <button
                                        type="button"
                                        lang={lang.code}
                                        onClick={() => handleChangeLang(lang.code)}
                                        aria-current={currentLang === lang.code ? true : undefined}
                                        className={`min-h-11 ${currentLang === lang.code ? 'bg-pill font-semibold text-coral' : ''}`}
                                    >
                                        <span aria-hidden="true">{lang.flag}</span>
                                        {lang.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </details>
                    <button
                        type="button"
                        className="btn btn-ghost btn-square text-soft"
                        onClick={toggleTheme}
                        aria-label={t('nav.toggleTheme')}
                        title={t('nav.toggleTheme')}
                    >
                        <SunIcon className="theme-icon-sun h-5 w-5" aria-hidden="true" />
                        <MoonIcon className="theme-icon-moon h-5 w-5" aria-hidden="true" />
                    </button>
                    {/*
                      * The session answer lands after first paint, so the slot it
                      * will fill is reserved from the start: without it the whole
                      * header reflows on every single page load.
                      */}
                    {loadingUser ? (
                        <div className="skeleton hidden h-11 w-28 sm:block" aria-hidden="true"></div>
                    ) : null}
                    {!user && !loadingUser ? (
                        <button
                            type="button"
                            className="btn btn-ghost hidden px-4 text-[15px] text-soft sm:inline-flex"
                            onClick={handleLoginClick}
                        >
                            {t('nav.login')}
                        </button>
                    ) : null}
                    {user ? (
                        <details className="dropdown dropdown-end hidden sm:block">
                            <summary className="btn btn-ghost px-2" aria-label={`${user.global_name ?? user.username} – ${t('nav.userMenuAria')}`}>
                                <img
                                    src={user.avatarUrl}
                                    crossOrigin="anonymous"
                                    alt=""
                                    width={32}
                                    height={32}
                                    className="h-8 w-8 rounded-full border border-line object-cover"
                                />
                                <span className="max-w-28 truncate text-sm font-semibold">
                                    {user.global_name ?? user.username}
                                </span>
                            </summary>
                            <ul className={`${MENU_CLASS_NAME} menu w-52`}>
                                <li className="menu-title px-3 py-1">
                                    <span>{user.global_name ?? user.username}</span>
                                </li>
                                <li><Link to="/dashboard" className="min-h-11 content-center">{t('nav.dashboard')}</Link></li>
                                <li><button type="button" className="min-h-11" onClick={handleLogoutClick}>{t('nav.logout')}</button></li>
                            </ul>
                        </details>
                    ) : null}
                    <a href={VOICEY_INVITE_URL} target="_blank" rel="noreferrer" className="btn btn-primary hidden px-4.5 text-[15px] md:inline-flex">
                        {t('nav.addBot')}
                    </a>
                </div>
            </div>
        </header>
    )
}
