import { Link } from 'react-router'
import { Trans, useTranslation } from 'react-i18next'
import { DocsCard } from '../../components/docs/DocsCard'
import { useLocalizedPath } from '../../hooks/useLocale'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { seoMeta } from '../../config/seoMeta'

export function DocsRecordingPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    return (
        <div>
            <DocsPageHeader title={t('docs.recording.title')} intro={t('docs.recording.intro')} />

            <div className="grid gap-4 md:grid-cols-1 xl:grid-cols-2">
                <DocsCard
                    title={t('docs.recording.card0Title')}
                    description={
                        <>{t('docs.recording.triggerDescPre')} <DocsCode>/record</DocsCode>.</>
                    }
                />
                <DocsCard title={t('docs.recording.card1Title')}>
                    <p>{t('docs.recording.card1Desc')}</p>
                    <p><Trans i18nKey="docs.recording.card1Audio" components={{ command: <DocsCode>{null}</DocsCode> }} /></p>
                </DocsCard>
                <DocsCard title={t('docs.recording.card2Title')} description={t('docs.recording.card2Desc')} />
                <DocsCard title={t('docs.recording.card3Title')} description={t('docs.recording.card3Desc')} />
            </div>

            <div className="mt-4 rounded-2xl border border-cta-line bg-cta p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                    <p className="text-[15px] text-body">{t('docs.recording.footer')}</p>
                    <Link to={localizedPath('/guidelines')} className="btn btn-ghost border-edge">
                        {t('docs.recording.footerButton')}
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default DocsRecordingPage

export const meta = seoMeta('docsRecording')
