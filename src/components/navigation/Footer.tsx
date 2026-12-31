import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ROICEY_GITHUB_URL, VOICEY_HELP_DISCORD_URL } from '../../config'
import { DiscordIcon, GitHubIcon } from '../icons'
import { useLocalizedPath } from '../../hooks/useLocale'
import { useConsent } from '../../hooks/useConsent'

const LINK_CLASS_NAME = 'inline-flex min-h-11 min-w-11 cursor-pointer items-center text-soft transition-colors hover:text-coral'
const ICON_LINK_CLASS_NAME = 'btn btn-ghost btn-square border-line text-soft hover:text-coral'

export function Footer() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()
    const { isConfigured, openPreferences } = useConsent()

    return (
        <footer className="border-t border-rule">
            <div className="page-column flex flex-wrap items-center justify-between gap-5 py-8">
                <div>
                    <p className="display text-xl">Voicey</p>
                    <p className="text-sm text-muted">{t('footer.tagline')}</p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
                    <nav aria-label={t('nav.footerAria')} className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                        <Link to={localizedPath('/auto-voice-channels')} className={LINK_CLASS_NAME}>
                            {t('landing.autoVoiceChannels.name')}
                        </Link>
                        <Link to={localizedPath('/legal')} className={LINK_CLASS_NAME}>
                            {t('footer.legal')}
                        </Link>
                        <Link to={localizedPath('/privacy-policy')} className={LINK_CLASS_NAME}>
                            {t('footer.privacy')}
                        </Link>
                        {isConfigured && (
                            <button type="button" onClick={openPreferences} className={LINK_CLASS_NAME}>
                                {t('footer.cookies')}
                            </button>
                        )}
                        <span className="flex gap-2">
                            <a href={VOICEY_HELP_DISCORD_URL} target="_blank" rel="noreferrer" className={ICON_LINK_CLASS_NAME} title={t('footer.discord')} aria-label={t('footer.discord')}>
                                <DiscordIcon className="h-5 w-5" />
                            </a>
                            <a href={ROICEY_GITHUB_URL} target="_blank" rel="noreferrer" className={ICON_LINK_CLASS_NAME} title={t('footer.github')} aria-label={t('footer.github')}>
                                <GitHubIcon className="h-5 w-5" />
                            </a>
                        </span>
                    </nav>
                    <span className="text-muted">© {__BUILD_YEAR__}</span>
                </div>
            </div>
        </footer>
    )
}
