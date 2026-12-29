import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useNavigation, useSearchParams } from 'react-router'
import { useDashboardPath } from '../../hooks/useDashboardPath'
import { ButtonOne } from '../ButtonOne'
import { DashboardAlert } from './DashboardAlert'
import { DashboardCard } from './DashboardCard'
import { DashboardSearchField } from './DashboardSearchField'

type ArchiveSourceFormProps = {
    /** Page that opens the archive, given as `?source=` */
    detailPath: string
    placeholder: string
    hint: string
    openLabel: string
    loadingLabel: string
}

/** Asks for the Discord message that holds an archive, then opens it. */
export function ArchiveSourceForm({ detailPath, placeholder, hint, openLabel, loadingLabel }: ArchiveSourceFormProps) {
    const navigate = useNavigate()
    const navigation = useNavigation()
    const dashboardPath = useDashboardPath()
    const [searchParams] = useSearchParams()
    const { t } = useTranslation()
    const [source, setSource] = useState(() => searchParams.get('source') ?? '')
    const [error, setError] = useState<string | null>(null)
    // Until the detail page's code is in, the wait is shown here; that page then shows a skeleton while the archive downloads.
    const isOpening = navigation.state === 'loading' && navigation.location.pathname === detailPath

    const handleSearch = () => {
        const normalizedSource = source.trim()
        if (!normalizedSource) {
            setError(t('dashboard.recordings.invalidSource'))
            return
        }

        setError(null)
        navigate(dashboardPath(detailPath, { source: normalizedSource }))
    }

    return (
        <>
            <DashboardCard>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                    <DashboardSearchField
                        type="url"
                        label={t('dashboard.recordings.sourceLabel')}
                        placeholder={placeholder}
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
                    <ButtonOne label={openLabel} Icon={ArrowTopRightOnSquareIcon} onClick={handleSearch} loading={isOpening} loadingLabel={loadingLabel} />
                </div>
                <p className="text-sm text-muted">{hint}</p>
            </DashboardCard>

            {error ? <DashboardAlert tone="warning">{error}</DashboardAlert> : null}
        </>
    )
}
