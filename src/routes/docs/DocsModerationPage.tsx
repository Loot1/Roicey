import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { DocsCard } from '../../components/docs/DocsCard'
import { useLocalizedPath } from '../../hooks/useLocale'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { seoMeta } from '../../config/seoMeta'

export function DocsModerationPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    return (
        <div>
            <DocsPageHeader title={t('docs.moderation.title')} intro={t('docs.moderation.intro')} />

            <div className="grid gap-4 xl:grid-cols-2">
                <DocsCard title={t('docs.moderation.card0Title')}>
                    <p>
                        {t('docs.moderation.card0Text1')}
                    </p>
                    <p>
                        {t('docs.moderation.card0Text2')}
                    </p>
                    <div className="mt-4">
                        <Link to={localizedPath('/auto-voice-channels')} className="btn btn-ghost border-edge">
                            {t('landing.autoVoiceChannels.discover')}
                        </Link>
                    </div>
                </DocsCard>

                <DocsCard title={t('docs.moderation.card1Title')}>
                    <p>
                        {t('docs.moderation.card1Text1')}
                    </p>
                    <p>
                        {t('docs.moderation.card1Text2Pre')} <DocsCode>/recordban</DocsCode> {t('docs.moderation.card1Text2Post')}
                    </p>
                    <div className="mt-4">
                        <Link to={localizedPath('/docs/recording')} className="btn btn-ghost border-edge">
                            {t('docs.moderation.card1Button')}
                        </Link>
                    </div>
                </DocsCard>

                <DocsCard title={t('docs.moderation.card2Title')}>
                    <p>
                        {t('docs.moderation.card2Text')}
                    </p>
                    <div className="mt-4">
                        <Link to={localizedPath('/demo')} className="btn btn-ghost border-edge">
                            {t('docs.moderation.card2Button')}
                        </Link>
                    </div>
                </DocsCard>

                <DocsCard title={t('docs.moderation.card3Title')}>
                    <p>
                        {t('docs.moderation.card3Text1')}
                    </p>
                    <p>
                        {t('docs.moderation.card3Text2Pre')} <DocsCode>/banhistory</DocsCode>{t('docs.moderation.card3Text2Post')}
                    </p>
                </DocsCard>
            </div>
        </div>
    )
}

export default DocsModerationPage

export const meta = seoMeta('docsModeration')
