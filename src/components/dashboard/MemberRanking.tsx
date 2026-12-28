import { useTranslation } from 'react-i18next'
import type { DashboardStatsRank } from '../../types'
import { ParticipantAvatar } from './ParticipantAvatar'

type MemberRankingProps = {
    ranks: DashboardStatsRank[]
    tone: 'sky' | 'coral'
}

/** Members from the highest count to the lowest, each with a bar relative to the first. */
export function MemberRanking({ ranks, tone }: MemberRankingProps) {
    const { i18n } = useTranslation()

    return (
        <ol className="flex flex-col gap-4">
            {ranks.map(({ member, count }, index) => (
                <li key={member.id} className="flex items-center gap-3.5">
                    <ParticipantAvatar name={member.name ?? member.id} avatarUrl={member.avatarUrl} index={index} className="h-9 w-9 text-sm" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-3">
                            <span className={`min-w-0 truncate text-[15px] font-semibold ${member.name ? '' : 'font-mono'}`} title={member.id}>{member.name ?? member.id}</span>
                            <strong className="shrink-0 tabular-nums">{count.toLocaleString(i18n.language)}</strong>
                        </div>
                        <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-chip">
                            <div className={`h-full rounded-full ${tone === 'coral' ? 'bg-coral' : 'bg-sky'}`} style={{ width: `${count / ranks[0].count * 100}%` }} />
                        </div>
                    </div>
                </li>
            ))}
        </ol>
    )
}
