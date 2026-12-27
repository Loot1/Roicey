import { useTranslation } from 'react-i18next'
import { ActionLink } from '../components/ui'
import { useLocalizedPath } from '../hooks/useLocale'
import { privateSeoMeta } from '../config/seoMeta'

export function NotFoundPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    return (
        <section className="flex flex-1 items-center justify-center px-5 py-16">
            <div className="max-w-2xl rounded-[28px] border border-line bg-surface px-6 py-10 text-center sm:p-12">
                <p className="eyebrow text-sm text-sky">{t('notFound.errorCode')}</p>
                <h1 className="display mt-3 text-[clamp(36px,4.4vw,52px)]">{t('notFound.title')}</h1>
                <p className="mt-4 text-lg text-body">
                    {t('notFound.description')}
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <ActionLink to={localizedPath('/')}>{t('notFound.backHome')}</ActionLink>
                    <ActionLink to="/dashboard" variant="outline">{t('notFound.openDashboard')}</ActionLink>
                </div>
            </div>
        </section>
    )
}

export default NotFoundPage

export const meta = privateSeoMeta('notFound')
