import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { DocsCard } from '../../components/docs/DocsCard'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { DocsTable, type DocsTableColumn } from '../../components/docs/DocsTable'
import { useLocalizedPath } from '../../hooks/useLocale'
import { seoMeta } from '../../config/seoMeta'

type DeletionReasonRow = {
    label: string
    meaning: string
}

const LIST_CLASS_NAME = 'list-disc space-y-1 pl-5'

export function DocsDashboardPage() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    const reasonColumns: DocsTableColumn<DeletionReasonRow>[] = [
        { key: 'label', header: t('docs.dashboard.colReason'), render: (row) => row.label },
        { key: 'meaning', header: t('docs.dashboard.colMeaning'), render: (row) => row.meaning },
    ]

    // The labels are the dashboard's own, so that both always match.
    const reasonRows: DeletionReasonRow[] = [
        { label: t('dashboard.logs.deletionEmpty'), meaning: t('docs.dashboard.reasonEmpty') },
        { label: t('dashboard.logs.deletionButton'), meaning: t('docs.dashboard.reasonButton') },
        { label: t('dashboard.logs.deletionManual'), meaning: t('docs.dashboard.reasonManual') },
        { label: t('dashboard.logs.deletionOffline'), meaning: t('docs.dashboard.reasonOffline') },
    ]

    return (
        <div>
            <DocsPageHeader title={t('docs.dashboard.title')} intro={t('docs.dashboard.intro')} />

            <div className="grid gap-4 xl:grid-cols-2">
                <DocsCard title={t('docs.dashboard.accessTitle')}>
                    <p>{t('docs.dashboard.accessText1')}</p>
                    <p>{t('docs.dashboard.accessText2')}</p>
                </DocsCard>

                <DocsCard title={t('docs.dashboard.pagesTitle')}>
                    <ul className={LIST_CLASS_NAME}>
                        <li>{t('docs.dashboard.pagesList0')}</li>
                        <li>{t('docs.dashboard.pagesList1')}</li>
                        <li>{t('docs.dashboard.pagesList2')}</li>
                        <li>{t('docs.dashboard.pagesList3')}</li>
                    </ul>
                </DocsCard>
            </div>

            <section className="mt-14 flex flex-col gap-6">
                <div className="flex flex-col gap-2.5">
                    <h2 className="display text-[34px]">{t('docs.dashboard.statsTitle')}</h2>
                    <p className="max-w-[640px] text-[17px] text-body">{t('docs.dashboard.statsIntro')}</p>
                </div>
                <div className="grid gap-4 xl:grid-cols-2">
                    <DocsCard title={t('docs.dashboard.figuresTitle')}>
                        <ul className={LIST_CLASS_NAME}>
                            <li>{t('docs.dashboard.figuresList0')}</li>
                            <li>{t('docs.dashboard.figuresList1')}</li>
                            <li>{t('docs.dashboard.figuresList2')}</li>
                        </ul>
                    </DocsCard>
                    <DocsCard title={t('docs.dashboard.chartsTitle')}>
                        <ul className={LIST_CLASS_NAME}>
                            <li>{t('docs.dashboard.chartsList0')}</li>
                            <li>{t('docs.dashboard.chartsList1')}</li>
                        </ul>
                    </DocsCard>
                    <DocsCard title={t('docs.dashboard.rankingsTitle')} description={t('docs.dashboard.rankingsText')} />
                    <DocsCard title={t('docs.dashboard.statsLimitsTitle')} description={t('docs.dashboard.statsLimitsText')} />
                </div>
                <Link to={localizedPath('/demo/stats')} className="btn btn-ghost self-start border-edge">
                    {t('docs.dashboard.statsDemoButton')}
                </Link>
            </section>

            <section className="mt-14 flex flex-col gap-6">
                <div className="flex flex-col gap-2.5">
                    <h2 className="display text-[34px]">{t('docs.dashboard.logsTitle')}</h2>
                    <p className="max-w-[640px] text-[17px] text-body">{t('docs.dashboard.logsIntro')}</p>
                </div>
                <div className="grid gap-4 xl:grid-cols-2">
                    <DocsCard title={t('docs.dashboard.eventsTitle')}>
                        <ul className={LIST_CLASS_NAME}>
                            <li>{t('docs.dashboard.eventsList0')}</li>
                            <li>{t('docs.dashboard.eventsList1')}</li>
                            <li>{t('docs.dashboard.eventsList2')}</li>
                        </ul>
                    </DocsCard>
                    <DocsCard title={t('docs.dashboard.searchTitle')}>
                        <p>{t('docs.dashboard.searchText1')}</p>
                        <p>{t('docs.dashboard.searchText2')}</p>
                    </DocsCard>
                </div>
                <DocsTable columns={reasonColumns} rows={reasonRows} rowKey={(row) => row.label} />
                <p className="max-w-[70ch] text-[15px] text-body">{t('docs.dashboard.logsLimitsText')}</p>
                <Link to={localizedPath('/demo/logs')} className="btn btn-ghost self-start border-edge">
                    {t('docs.dashboard.logsDemoButton')}
                </Link>
            </section>
        </div>
    )
}

export default DocsDashboardPage

export const meta = seoMeta('docsDashboard')
