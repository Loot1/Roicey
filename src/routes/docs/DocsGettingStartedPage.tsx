import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { DocsStep } from '../../components/docs/DocsStep'
import { VOICEY_INVITE_URL } from '../../config'
import { useLocalizedPath } from '../../hooks/useLocale'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { seoMeta } from '../../config/seoMeta'

export function DocsGettingStartedPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    return (
        <div>
            <DocsPageHeader title={t('docs.gettingStarted.title')} intro={t('docs.gettingStarted.intro')} />

            <div className="space-y-4">
                <DocsStep
                    step={1}
                    title={t('docs.gettingStarted.step1Title')}
                    description={t('docs.gettingStarted.step1Desc')}
                    action={<a href={VOICEY_INVITE_URL} target="_blank" rel="noreferrer" className="btn btn-primary w-fit">{t('docs.gettingStarted.inviteButton')}</a>}
                />

                <DocsStep
                    step={2}
                    title={t('docs.gettingStarted.step2Title')}
                    description={t('docs.gettingStarted.step2Desc')}
                >
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                        <li>{t('docs.gettingStarted.step2List0')}</li>
                        <li>{t('docs.gettingStarted.step2List1')}</li>
                        <li>{t('docs.gettingStarted.step2List2')}</li>
                        <li>{t('docs.gettingStarted.step2List3')}</li>
                        <li>{t('docs.gettingStarted.step2List4')}</li>
                    </ul>
                </DocsStep>

                <DocsStep step={3} title={t('docs.gettingStarted.step3Title')}>
                    <p>
                        {t('docs.gettingStarted.step3DescPre')} <DocsCode>/config</DocsCode>{t('docs.gettingStarted.step3DescPost')}
                    </p>
                </DocsStep>

            </div>

            <div className="mt-6 rounded-2xl border border-line bg-sky-tint p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                    <p className="text-[15px] text-body">{t('docs.gettingStarted.footer')}</p>
                    <Link to={localizedPath('/docs/settings')} className="btn btn-ghost border-edge">
                        {t('docs.gettingStarted.footerButton')}
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default DocsGettingStartedPage

export const meta = seoMeta('docs')
