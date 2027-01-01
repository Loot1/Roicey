import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { DashboardLogsFilters } from '../../types'
import { LOGS_CATEGORIES, LOGS_PERIODS } from '../../utils/logsFilters'
import { ButtonOne } from '../ButtonOne'
import { DashboardCard } from './DashboardCard'
import { DashboardField } from './DashboardField'
import { DashboardSearchField } from './DashboardSearchField'

type LogsFiltersCardProps = {
    filters: DashboardLogsFilters
    onChange: (changes: Partial<DashboardLogsFilters>) => void
}

/** Search, event type and period of the logs. */
export function LogsFiltersCard({ filters, onChange }: LogsFiltersCardProps) {
    const { t } = useTranslation()
    const categoryId = useId()
    const periodId = useId()

    return (
        <DashboardCard>
            <div className="flex flex-wrap items-end gap-4">
                {/* Keyed by the applied search, which the Back button can change. */}
                <LogsSearchForm key={filters.search} search={filters.search} onSearch={(search) => onChange({ search })} />
                <div className="w-full sm:w-44">
                    <DashboardField label={t('dashboard.logs.categoryLabel')} controlId={categoryId}>
                        <select id={categoryId} className="select w-full border-edge" value={filters.category} onChange={(event) => onChange({ category: event.target.value as DashboardLogsFilters['category'] })}>
                            {LOGS_CATEGORIES.map(({ id, label }) => <option key={id} value={id}>{t(label)}</option>)}
                        </select>
                    </DashboardField>
                </div>
                <div className="w-full sm:w-44">
                    <DashboardField label={t('dashboard.logs.periodLabel')} controlId={periodId}>
                        <select id={periodId} className="select w-full border-edge" value={filters.days} onChange={(event) => onChange({ days: event.target.value })}>
                            {LOGS_PERIODS.map(({ days, label }) => <option key={days} value={days}>{t(label)}</option>)}
                        </select>
                    </DashboardField>
                </div>
            </div>
        </DashboardCard>
    )
}

/** Searches on submit, not on each key: the API asks Discord for the members' names. */
function LogsSearchForm({ search, onSearch }: { search: string, onSearch: (search: string) => void }) {
    const { t } = useTranslation()
    const [value, setValue] = useState(search)

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        onSearch(value.trim())
    }

    return (
        <form role="search" onSubmit={handleSubmit} className="flex min-w-0 flex-[1_1_280px] items-end gap-2">
            <DashboardSearchField
                type="text"
                maxLength={100}
                label={t('dashboard.logs.searchLabel')}
                placeholder={t('dashboard.logs.searchPlaceholder')}
                value={value}
                onValueChange={setValue}
                clearLabel={t('dashboard.logs.clearSearch')}
                onClear={() => {
                    setValue('')
                    if (search) onSearch('')
                }}
            />
            <ButtonOne type="submit" label={t('dashboard.logs.searchButton')} variant="outline" />
        </form>
    )
}
