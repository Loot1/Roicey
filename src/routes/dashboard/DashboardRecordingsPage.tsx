import { useTranslation } from 'react-i18next'
import { ArchiveSourceForm, DashboardPage } from '../../components/dashboard'

export function DashboardRecordingsPage() {
    const { t } = useTranslation()

    return (
        <DashboardPage title={t('dashboard.recordings.title')} description={t('dashboard.recordings.description')}>
            <ArchiveSourceForm
                detailPath="/dashboard/recordings/detail"
                placeholder={t('dashboard.recordings.placeholder')}
                hint={t('dashboard.recordings.hint')}
                openLabel={t('dashboard.recordings.openButton')}
                loadingLabel={t('dashboard.recordingDetail.loading')}
            />
        </DashboardPage>
    )
}

export default DashboardRecordingsPage
