import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import { DashboardPage, DashboardStateCard } from '../../components/dashboard'

export function DashboardLogsViewerPage() {
    const { t } = useTranslation()

    return (
        <DashboardPage title={t('dashboard.logs.title')} description={t('dashboard.logs.description')}>
            <DashboardStateCard Icon={ClipboardDocumentListIcon}>{t('dashboard.logs.placeholder')}</DashboardStateCard>
        </DashboardPage>
    )
}

export default DashboardLogsViewerPage
