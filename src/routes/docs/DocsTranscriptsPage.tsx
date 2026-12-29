import { Link } from 'react-router'
import { Trans, useTranslation } from 'react-i18next'
import { DocsCard } from '../../components/docs/DocsCard'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { useLocalizedPath } from '../../hooks/useLocale'
import { seoMeta } from '../../config/seoMeta'

const LIST_CLASS_NAME = 'list-disc space-y-1 pl-5'

export function DocsTranscriptsPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()
    const command = <DocsCode>{null}</DocsCode>

    return (
        <div>
            <DocsPageHeader title={t('docs.transcripts.title')} intro={t('docs.transcripts.intro')} />

            <div className="grid gap-4 xl:grid-cols-2">
                <DocsCard title={t('docs.transcripts.card0Title')}>
                    <p>{t('docs.transcripts.card0Text1')}</p>
                    <p>{t('docs.transcripts.card0Text2')}</p>
                </DocsCard>

                <DocsCard title={t('docs.transcripts.card1Title')} description={t('docs.transcripts.card1Text')}>
                    <ul className={LIST_CLASS_NAME}>
                        <li>{t('docs.transcripts.card1List0')}</li>
                        <li>{t('docs.transcripts.card1List1')}</li>
                        <li>{t('docs.transcripts.card1List2')}</li>
                    </ul>
                </DocsCard>

                <DocsCard title={t('docs.transcripts.card2Title')}>
                    <p>{t('docs.transcripts.card2Text1')}</p>
                    <p>{t('docs.transcripts.card2Text2')}</p>
                </DocsCard>

                <DocsCard title={t('docs.transcripts.card3Title')}>
                    <p>{t('docs.transcripts.card3Text1')}</p>
                    <p>{t('docs.transcripts.card3Text2')}</p>
                </DocsCard>

                <DocsCard title={t('docs.transcripts.card4Title')}>
                    <ul className={LIST_CLASS_NAME}>
                        <li>{t('docs.transcripts.card4List0')}</li>
                        <li>{t('docs.transcripts.card4List1')}</li>
                        <li>{t('docs.transcripts.card4List2')}</li>
                    </ul>
                </DocsCard>

                <DocsCard title={t('docs.transcripts.card5Title')} description={t('docs.transcripts.card5Text')}>
                    <ul className={LIST_CLASS_NAME}>
                        <li><Trans i18nKey="docs.transcripts.card5List0" components={{ command }} /></li>
                        <li><Trans i18nKey="docs.transcripts.card5List1" components={{ command }} /></li>
                        <li><Trans i18nKey="docs.transcripts.card5List2" components={{ command }} /></li>
                    </ul>
                </DocsCard>
            </div>

            <section className="mt-14 flex flex-col gap-6">
                <div className="flex flex-col gap-2.5">
                    <h2 className="display text-[34px]">{t('docs.transcripts.textTitle')}</h2>
                    <p className="max-w-[640px] text-[17px] text-body">{t('docs.transcripts.textIntro')}</p>
                </div>
                <pre className="whitespace-pre-wrap rounded-2xl border border-line bg-inset p-5.5 font-mono text-[13px] leading-relaxed text-soft wrap-anywhere">
                    {t('docs.transcripts.textSample')}
                </pre>
            </section>

            <div className="mt-4 rounded-2xl border border-cta-line bg-cta p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                    <p className="text-[15px] text-body">{t('docs.transcripts.footer')}</p>
                    <Link to={localizedPath('/demo/transcripts')} className="btn btn-ghost border-edge">
                        {t('docs.transcripts.footerButton')}
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default DocsTranscriptsPage

export const meta = seoMeta('docsTranscripts')
