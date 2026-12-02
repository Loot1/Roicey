import { Suspense, useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Await, Link, useBlocker, useFetcher, useLoaderData, useNavigation, useOutletContext, type ClientActionFunctionArgs, type ClientLoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardPageHeader, DashboardSelectField, DashboardStateCard } from '../../components/dashboard'
import { getGuildDashboardConfig, getGuildDashboardOptions, saveGuildDashboardConfig, type GuildDashboardConfig } from '../../api/discordAuth'
import type { DashboardLayoutContextValue, GuildDashboardConfigInput, GuildDashboardOptions } from '../../types'
import { InformationCircleIcon } from '@heroicons/react/24/outline'
import { useLocalizedPath } from '../../hooks/useLocale'
import { guildIdForLoader } from '../../utils/dashboardGuild'
import { pageData, type PageData } from '../../utils/pageData'

interface ConfigFormState {
    categoryId: string
    createChannelId: string
    logChannelId: string
    defaultMaxMembers: string
    defaultRecordingDurationSeconds: string
    adminRolesIds: string[]
}

const defaultFormValues: ConfigFormState = {
    categoryId: '',
    createChannelId: '',
    logChannelId: '',
    defaultMaxMembers: '7',
    defaultRecordingDurationSeconds: '60',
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
        adminRolesIds: config.adminRolesIds,
    }
}

type ValidationErrorKey = 'dashboard.settings.invalidMaxMembers' | 'dashboard.settings.invalidDuration'

export function DashboardSettingsPage() {
    const { selectedGuild } = useOutletContext<DashboardLayoutContextValue>()
    const { t } = useTranslation()

    if (selectedGuild && !selectedGuild.canAccessSettings) {
        return (
            <section className="space-y-0 bg-base-100">
                <DashboardPageHeader
                    title={t('dashboard.settings.title')}
                    description={t('dashboard.settings.noAccessDesc')}
                />

                <div className="px-6 py-4 lg:px-8">
                    <DashboardStateCard tone="dashed" className="text-base-content/70">
                        {t('dashboard.settings.noAccessText')}
                    </DashboardStateCard>
                </div>
            </section>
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
        <DashboardAlert tone="info" icon={<InformationCircleIcon className="h-5 w-5" />} className="alert-outline mx-6 mt-6 lg:mx-8">
            <div className="grid w-full gap-4 md:grid-cols-2 md:items-center">
                <p>{t('dashboard.settings.docsText')}</p>
                <Link to={localizedPath('/docs/settings')} className="btn btn-primary btn-sm w-fit justify-self-start md:justify-self-end">
                    {t('dashboard.settings.docsButton')}
                </Link>
            </div>
        </DashboardAlert>
    )
}

function SkeletonCardHeading() {
    return (
        <div className="mb-5 space-y-2">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-8 w-56 max-w-full" />
        </div>
    )
}

/** The page's layout while the server's config and channels load. */
function SettingsSkeleton() {
    const { t } = useTranslation()

    return (
        <section className="space-y-0 bg-base-100" aria-busy="true">
            <DashboardPageHeader
                title={t('dashboard.settings.title')}
                description={t('dashboard.settings.description')}
                actions={<ButtonOne label={t('dashboard.settings.saveButton')} loadingLabel={t('dashboard.settings.loadingLabel')} loading />}
            />

            <SettingsDocsAlert />

            <div className="space-y-6 px-6 py-8 lg:px-8" aria-hidden="true">
                <div className="rounded-[1.6rem] border border-base-300 bg-base-100 p-5 shadow-sm">
                    <SkeletonCardHeading />
                    <div className="grid gap-4 md:grid-cols-2">
                        {Array.from({ length: 5 }, (_, index) => (
                            <div key={index} className="space-y-2">
                                <div className="skeleton h-4 w-40" />
                                <div className="skeleton h-10 w-full" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-[1.6rem] border border-base-300 bg-base-100 p-5 shadow-sm">
                    <SkeletonCardHeading />
                    <div className="skeleton h-40 w-full rounded-box" />
                </div>
            </div>
        </section>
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
                adminRolesIds: data.adminRolesIds,
            },
        } satisfies SaveRequest, { method: 'put', encType: 'application/json' })
    }

    const adminRolesIds = useWatch({ control: form.control, name: 'adminRolesIds' })
    const isLoading = navigation.state === 'loading'
    const isSaving = fetcher.state !== 'idle'
    const isDisabled = isLoading || isSaving
    const formId = 'dashboard-settings-form'
    const isDirty = form.formState.isDirty

    const blocker = useBlocker(isDirty)

    const messageKey = validationErrorKey
        ?? (fetcher.state === 'idle' && fetcher.data
            ? (fetcher.data.saved ? 'dashboard.settings.saveSuccess' : 'dashboard.settings.saveError')
            : null)
        ?? (loadFailed ? 'dashboard.settings.loadError' : null)

    return (
        <section className="space-y-0 bg-base-100">
            {blocker.state === 'blocked' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="mx-4 w-full max-w-md rounded-[1.6rem] border border-base-300 bg-base-100 p-6 shadow-xl">
                        <h2 className="text-lg font-black tracking-tight">{t('dashboard.settings.unsavedTitle')}</h2>
                        <p className="mt-2 text-sm text-base-content/70">{t('dashboard.settings.unsavedMessage')}</p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button className="btn btn-ghost btn-sm" onClick={() => blocker.reset()}>
                                {t('dashboard.settings.unsavedCancel')}
                            </button>
                            <button className="btn btn-error btn-sm" onClick={() => blocker.proceed()}>
                                {t('dashboard.settings.unsavedConfirm')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <DashboardPageHeader
                title={t('dashboard.settings.title')}
                description={t('dashboard.settings.description')}
                actions={<ButtonOne label={t('dashboard.settings.saveButton')} type="submit" form={formId} loadingLabel={isSaving ? t('dashboard.settings.savingLabel') : t('dashboard.settings.loadingLabel')} loading={isDisabled} />}
            />

            <SettingsDocsAlert />

            <div className="px-6 py-8 lg:px-8">
                {messageKey ? (
                    <DashboardAlert className="mb-6 py-2 shadow-sm">{t(messageKey)}</DashboardAlert>
                ) : null}

                <form id={formId} onSubmit={form.handleSubmit(handleSaveConfig)} className="space-y-6">
                    <div className="rounded-[1.6rem] border border-base-300 bg-base-100 p-5 shadow-sm">
                        <div className="mb-5">
                            <p className="text-xs font-black uppercase tracking-[0.18em] text-base-content/45">{t('dashboard.settings.channelsSectionBadge')}</p>
                            <h2 className="mt-1 text-2xl font-black tracking-tight">{t('dashboard.settings.channelsSection')}</h2>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                        <DashboardSelectField
                            control={form.control}
                            name="categoryId"
                            label={t('dashboard.settings.categoryLabel')}
                            placeholder={t('dashboard.settings.categoryPlaceholder')}
                            options={options.categories}
                            disabled={isDisabled}
                        />

                        <DashboardSelectField
                            control={form.control}
                            name="createChannelId"
                            label={t('dashboard.settings.createChannelLabel')}
                            placeholder={t('dashboard.settings.createChannelPlaceholder')}
                            options={options.voiceChannels}
                            disabled={isDisabled}
                        />

                        <DashboardSelectField
                            control={form.control}
                            name="logChannelId"
                            label={t('dashboard.settings.logChannelLabel')}
                            placeholder={t('dashboard.settings.logChannelPlaceholder')}
                            options={options.logChannels}
                            disabled={isDisabled}
                        />

                        <label className="form-control flex flex-col">
                            <span className="label-text mb-1">{t('dashboard.settings.maxMembersLabel')}</span>
                            <input
                                type="number"
                                min={1}
                                max={99}
                                className="input input-bordered w-full"
                                {...form.register('defaultMaxMembers')}
                                disabled={isDisabled}
                            />
                        </label>

                        <label className="form-control flex flex-col">
                            <span className="label-text mb-1">{t('dashboard.settings.durationLabel')}</span>
                            <input
                                type="number"
                                min={10}
                                max={180}
                                className="input input-bordered w-full"
                                {...form.register('defaultRecordingDurationSeconds')}
                                disabled={isDisabled}
                            />
                        </label>
                        </div>
                    </div>

                    <div className="rounded-[1.6rem] border border-base-300 bg-base-100 p-5 shadow-sm">
                        <div className="mb-5">
                            <p className="text-xs font-black uppercase tracking-[0.18em] text-base-content/45">{t('dashboard.settings.rolesSectionBadge')}</p>
                            <h2 className="mt-1 text-2xl font-black tracking-tight">{t('dashboard.settings.rolesSection')}</h2>
                        </div>

                        <div className="form-control">
                            {options.roles.length === 0 ? (
                                <div className="rounded-box border border-dashed border-base-300 p-3 text-sm text-base-content/65">
                                    {t('dashboard.settings.noRoles')}
                                </div>
                            ) : (
                                <div className="max-h-72 w-full space-y-2 overflow-y-auto rounded-box border border-base-300 bg-base-200/30 p-3">
                                    {options.roles.map((role) => (
                                        <label key={role.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-base-300/40">
                                            <input
                                                type="checkbox"
                                                className="checkbox checkbox-sm"
                                                checked={adminRolesIds.includes(role.id)}
                                                onChange={() => toggleRole(role.id)}
                                                disabled={isDisabled}
                                            />
                                            <span
                                                className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-full"
                                                style={{ backgroundColor: role.color !== '#000000' ? role.color : 'transparent', border: role.color !== '#000000' ? 'none' : '1.5px solid currentColor', opacity: role.color !== '#000000' ? 1 : 0.25 }}
                                            />
                                            <span className="text-sm">{role.name}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </section>
    )
}

export default DashboardSettingsPage
