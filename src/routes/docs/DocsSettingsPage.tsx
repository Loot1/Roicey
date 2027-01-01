import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DocsTable } from '../../components/docs/DocsTable'
import type { DocsTableColumn } from '../../components/docs/DocsTable'
import { DocsCode } from '../../components/docs/DocsCode'
import { DocsPageHeader } from '../../components/docs/DocsPageHeader'
import { seoMeta } from '../../config/seoMeta'

type SettingRow = {
    id: string
    setting: ReactNode
    description: ReactNode
    type: string
}

export function DocsSettingsPage() {
    const { t } = useTranslation()

    const settingColumns: DocsTableColumn<SettingRow>[] = [
        {
            key: 'setting',
            header: t('docs.settings.colSetting'),
            render: (row: SettingRow) => row.setting,
        },
        {
            key: 'description',
            header: t('docs.settings.colDescription'),
            render: (row: SettingRow) => row.description,
        },
        {
            key: 'type',
            header: t('docs.settings.colType'),
            headerClassName: 'hidden md:table-cell',
            cellClassName: 'hidden md:table-cell',
            render: (row: SettingRow) => row.type,
        },
    ]

    const settingRows: SettingRow[] = [
        {
            id: 'voice-channel-creation-room',
            setting: t('docs.settings.s0Name'),
            description: t('docs.settings.s0Desc'),
            type: t('docs.settings.typeVoiceChannel'),
        },
        {
            id: 'voice-channel-category',
            setting: t('docs.settings.s1Name'),
            description: t('docs.settings.s1Desc'),
            type: t('docs.settings.typeCategory'),
        },
        {
            id: 'moderation-channel',
            setting: t('docs.settings.s2Name'),
            description: t('docs.settings.s2Desc'),
            type: t('docs.settings.typeTextChannel'),
        },
        {
            id: 'moderation-roles',
            setting: t('docs.settings.s3Name'),
            description: (
                <>
                    <p>{t('docs.settings.s3Text1')}</p>
                    <p>{t('docs.settings.s3Text2')}</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                        <li>{t('docs.settings.s3List0Pre')} <DocsCode>/recordban</DocsCode> {t('docs.settings.s3List0And')} <DocsCode>/banhistory</DocsCode></li>
                        <li>{t('docs.settings.s3List1')}</li>
                        <li>{t('docs.settings.s3List2')}</li>
                    </ul>
                    <p className="mt-2">{t('docs.settings.s3Text3')}</p>
                    <p className="mt-2">{t('docs.settings.s3Text4')}</p>
                </>
            ),
            type: t('docs.settings.typeRoles'),
        },
        {
            id: 'member-limit',
            setting: t('docs.settings.s4Name'),
            description: t('docs.settings.s4Desc'),
            type: t('docs.settings.typeNumber'),
        },
        {
            id: 'recording-duration',
            setting: t('docs.settings.s5Name'),
            description: t('docs.settings.s5Desc'),
            type: t('docs.settings.typeDuration'),
        },
        {
            id: 'room-name',
            setting: t('docs.settings.s6Name'),
            description: (
                <>
                    {t('docs.settings.s6DescPre')} <DocsCode>{'{username}'}</DocsCode> {t('docs.settings.s6DescPost')}
                </>
            ),
            type: t('docs.settings.typeText'),
        },
        {
            id: 'room-rename',
            setting: t('docs.settings.s7Name'),
            description: t('docs.settings.s7Desc'),
            type: t('docs.settings.typeToggle'),
        },
        {
            id: 'room-delete',
            setting: t('docs.settings.s8Name'),
            description: t('docs.settings.s8Desc'),
            type: t('docs.settings.typeToggle'),
        },
        {
            id: 'audio-message',
            setting: t('docs.settings.s9Name'),
            description: t('docs.settings.s9Desc'),
            type: t('docs.settings.typeToggle'),
        },
        {
            id: 'transcripts',
            setting: t('docs.settings.s10Name'),
            description: t('docs.settings.s10Desc'),
            type: t('docs.settings.typeToggle'),
        },
        {
            id: 'transcript-text',
            setting: t('docs.settings.s11Name'),
            description: t('docs.settings.s11Desc'),
            type: t('docs.settings.typeToggle'),
        },
    ]

    return (
        <div>
            <DocsPageHeader title={t('docs.settings.title')} intro={t('docs.settings.intro')} />

            <DocsTable columns={settingColumns} rows={settingRows} rowKey={(row) => row.id} />
        </div>
    )
}

export default DocsSettingsPage

export const meta = seoMeta('docsSettings')
