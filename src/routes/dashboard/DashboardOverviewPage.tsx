import { Cog6ToothIcon, KeyIcon, ShieldCheckIcon, SparklesIcon } from '@heroicons/react/24/outline'
import { useOutletContext } from 'react-router'
import { useTranslation } from 'react-i18next'
import { DashboardPage } from '../../components/dashboard'
import { IconTile } from '../../components/ui'
import type { DashboardLayoutContextValue } from '../../types'

function checkPermissions(permissions: string): { hasPerm: boolean; reason: string } {
    try {
        const permBigInt = BigInt(permissions)

        const administrator = 8n

        const requiredBotPermissions = [
            16n,                // ManageChannels
            1024n,              // ViewChannel
            2048n,              // SendMessages
            16384n,             // EmbedLinks
            32768n,             // AttachFiles
            65536n,             // ReadMessageHistory
            1048576n,           // Connect
            16777216n,          // MoveMembers
            268435456n,         // ManageRoles
            2147483648n,        // UseApplicationCommands
            70368744177664n,    // SendVoiceMessages
        ]

        const hasAdmin = (permBigInt & administrator) === administrator
        const hasRequired = requiredBotPermissions.every(perm => (permBigInt & perm) === perm)

        if (hasAdmin || hasRequired) {
            return { hasPerm: true, reason: 'ok' }
        }

        return { hasPerm: false, reason: 'missing' }
    } catch {
        return { hasPerm: false, reason: 'error' }
    }
}

export function DashboardOverviewPage() {
    const { selectedGuild } = useOutletContext<DashboardLayoutContextValue>()
    const { t } = useTranslation()
    const guild = selectedGuild!

    const { hasPerm } = checkPermissions(guild.botPermissions ?? '0')
    const stats = [
        {
            id: 'status',
            needsAttention: false,
            Icon: ShieldCheckIcon,
            label: t('dashboard.overview.statStatusLabel'),
            value: guild.owner ? t('dashboard.overview.statStatusOwner') : t('dashboard.overview.statStatusManager'),
            description: t('dashboard.overview.statStatusDesc'),
        },
        {
            id: 'bot',
            needsAttention: !guild.botInGuild,
            Icon: SparklesIcon,
            label: t('dashboard.overview.statBotLabel'),
            value: guild.botInGuild ? t('dashboard.overview.statBotPresent') : t('dashboard.overview.statBotAbsent'),
            description: guild.botInGuild ? t('dashboard.overview.statBotPresentDesc') : t('dashboard.overview.statBotAbsentDesc'),
        },
        {
            id: 'permissions',
            needsAttention: !hasPerm,
            Icon: KeyIcon,
            label: t('dashboard.overview.statPermLabel'),
            value: hasPerm ? t('dashboard.overview.statPermOk') : t('dashboard.overview.statPermFail'),
            description: hasPerm ? t('dashboard.overview.statPermOkDesc') : t('dashboard.overview.statPermFailDesc'),
        },
        {
            id: 'access',
            needsAttention: false,
            Icon: Cog6ToothIcon,
            label: t('dashboard.overview.statAccessLabel'),
            value: t('dashboard.overview.statAccessValue'),
            description: t('dashboard.overview.statAccessDesc'),
        },
    ]

    return (
        <DashboardPage
            title={t('dashboard.overview.title')}
            description={guild.owner ? t('dashboard.overview.descOwner') : t('dashboard.overview.descManager')}
        >
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.id} className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
                        <IconTile Icon={stat.Icon} tone={stat.needsAttention ? 'coral' : 'sky'} />
                        <div className="flex min-w-0 flex-col gap-1">
                            <p className="eyebrow text-xs text-muted">{stat.label}</p>
                            <p className="text-[22px] font-bold leading-snug">{stat.value}</p>
                            <p className="text-sm text-body">{stat.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </DashboardPage>
    )
}

export default DashboardOverviewPage
