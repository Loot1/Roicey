import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { STATS_PERIODS, type StatsPeriod } from '../../utils/statsPeriods'
import { DashboardCard } from './DashboardCard'
import { DashboardField } from './DashboardField'

type StatsPeriodCardProps = {
    period: StatsPeriod
    onChange: (period: StatsPeriod) => void
}

/** The period the statistics cover. */
export function StatsPeriodCard({ period, onChange }: StatsPeriodCardProps) {
    const { t } = useTranslation()
    const periodId = useId()

    return (
        <DashboardCard>
            <div className="w-full sm:w-56">
                <DashboardField label={t('dashboard.stats.periodLabel')} controlId={periodId}>
                    <select id={periodId} className="select w-full border-edge" value={period} onChange={(event) => onChange(event.target.value as StatsPeriod)}>
                        {STATS_PERIODS.map(({ id, label }) => <option key={id} value={id}>{t(label)}</option>)}
                    </select>
                </DashboardField>
            </div>
        </DashboardCard>
    )
}
