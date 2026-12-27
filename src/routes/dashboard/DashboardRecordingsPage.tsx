import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { useNavigate, useNavigation, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardCard, DashboardPage, DashboardSearchField } from '../../components/dashboard'
import { useDashboardPath } from '../../hooks/useDashboardPath'

const DETAIL_PATH = '/dashboard/recordings/detail'

export function DashboardRecordingsPage() {
    const navigate = useNavigate()
    const navigation = useNavigation()
    const dashboardPath = useDashboardPath()
    const [searchParams] = useSearchParams()
    const { t } = useTranslation()
    const [source, setSource] = useState(() => searchParams.get('source') ?? '')
    const [error, setError] = useState<string | null>(null)
    // Until the detail page's code is in, the wait is shown here; that page then shows a skeleton while the archive downloads.
    const isOpening = navigation.state === 'loading' && navigation.location.pathname === DETAIL_PATH

    const handleSearch = () => {
        const normalizedSource = source.trim()
        if (!normalizedSource) {
            setError(t('dashboard.recordings.invalidSource'))
            return
        }

        setError(null)
        navigate(dashboardPath(DETAIL_PATH, { source: normalizedSource }))
    }

    return (
        <DashboardPage title={t('dashboard.recordings.title')} description={t('dashboard.recordings.description')}>
            <DashboardCard>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                    <DashboardSearchField
                        type="url"
                        label={t('dashboard.recordings.sourceLabel')}
                        placeholder={t('dashboard.recordings.placeholder')}
                        value={source}
                        onValueChange={setSource}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault()
                                handleSearch()
                            }
                        }}
                        clearLabel={t('dashboard.recordings.clearSource')}
                        onClear={() => {
                            setSource('')
                            setError(null)
                        }}
                    />
                    <ButtonOne label={t('dashboard.recordings.openButton')} Icon={ArrowTopRightOnSquareIcon} onClick={handleSearch} loading={isOpening} loadingLabel={t('dashboard.recordingDetail.loading')} />
                </div>
                <p className="text-sm text-muted">{t('dashboard.recordings.hint')}</p>
            </DashboardCard>

            {error ? <DashboardAlert tone="warning">{error}</DashboardAlert> : null}
        </DashboardPage>
    )
}

export default DashboardRecordingsPage
