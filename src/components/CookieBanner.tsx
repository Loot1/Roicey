import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ChartBarIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useConsent } from '../hooks/useConsent'
import { useLocalizedPath } from '../hooks/useLocale'
import { IconTile } from './ui'

/**
 * Analytics consent card.
 *
 * Refusing must be as easy as accepting (CNIL), so both buttons share the same
 * style and sit on the first layer. Ignoring the card is not consent: GA stays
 * off until "Accept" is clicked. Never part of the prerendered HTML, since the
 * consent status is `pending` until the page hydrates.
 */
export function CookieBanner() {
    const { isBannerOpen, isReviewing } = useConsent()

    if (!isBannerOpen) {
        return null
    }

    // Keyed so that opening it from the footer always runs the focus handling.
    return <CookieCard key={isReviewing ? 'review' : 'first'} isReviewing={isReviewing} />
}

/** `isReviewing`: opened from the footer over an existing choice, so it can be closed without choosing. */
function CookieCard({ isReviewing }: { isReviewing: boolean }) {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()
    const { analytics, grant, deny, closePreferences } = useConsent()
    const cardRef = useRef<HTMLElement | null>(null)

    // The card sits at the end of the page: whoever asked for it is taken to it,
    // then back to where they were. The first visit never steals the focus.
    useEffect(() => {
        if (!isReviewing) {
            return
        }

        const opener = document.activeElement
        cardRef.current?.focus()

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closePreferences()
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            if (opener instanceof HTMLElement) {
                opener.focus({ preventScroll: true })
            }
        }
    }, [closePreferences, isReviewing])

    return (
        <section
            ref={cardRef}
            tabIndex={-1}
            aria-labelledby="cookie-card-title"
            className="fixed inset-x-4 bottom-4 z-50 flex max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-y-auto rounded-[20px] border border-line bg-surface p-5 shadow-2xl sm:right-auto sm:w-[420px] sm:p-6"
        >
            <div className="flex items-center gap-3">
                <IconTile Icon={ChartBarIcon} size="sm" />
                <h2 id="cookie-card-title" className="display flex-1 text-xl">{t('cookieBanner.title')}</h2>
                {isReviewing && (
                    <button type="button" onClick={closePreferences} className="btn btn-ghost btn-square -my-2 -mr-2 text-soft" aria-label={t('cookieBanner.close')}>
                        <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                )}
            </div>

            <p className="text-[15px] text-body">
                {t('cookieBanner.text')}{' '}
                <Link to={localizedPath('/privacy-policy')} className="font-medium text-coral underline underline-offset-4">
                    {t('cookieBanner.learnMore')}
                </Link>
            </p>

            {isReviewing && (
                <p className="rounded-xl bg-inset px-3.5 py-2.5 text-sm font-medium text-soft">
                    {t(analytics === 'granted' ? 'cookieBanner.statusGranted' : 'cookieBanner.statusDenied')}
                </p>
            )}

            <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={deny} className="btn btn-primary">{t('cookieBanner.deny')}</button>
                <button type="button" onClick={grant} className="btn btn-primary">{t('cookieBanner.grant')}</button>
            </div>
        </section>
    )
}
