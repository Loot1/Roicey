import { useTranslation } from 'react-i18next'
import { SimplePageHero } from '../components/ui'
import { seoMeta } from '../config/seoMeta'

export function PrivacyPage() {
    const { t } = useTranslation()

    return (
        <div className="bg-base-100">
            <SimplePageHero badge={t('privacy.badge')} title={t('privacy.title')} subtitle={t('privacy.subtitle')} />

            <section className="page-column">
                <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                    <h2 className="text-[22px] font-bold">{t('privacy.principlesTitle')}</h2>
                    <p className="mt-3 text-body">{t('privacy.principlesText')}</p>
                </article>
            </section>

            <section className="page-column mt-5">
                <div className="grid gap-5 lg:grid-cols-2">
                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.dataTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.dataText1')}</p>
                        <p className="mt-3 text-body">{t('privacy.dataText2')}</p>
                    </article>

                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.authTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.authText1')}</p>
                        <p className="mt-3 text-body">{t('privacy.authText2')}</p>
                    </article>
                </div>
            </section>

            <section className="page-column mt-5">
                <div className="grid gap-5 lg:grid-cols-2">
                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.purposeTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.purposeText')}</p>
                    </article>

                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.recordingsTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.recordingsText')}</p>
                    </article>
                </div>
            </section>

            <section className="page-column mt-5">
                <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                    <h2 className="text-[22px] font-bold">{t('privacy.transcriptsTitle')}</h2>
                    <p className="mt-3 text-body">{t('privacy.transcriptsText1')}</p>
                    <p className="mt-3 text-body">{t('privacy.transcriptsText2')}</p>
                    <p className="mt-3 text-body">{t('privacy.transcriptsText3')}</p>
                </article>
            </section>

            <section className="page-column mt-5">
                <div className="grid gap-5 lg:grid-cols-2">
                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.accessTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.accessText1')}</p>
                        <p className="mt-3 text-body">{t('privacy.accessText2')}</p>
                    </article>

                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.cookiesTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.cookiesText1')}</p>
                        <p className="mt-3 text-body">{t('privacy.cookiesText2')}</p>
                    </article>
                </div>
            </section>

            <section className="page-column mt-5">
                <div className="grid gap-5 lg:grid-cols-2">
                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.thirdPartyTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.thirdPartyText1')}</p>
                        <p className="mt-3 text-body">{t('privacy.thirdPartyText2')}</p>
                    </article>

                    <article className="rounded-[20px] border border-line bg-surface p-6 sm:p-8">
                        <h2 className="text-[22px] font-bold">{t('privacy.rightsTitle')}</h2>
                        <p className="mt-3 text-body">{t('privacy.rightsText1')}</p>
                        <p className="mt-3 text-body">{t('privacy.rightsText2')}</p>
                    </article>
                </div>
            </section>

            <section className="mx-auto max-w-5xl px-6 pb-14 pt-6 lg:px-10">
                <div className="rounded-3xl border border-cta-line bg-cta p-6 sm:p-8">
                    <h2 className="display text-[28px]">{t('privacy.updateTitle')}</h2>
                    <p className="mt-3 text-body">{t('privacy.updateText')}</p>
                </div>
            </section>
        </div>
    )
}

export default PrivacyPage

export const meta = seoMeta('privacy')
