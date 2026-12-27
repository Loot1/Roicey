import { useTranslation } from 'react-i18next'
import { SimplePageHero } from '../components/ui'
import { seoMeta } from '../config/seoMeta'

export function LegalPage() {
    const { t } = useTranslation()

    return (
        <div className="bg-base-100">
            <SimplePageHero badge={t('legal.badge')} title={t('legal.title')} subtitle={t('legal.subtitle')} />

            <section className="page-column">
                <div className="grid gap-5 lg:grid-cols-2">
                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('legal.editorTitle')}</h2>
                        <p className="mt-3 text-body">{t('legal.editorText')}</p>
                    </article>

                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('legal.hostingTitle')}</h2>
                        <p className="mt-3 text-body">{t('legal.hostingText')}</p>
                    </article>
                </div>
            </section>

            <section className="page-column mt-5">
                <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                    <h2 className="text-[22px] font-bold">{t('legal.ipTitle')}</h2>
                    <p className="mt-3 text-body">{t('legal.ipText1')}</p>
                    <p className="mt-3 text-body">{t('legal.ipText2')}</p>
                </article>
            </section>

            <section className="page-column mt-5">
                <div className="grid gap-5 lg:grid-cols-2">
                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('legal.functionTitle')}</h2>
                        <p className="mt-3 text-body">{t('legal.functionText')}</p>
                    </article>

                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('legal.responsabilityTitle')}</h2>
                        <p className="mt-3 text-body">{t('legal.responsabilityText')}</p>
                    </article>
                </div>
            </section>

            <section className="page-column mt-5">
                <div className="grid gap-5 lg:grid-cols-2">
                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('legal.externalLinksTitle')}</h2>
                        <p className="mt-3 text-body">{t('legal.externalLinksText1')}</p>
                        <p className="mt-3 text-body">{t('legal.externalLinksText2')}</p>
                    </article>

                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('legal.contactTitle')}</h2>
                        <p className="mt-3 text-body">{t('legal.contactText')}</p>
                    </article>
                </div>
            </section>

            <section className="page-column mt-5 pb-24">
                <div className="rounded-3xl border border-cta-line bg-cta p-6 sm:p-8">
                    <h2 className="display text-[28px]">{t('legal.updateTitle')}</h2>
                    <p className="mt-3 text-body">{t('legal.updateText')}</p>
                </div>
            </section>
        </div>
    )
}

export default LegalPage

export const meta = seoMeta('legal')
