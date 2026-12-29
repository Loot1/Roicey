import { ArchiveSourceForm, DashboardPage } from '../../components/dashboard'
import { useTranslation } from 'react-i18next'

export function DashboardTranscriptsPage() {
    const { t } = useTranslation()

    return (
        <DashboardPage title={t('dashboard.transcripts.title')} description={t('dashboard.transcripts.description')}>
            <ArchiveSourceForm
                detailPath="/dashboard/transcripts/detail"
                placeholder={t('dashboard.transcripts.placeholder')}
                hint={t('dashboard.transcripts.hint')}
                openLabel={t('dashboard.transcripts.openButton')}
                loadingLabel={t('dashboard.transcriptDetail.loading')}
            />
        </DashboardPage>
    )
}

export default DashboardTranscriptsPage
