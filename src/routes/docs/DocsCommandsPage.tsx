import type { ComponentType, SVGProps } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowsRightLeftIcon, HandRaisedIcon, LockClosedIcon, MicrophoneIcon, NoSymbolIcon, PencilSquareIcon, TrashIcon, UsersIcon } from '@heroicons/react/24/outline'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { DocsTable } from '../../components/docs/DocsTable'
import type { DocsTableColumn } from '../../components/docs/DocsTable'
import { seoMeta } from '../../config/seoMeta'

type Permission = 'admin' | 'moderation' | 'member'

type CommandRow = {
    command: string
    description: string
    permission: Permission
}

type ActionButton = {
    title: string
    description: string
    Icon: ComponentType<SVGProps<SVGSVGElement>>
    className?: string
}

const PERMISSIONS: readonly Permission[] = ['admin', 'moderation', 'member']

const PERMISSION_CLASS_NAMES: Record<Permission, { chip: string, dot: string }> = {
    admin: { chip: 'bg-live-tint text-live', dot: 'bg-coral' },
    moderation: { chip: 'bg-sky-tint text-sky', dot: 'bg-sky' },
    member: { chip: 'bg-chip text-soft', dot: 'bg-muted' },
}

export function DocsCommandsPage() {
    const { t } = useTranslation()

    const permissionLabels: Record<Permission, string> = {
        admin: t('docs.commands.permAdmin'),
        moderation: t('docs.commands.permMod'),
        member: t('docs.commands.permMember'),
    }

    const commandColumns: DocsTableColumn<CommandRow>[] = [
        {
            key: 'command',
            header: t('docs.commands.colCommand'),
            headerClassName: 'md:w-[22%]',
            render: (row: CommandRow) => <DocsCode>{row.command}</DocsCode>,
        },
        {
            key: 'description',
            header: t('docs.commands.colDescription'),
            render: (row: CommandRow) => row.description,
        },
        {
            key: 'permission',
            header: t('docs.commands.colPermission'),
            headerClassName: 'md:w-[22%]',
            render: (row: CommandRow) => (
                <span className={`rounded-full px-2.5 py-1 text-[13px] font-semibold ${PERMISSION_CLASS_NAMES[row.permission].chip}`}>
                    {permissionLabels[row.permission]}
                </span>
            ),
        },
    ]

    const commandRows: CommandRow[] = [
        { command: '/config', description: t('docs.commands.configDesc'), permission: 'admin' },
        { command: '/settings', description: t('docs.commands.settingsDesc'), permission: 'admin' },
        { command: '/recordban', description: t('docs.commands.recordbanDesc'), permission: 'moderation' },
        { command: '/voicealert', description: t('docs.commands.voicealertDesc'), permission: 'moderation' },
        { command: '/banhistory', description: t('docs.commands.banhistoryDesc'), permission: 'moderation' },
        { command: '/record', description: t('docs.commands.recordDesc'), permission: 'member' },
        { command: '/ping', description: t('docs.commands.pingDesc'), permission: 'member' },
    ]

    const actionButtons: ActionButton[] = [
        { title: t('docs.commands.btn0Title'), description: t('docs.commands.btn0Desc'), Icon: LockClosedIcon },
        { title: t('docs.commands.btn1Title'), description: t('docs.commands.btn1Desc'), Icon: UsersIcon },
        { title: t('docs.commands.btn2Title'), description: t('docs.commands.btn2Desc'), Icon: HandRaisedIcon },
        { title: t('docs.commands.btn3Title'), description: t('docs.commands.btn3Desc'), Icon: ArrowsRightLeftIcon },
        { title: t('docs.commands.btn4Title'), description: t('docs.commands.btn4Desc'), Icon: NoSymbolIcon, className: 'bg-danger-tint text-danger' },
        { title: t('docs.commands.btn5Title'), description: t('docs.commands.btn5Desc'), Icon: MicrophoneIcon, className: 'bg-primary text-primary-content' },
        { title: t('docs.commands.btn6Title'), description: t('docs.commands.btn6Desc'), Icon: PencilSquareIcon },
        { title: t('docs.commands.btn7Title'), description: t('docs.commands.btn7Desc'), Icon: TrashIcon, className: 'bg-danger-tint text-danger' },
    ]

    return (
        <div>
            <DocsPageHeader title={t('docs.commands.title')} intro={t('docs.commands.intro')}>
                <ul className="flex flex-wrap gap-2.5 pt-1.5 text-[13px] font-semibold">
                    {PERMISSIONS.map((permission) => (
                        <li key={permission} className={`flex items-center gap-2 rounded-full px-3 py-1 ${PERMISSION_CLASS_NAMES[permission].chip}`}>
                            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${PERMISSION_CLASS_NAMES[permission].dot}`}></span>
                            {permissionLabels[permission]} · {commandRows.filter((row) => row.permission === permission).length}
                        </li>
                    ))}
                </ul>
            </DocsPageHeader>

            <DocsTable columns={commandColumns} rows={commandRows} rowKey={(row) => row.command} />

            <section className="mt-14 flex flex-col gap-6">
                <div className="flex flex-col gap-2.5">
                    <h2 className="display text-[34px]">{t('docs.commands.buttonsTitle')}</h2>
                    <p className="max-w-[640px] text-[17px] text-body">{t('docs.commands.buttonsIntro')}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {actionButtons.map(({ title, description, Icon, className = 'bg-key' }) => (
                        <article key={title} className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-5.5">
                            <h3 className={`flex min-h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold ${className}`}>
                                <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                {title}
                            </h3>
                            <p className="text-[15px] text-body">{description}</p>
                        </article>
                    ))}
                </div>
            </section>
        </div>
    )
}

export default DocsCommandsPage

export const meta = seoMeta('docsCommands')
