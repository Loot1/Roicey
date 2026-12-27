import { useTranslation } from 'react-i18next'
import type { FeaturedServer } from '../types'

const SKELETON_ITEMS = [0, 1, 2]
const CARD_CLASS_NAME = 'flex items-center gap-4 rounded-[18px] border p-6'
const ICON_CLASS_NAME = 'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl font-extrabold'

function ServerCardSkeleton() {
    return (
        <li className={`${CARD_CLASS_NAME} border-line bg-surface`}>
            <div className="skeleton h-14 w-14 shrink-0 rounded-2xl"></div>
            <div className="flex flex-col gap-2">
                <div className="skeleton h-5 w-36"></div>
                <div className="skeleton h-4 w-24"></div>
            </div>
        </li>
    )
}

function FeaturedServerCard({ server, locale }: { server: FeaturedServer, locale: string }) {
    const { t } = useTranslation()
    const words = server.name.split(/[\s-]+/).filter(Boolean)
    const initials = (words.length > 1 ? `${words[0][0]}${words[1][0]}` : server.name.slice(0, 2)).toUpperCase()

    return (
        <li className={`${CARD_CLASS_NAME} border-line bg-surface`}>
            <div className={`${ICON_CLASS_NAME} bg-chip text-lg text-sky`} aria-hidden="true">
                {server.iconUrl ? (
                    <img src={server.iconUrl} alt="" loading="lazy" crossOrigin="anonymous" className="h-full w-full object-cover" />
                ) : (
                    initials
                )}
            </div>
            <div className="min-w-0">
                <h3 className="truncate text-lg font-bold">{server.name}</h3>
                <p className="text-[15px] text-muted">{t('featuredServers.memberCount', { count: server.memberCount.toLocaleString(locale) })}</p>
            </div>
        </li>
    )
}

interface FeaturedServersProps {
    servers: FeaturedServer[]
    nonFeaturedActiveServers?: number
    loading?: boolean
    error?: string | null
}

export function FeaturedServers({ servers, nonFeaturedActiveServers = 0, loading = false, error = null }: FeaturedServersProps) {
    const { t, i18n } = useTranslation()
    const locale = i18n.language.startsWith('fr') ? 'fr-FR' : 'en-US'

    return (
        <section className="page-column flex flex-col gap-8 py-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="display text-[clamp(28px,3vw,40px)]">{t('featuredServers.title')}</h2>
                <p className="text-muted">{t('featuredServers.subtitle')}</p>
            </div>

            {error ? (
                <p role="status" className="rounded-[18px] border border-dashed border-edge p-6 text-body">{error}</p>
            ) : (
                <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-label={t('featuredServers.listAria')} aria-busy={loading}>
                    {loading
                        ? SKELETON_ITEMS.map((item) => <ServerCardSkeleton key={item} />)
                        : servers.map((server) => <FeaturedServerCard key={server.id} server={server} locale={locale} />)}

                    {!loading && nonFeaturedActiveServers > 0 ? (
                        <li className={`${CARD_CLASS_NAME} border-dashed border-edge`}>
                            <span className={`${ICON_CLASS_NAME} bg-chip text-[26px] text-sky`} aria-hidden="true">+</span>
                            <div>
                                <h3 className="text-lg font-bold">{t('featuredServers.andMoreTitle', { count: nonFeaturedActiveServers.toLocaleString(locale) })}</h3>
                                <p className="text-[15px] text-muted">{t('featuredServers.andMoreSubtitle')}</p>
                            </div>
                        </li>
                    ) : null}
                </ul>
            )}
        </section>
    )
}
