import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { DocsCollapse } from '../../components/docs/DocsCollapse'
import { useLocalizedPath } from '../../hooks/useLocale'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { seoMeta } from '../../config/seoMeta'

export function DocsFAQPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    return (
        <div>
            <DocsPageHeader title={t('docs.faq.title')} intro={t('docs.faq.intro')} />

            <div className="space-y-3">
                <DocsCollapse name="faq" title={t('docs.faq.q0Title')} defaultOpen>
                    <p>{t('docs.faq.q0Text')}</p>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q1Title')}>
                    <p>{t('docs.faq.q1Text')}</p>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q2Title')}>
                    <p>{t('docs.faq.q2Text')}</p>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q3Title')}>
                    <p>
                        {t('docs.faq.q3TextPre')} <DocsCode>{t('docs.faq.q3Command')}</DocsCode> {t('docs.faq.q3TextPost')}
                    </p>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q4Title')}>
                    <p>{t('docs.faq.q4Text')}</p>
                    <div className="mt-4">
                        <Link to={localizedPath('/guidelines')} className="btn btn-ghost border-edge">
                            {t('docs.faq.q4Button')}
                        </Link>
                    </div>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q5Title')}>
                    <p>
                        {t('docs.faq.q5TextPre')} <DocsCode>{t('docs.faq.q5Command')}</DocsCode> {t('docs.faq.q5TextPost')}
                    </p>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q6Title')}>
                    <p>{t('docs.faq.q6Text')}</p>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q7Title')}>
                    <p>
                        {t('docs.faq.q7TextPre')} <DocsCode>{t('docs.faq.q7Command')}</DocsCode> {t('docs.faq.q7TextPost')}
                    </p>
                </DocsCollapse>

                <DocsCollapse name="faq" title={t('docs.faq.q8Title')}>
                    <p>{t('docs.faq.q8Text')}</p>
                </DocsCollapse>
            </div>
        </div>
    )
}

export default DocsFAQPage

export const meta = seoMeta('docsFaq')
