import { Suspense, useEffect, useId, useState, type ComponentProps } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Await, Link, useBlocker, useFetcher, useLoaderData, useNavigation, useOutletContext, type ClientActionFunctionArgs, type ClientLoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ButtonOne } from '../../components/ButtonOne'
import { ConfirmDialog, DashboardAlert, DashboardCard, DashboardField, DashboardPage, DashboardSelectField, DashboardStateCard } from '../../components/dashboard'
import { getGuildDashboardConfig, getGuildDashboardOptions, saveGuildDashboardConfig, type GuildDashboardConfig } from '../../api/discordAuth'
import type { DashboardLayoutContextValue, GuildDashboardConfigInput, GuildDashboardOptions } from '../../types'
import { LockClosedIcon } from '@heroicons/react/24/outline'
import { useLocalizedPath } from '../../hooks/useLocale'
import { guildIdForLoader } from '../../utils/dashboardGuild'
import { pageData, type PageData } from '../../utils/pageData'

interface ConfigFormState {
    categoryId: string
    createChannelId: string
    logChannelId: string
    defaultMaxMembers: string
    defaultRecordingDurationSeconds: string
    defaultVoiceRoomName: string
    renameEnabled: boolean
    deleteEnabled: boolean
    audioMessageEnabled: boolean
    transcriptEnabled: boolean
    transcriptTextEnabled: boolean
    adminRolesIds: string[]
}

const defaultFormValues: ConfigFormState = {
    categoryId: '',
    createChannelId: '',
    logChannelId: '',
    defaultMaxMembers: '7',
    defaultRecordingDurationSeconds: '60',
    defaultVoiceRoomName: '',
    renameEnabled: false,
    deleteEnabled: false,
    audioMessageEnabled: true,
    transcriptEnabled: true,
    transcriptTextEnabled: true,
    adminRolesIds: [],
}

const emptyOptions: GuildDashboardOptions = {
    categories: [],
    voiceChannels: [],
    logChannels: [],
    roles: [],
}

type SettingsData =
    | { config: GuildDashboardConfig, options: GuildDashboardOptions, loadFailed: false }
    | { config: null, options: GuildDashboardOptions, loadFailed: boolean }

export async function clientLoader({ request }: ClientLoaderFunctionArgs): Promise<PageData<SettingsData>> {
    return pageData(request, loadSettings(request))
}

async function loadSettings(request: Request): Promise<SettingsData> {
    const guildId = await guildIdForLoader(request)

    if (!guildId) {
        return { config: null, options: emptyOptions, loadFailed: false }
    }

    try {
        const [config, options] = await Promise.all([
            getGuildDashboardConfig(guildId),
            getGuildDashboardOptions(guildId),
        ])

        return { config, options, loadFailed: false }
    } catch {
        return { config: null, options: emptyOptions, loadFailed: true }
    }
}

type SaveRequest = { guildId: string, config: GuildDashboardConfigInput }

/** Saves the form. React Router then runs `clientLoader` again, which brings the saved values back. */
export async function clientAction({ request }: ClientActionFunctionArgs): Promise<{ saved: boolean }> {
    const { guildId, config } = await request.json() as SaveRequest

    try {
        await saveGuildDashboardConfig(guildId, config)
        return { saved: true }
    } catch {
        return { saved: false }
    }
}

/**
 * A failed save changed nothing on the server: loading the config again would
 * only reset the form and throw away what the visitor typed.
 */
export function shouldRevalidate({ actionResult, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
    if ((actionResult as { saved?: boolean } | undefined)?.saved === false) {
        return false
    }

    return defaultShouldRevalidate
}

function toFormState(config: GuildDashboardConfig | null): ConfigFormState {
    if (!config) {
        return defaultFormValues
    }

    return {
        categoryId: config.categoryId ?? '',
        createChannelId: config.createChannelId ?? '',
        logChannelId: config.logChannelId ?? '',
        defaultMaxMembers: String(config.defaultMaxMembers),
        defaultRecordingDurationSeconds: String(config.defaultRecordingDurationSeconds),
        defaultVoiceRoomName: config.defaultVoiceRoomName ?? '',
        renameEnabled: config.renameEnabled,
        deleteEnabled: config.deleteEnabled,
        audioMessageEnabled: config.audioMessageEnabled,
        transcriptEnabled: config.transcriptEnabled,
        transcriptTextEnabled: config.transcriptTextEnabled,
        adminRolesIds: config.adminRolesIds,
    }
}

type ValidationErrorKey = 'dashboard.settings.invalidMaxMembers' | 'dashboard.settings.invalidDuration'

export function DashboardSettingsPage() {
    const { selectedGuild } = useOutletContext<DashboardLayoutContextValue>()
    const { t } = useTranslation()

    if (selectedGuild && !selectedGuild.canAccessSettings) {
        return (
            <DashboardPage title={t('dashboard.settings.title')} description={t('dashboard.settings.noAccessDesc')}>
                <DashboardStateCard Icon={LockClosedIcon}>{t('dashboard.settings.noAccessText')}</DashboardStateCard>
            </DashboardPage>
        )
    }

    // One form per server: switching servers starts from that server's values,
    // with no message or pending save carried over from the previous one, and
    // shows the skeleton while they load.
    return <SettingsView key={selectedGuild?.id} guildId={selectedGuild?.id ?? null} />
}

function SettingsView({ guildId }: { guildId: string | null }) {
    const { data } = useLoaderData<typeof clientLoader>()

    return (
        <Suspense fallback={<SettingsSkeleton />}>
            <Await resolve={data}>
                {(settings) => <SettingsForm guildId={guildId} settings={settings} />}
            </Await>
        </Suspense>
    )
}

function SettingsDocsAlert() {
    const { t } = useTranslation()
    const localizedPath = useLocalizedPath()

    return (
        <DashboardAlert
            action={
                <Link to={localizedPath('/docs/settings')} className="btn btn-ghost border-edge">
                    {t('dashboard.settings.docsButton')}
                </Link>
            }
        >
            {t('dashboard.settings.docsText')}
        </DashboardAlert>
    )
}

/** The page's layout while the server's config and channels load. */
function SettingsSkeleton() {
    const { t } = useTranslation()

    return (
        <DashboardPage
            busy
            title={t('dashboard.settings.title')}
            description={t('dashboard.settings.description')}
            actions={<ButtonOne label={t('dashboard.settings.saveButton')} loadingLabel={t('dashboard.settings.loadingLabel')} loading />}
        >
            <SettingsDocsAlert />

            <div className="flex flex-col gap-4" aria-hidden="true">
                <div className="skeleton h-96 w-full rounded-2xl" />
                <div className="skeleton h-64 w-full rounded-2xl" />
            </div>
        </DashboardPage>
    )
}

type SettingsCheckboxProps = ComponentProps<'input'> & {
    label: string
    /** The setting has no effect because of another one: greyed out, its value is kept. */
    unavailable?: boolean
}

function SettingsCheckbox({ label, unavailable = false, disabled, ...inputProps }: SettingsCheckboxProps) {
    const inputId = useId()

    return (
        <label htmlFor={inputId} className={`flex min-h-11 w-fit items-center gap-3 text-[15px] ${unavailable ? 'cursor-not-allowed text-muted opacity-60' : 'cursor-pointer'}`}>
            <input
                type="checkbox"
                className="checkbox checkbox-primary checkbox-sm border-edge"
                {...inputProps}
                id={inputId}
                disabled={disabled || unavailable}
            />
            <span className="min-w-0">{label}</span>
        </label>
    )
}

function SettingsForm({ guildId, settings: { config, options, loadFailed } }: { guildId: string | null, settings: SettingsData }) {
    // React Compiler off for this component: memoized, react-hook-form's
    // `handleSubmit` hands the save the values the form was loaded with, not
    // what the visitor typed. (Calling `form.watch()` used to opt out silently.)
    'use no memo'
    const { t } = useTranslation()
    const navigation = useNavigation()
    const fetcher = useFetcher<typeof clientAction>()
    const form = useForm<ConfigFormState>({
        defaultValues: toFormState(config),
        mode: 'onChange',
    })
    const [validationErrorKey, setValidationErrorKey] = useState<ValidationErrorKey | null>(null)

    // After a save, the loader runs again: the saved values become the form's
    // new reference, which also clears its dirty state. Depends on `reset`, not
    // `form`: the object useForm returns is new on every render, and resetting
    // on each one would wipe what the visitor types.
    const { reset } = form
    useEffect(() => {
        reset(toFormState(config))
    }, [config, reset])

    const toggleRole = (roleId: string) => {
        const currentRoles = form.getValues('adminRolesIds')
        const hasRole = currentRoles.includes(roleId)
        const updatedRoles = hasRole
            ? currentRoles.filter((id) => id !== roleId)
            : [...currentRoles, roleId]

        form.setValue('adminRolesIds', updatedRoles, { shouldValidate: true, shouldDirty: true })
    }

    const handleSaveConfig = (data: ConfigFormState) => {
        if (!guildId) {
            return
        }

        const maxMembers = Number(data.defaultMaxMembers)
        if (!Number.isInteger(maxMembers) || maxMembers < 1 || maxMembers > 99) {
            setValidationErrorKey('dashboard.settings.invalidMaxMembers')
            return
        }

        const recordingDurationSeconds = Number(data.defaultRecordingDurationSeconds)
        if (!Number.isInteger(recordingDurationSeconds) || recordingDurationSeconds < 10 || recordingDurationSeconds > 180) {
            setValidationErrorKey('dashboard.settings.invalidDuration')
            return
        }

        setValidationErrorKey(null)
        void fetcher.submit({
            guildId,
            config: {
                categoryId: data.categoryId,
                createChannelId: data.createChannelId,
                logChannelId: data.logChannelId,
                defaultMaxMembers: maxMembers,
                defaultRecordingDurationSeconds: recordingDurationSeconds,
                defaultVoiceRoomName: data.defaultVoiceRoomName.trim(),
                renameEnabled: data.renameEnabled,
                deleteEnabled: data.deleteEnabled,
                audioMessageEnabled: data.audioMessageEnabled,
                transcriptEnabled: data.transcriptEnabled,
                transcriptTextEnabled: data.transcriptTextEnabled,
                adminRolesIds: data.adminRolesIds,
            },
        } satisfies SaveRequest, { method: 'put', encType: 'application/json' })
    }

    const adminRolesIds = useWatch({ control: form.control, name: 'adminRolesIds' })
    const transcriptEnabled = useWatch({ control: form.control, name: 'transcriptEnabled' })
    const isLoading = navigation.state === 'loading'
    const isSaving = fetcher.state !== 'idle'
    const isDisabled = isLoading || isSaving
    const formId = 'dashboard-settings-form'
    const isDirty = form.formState.isDirty

    const blocker = useBlocker(isDirty)

    const isSaved = fetcher.state === 'idle' && fetcher.data?.saved === true
    const errorKey = validationErrorKey
        ?? (fetcher.state === 'idle' && fetcher.data?.saved === false ? 'dashboard.settings.saveError' : null)
        ?? (loadFailed ? 'dashboard.settings.loadError' : null)

    return (
        <DashboardPage
            title={t('dashboard.settings.title')}
            description={t('dashboard.settings.description')}
            actions={<ButtonOne label={t('dashboard.settings.saveButton')} type="submit" form={formId} loadingLabel={isSaving ? t('dashboard.settings.savingLabel') : t('dashboard.settings.loadingLabel')} loading={isDisabled} />}
        >
            {blocker.state === 'blocked' ? (
                <ConfirmDialog
                    title={t('dashboard.settings.unsavedTitle')}
                    message={t('dashboard.settings.unsavedMessage')}
                    cancelLabel={t('dashboard.settings.unsavedCancel')}
                    confirmLabel={t('dashboard.settings.unsavedConfirm')}
                    onCancel={() => blocker.reset()}
                    onConfirm={() => blocker.proceed()}
                />
            ) : null}

            <SettingsDocsAlert />

            {errorKey ? (
                <DashboardAlert tone="error">{t(errorKey)}</DashboardAlert>
            ) : isSaved ? (
                <DashboardAlert tone="success">{t('dashboard.settings.saveSuccess')}</DashboardAlert>
            ) : null}

            <form id={formId} onSubmit={form.handleSubmit(handleSaveConfig)} className="flex flex-col gap-4">
                <DashboardCard eyebrow={t('dashboard.settings.roomsSectionBadge')} title={t('dashboard.settings.roomsSection')}>
                    <div className="flex flex-col gap-1">
                        <div className="grid gap-4 md:grid-cols-2">
                            <DashboardSelectField
                                control={form.control}
                                name="categoryId"
                                label={t('dashboard.settings.categoryLabel')}
                                hint={t('dashboard.settings.categoryHint')}
                                placeholder={t('dashboard.settings.categoryPlaceholder')}
                                options={options.categories}
                                disabled={isDisabled}
                            />

                            <DashboardSelectField
                                control={form.control}
                                name="createChannelId"
                                label={t('dashboard.settings.createChannelLabel')}
                                hint={t('dashboard.settings.createChannelHint')}
                                placeholder={t('dashboard.settings.createChannelPlaceholder')}
                                options={options.voiceChannels}
                                disabled={isDisabled}
                            />

                            <DashboardField label={t('dashboard.settings.maxMembersLabel')} controlId="max-members" hint={t('dashboard.settings.maxMembersHint')} hintId="max-members-hint">
                                <input
                                    type="number"
                                    min={1}
                                    max={99}
                                    id="max-members"
                                    aria-describedby="max-members-hint"
                                    className="input w-full border-edge"
                                    {...form.register('defaultMaxMembers')}
                                    disabled={isDisabled}
                                />
                            </DashboardField>

                            <DashboardField label={t('dashboard.settings.roomNameLabel')} controlId="room-name" hint={t('dashboard.settings.roomNameHint')} hintId="room-name-hint">
                                <input
                                    type="text"
                                    maxLength={100}
                                    placeholder={t('dashboard.settings.roomNamePlaceholder')}
                                    id="room-name"
                                    aria-describedby="room-name-hint"
                                    className="input w-full border-edge"
                                    {...form.register('defaultVoiceRoomName')}
                                    disabled={isDisabled}
                                />
                            </DashboardField>
                        </div>

                        <div className="flex flex-col">
                            {([
                                ['renameEnabled', t('dashboard.settings.renameEnabledLabel')],
                                ['deleteEnabled', t('dashboard.settings.deleteEnabledLabel')],
                            ] as const).map(([name, label]) => (
                                <SettingsCheckbox key={name} label={label} {...form.register(name)} disabled={isDisabled} />
                            ))}
                        </div>
                    </div>
                </DashboardCard>

                <DashboardCard eyebrow={t('dashboard.settings.trackingSectionBadge')} title={t('dashboard.settings.trackingSection')}>
                    <div className="flex flex-col gap-1">
                        <div className="grid gap-4 md:grid-cols-2">
                            <DashboardSelectField
                                control={form.control}
                                name="logChannelId"
                                label={t('dashboard.settings.logChannelLabel')}
                                hint={t('dashboard.settings.logChannelHint')}
                                placeholder={t('dashboard.settings.logChannelPlaceholder')}
                                options={options.logChannels}
                                disabled={isDisabled}
                            />

                            <DashboardField label={t('dashboard.settings.durationLabel')} controlId="duration" hint={t('dashboard.settings.durationHint')} hintId="duration-hint">
                                <input
                                    type="number"
                                    min={10}
                                    max={180}
                                    id="duration"
                                    aria-describedby="duration-hint"
                                    className="input w-full border-edge"
                                    {...form.register('defaultRecordingDurationSeconds')}
                                    disabled={isDisabled}
                                />
                            </DashboardField>
                        </div>

                        <div className="flex flex-col">
                            <SettingsCheckbox label={t('dashboard.settings.audioMessageEnabledLabel')} {...form.register('audioMessageEnabled')} disabled={isDisabled} />
                            <SettingsCheckbox label={t('dashboard.settings.transcriptEnabledLabel')} {...form.register('transcriptEnabled')} disabled={isDisabled} />
                            <div className="pl-8">
                                <SettingsCheckbox
                                    label={t('dashboard.settings.transcriptTextEnabledLabel')}
                                    {...form.register('transcriptTextEnabled')}
                                    disabled={isDisabled}
                                    unavailable={!transcriptEnabled}
                                />
                            </div>
                        </div>
                    </div>
                </DashboardCard>

                <DashboardCard eyebrow={t('dashboard.settings.rolesSectionBadge')} title={t('dashboard.settings.rolesSection')}>
                    {options.roles.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-edge px-4 py-3.5 text-sm text-muted">{t('dashboard.settings.noRoles')}</p>
                    ) : (
                        <div className="flex max-h-80 flex-col gap-0.5 overflow-y-auto rounded-[14px] border border-line bg-inset p-2">
                            {options.roles.map((role) => (
                                <label key={role.id} htmlFor={`admin-role-${role.id}`} className="flex min-h-11 shrink-0 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-[15px] transition-colors hover:bg-chip">
                                    <input
                                        id={`admin-role-${role.id}`}
                                        type="checkbox"
                                        className="checkbox checkbox-primary checkbox-sm border-edge"
                                        checked={adminRolesIds.includes(role.id)}
                                        onChange={() => toggleRole(role.id)}
                                        disabled={isDisabled}
                                    />
                                    {/* Discord gives #000000 to a role without a colour. */}
                                    <span
                                        aria-hidden="true"
                                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${role.color === '#000000' ? 'border border-edge' : ''}`}
                                        style={role.color === '#000000' ? undefined : { backgroundColor: role.color }}
                                    />
                                    <span className="min-w-0 wrap-anywhere">{role.name}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </DashboardCard>
            </form>
        </DashboardPage>
    )
}

export default DashboardSettingsPage
