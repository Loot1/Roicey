import { ArrowPathIcon, MagnifyingGlassIcon, ShieldCheckIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Suspense, useMemo, useState } from 'react'
import { Await, useFetcher, useLoaderData, useOutletContext, useRevalidator, type ClientActionFunctionArgs, type ClientLoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { useTranslation } from 'react-i18next'
import { deleteGuildDashboardRecordRestriction, getGuildDashboardRecordRestrictions } from '../../api/discordAuth'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardCard, DashboardPage, DashboardSearchField, DashboardStateCard, ParticipantAvatar } from '../../components/dashboard'
import type { DashboardLayoutContextValue, DashboardRecordRestriction } from '../../types'
import { useFormatDateTime } from '../../hooks/useFormatDateTime'
import { guildIdForLoader } from '../../utils/dashboardGuild'
import { pageData, type PageData } from '../../utils/pageData'

type RestrictionsData = { restrictions: DashboardRecordRestriction[], loadFailed: boolean }

export async function clientLoader({ request }: ClientLoaderFunctionArgs): Promise<PageData<RestrictionsData>> {
    return pageData(request, loadRestrictions(request))
}

async function loadRestrictions(request: Request): Promise<RestrictionsData> {
    const guildId = await guildIdForLoader(request)

    if (!guildId) {
        return { restrictions: [], loadFailed: false }
    }

    try {
        return { restrictions: await getGuildDashboardRecordRestrictions(guildId), loadFailed: false }
    } catch {
        return { restrictions: [], loadFailed: true }
    }
}

type DeleteRequest = { guildId: string, restrictionId: number }

/** Deletes a restriction. React Router then runs `clientLoader` again, which drops it from the list. */
export async function clientAction({ request }: ClientActionFunctionArgs): Promise<{ deleted: boolean }> {
    const { guildId, restrictionId } = await request.json() as DeleteRequest

    try {
        await deleteGuildDashboardRecordRestriction(guildId, restrictionId)
        return { deleted: true }
    } catch {
        return { deleted: false }
    }
}

/** A failed deletion changed nothing: no need to load the list again. */
export function shouldRevalidate({ actionResult, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
    if ((actionResult as { deleted?: boolean } | undefined)?.deleted === false) {
        return false
    }

    return defaultShouldRevalidate
}

export function DashboardRecordRestrictionsPage() {
    const { selectedGuildId } = useOutletContext<DashboardLayoutContextValue>()
    const { data } = useLoaderData<typeof clientLoader>()

    // Keyed by server, so a search or an error does not follow the visitor to
    // another one, and the skeleton shows while that server's list loads.
    return (
        <Suspense key={selectedGuildId} fallback={<RecordRestrictionsSkeleton />}>
            <Await resolve={data}>
                {(list) => <RecordRestrictionsView {...list} />}
            </Await>
        </Suspense>
    )
}

/** The page's layout while the server's restrictions load. */
function RecordRestrictionsSkeleton() {
    const { selectedGuild } = useOutletContext<DashboardLayoutContextValue>()
    const { t } = useTranslation()

    return (
        <DashboardPage
            busy
            title={t('dashboard.restrictions.title')}
            description={t('dashboard.restrictions.description', { name: selectedGuild?.name ?? t('dashboard.restrictions.thisServer') })}
            actions={<ButtonOne label={t('dashboard.restrictions.refreshButton')} variant="outline" Icon={ArrowPathIcon} disabled />}
        >
            <span className="sr-only">{t('dashboard.restrictions.loading')}</span>
            <div aria-hidden="true" className="flex flex-col gap-4">
                <div className="skeleton h-40 w-full rounded-2xl" />
                {Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton h-24 w-full rounded-2xl" />)}
            </div>
        </DashboardPage>
    )
}

function RecordRestrictionsView({ restrictions, loadFailed }: RestrictionsData) {
    const { selectedGuild, selectedGuildId } = useOutletContext<DashboardLayoutContextValue>()
    const { t } = useTranslation()
    const formatDateTime = useFormatDateTime()
    const revalidator = useRevalidator()
    const deleteFetcher = useFetcher<typeof clientAction>()
    const [searchUserId, setSearchUserId] = useState('')

    const isRefreshing = revalidator.state === 'loading'
    const deletingRestrictionId = deleteFetcher.state === 'idle'
        ? null
        : (deleteFetcher.json as DeleteRequest | undefined)?.restrictionId ?? null
    const errorKey = deleteFetcher.state === 'idle' && deleteFetcher.data?.deleted === false
        ? 'dashboard.restrictions.deleteError'
        : loadFailed ? 'dashboard.restrictions.loadError' : null

    const summaryLabel = useMemo(() => {
        const total = restrictions.length
        return t('dashboard.restrictions.activeCount', { count: total })
    }, [restrictions, t])

    const filteredRestrictions = useMemo(() => {
        const normalizedSearch = searchUserId.trim()
        if (!normalizedSearch) {
            return restrictions
        }

        return restrictions.filter((restriction) => restriction.userId.includes(normalizedSearch))
    }, [restrictions, searchUserId])

    const filteredSummaryLabel = useMemo(() => {
        if (!searchUserId.trim()) {
            return summaryLabel
        }

        const total = filteredRestrictions.length
        return t('dashboard.restrictions.filteredCount', { count: total })
    }, [filteredRestrictions.length, searchUserId, summaryLabel, t])

    const handleDeleteRestriction = (restriction: DashboardRecordRestriction) => {
        if (!selectedGuildId) {
            return
        }

        void deleteFetcher.submit(
            { guildId: selectedGuildId, restrictionId: restriction.id } satisfies DeleteRequest,
            { method: 'delete', encType: 'application/json' },
        )
    }

    return (
        <DashboardPage
            title={t('dashboard.restrictions.title')}
            description={t('dashboard.restrictions.description', { name: selectedGuild?.name ?? t('dashboard.restrictions.thisServer') })}
            actions={<ButtonOne label={t('dashboard.restrictions.refreshButton')} variant="outline" Icon={ArrowPathIcon} onClick={() => { void revalidator.revalidate() }} loading={isRefreshing} disabled={!selectedGuildId} />}
        >
            <DashboardCard>
                <DashboardSearchField
                    type="text"
                    inputMode="numeric"
                    label={t('dashboard.restrictions.searchLabel')}
                    placeholder={t('dashboard.restrictions.searchPlaceholder')}
                    value={searchUserId}
                    onValueChange={(value) => setSearchUserId(value.replace(/\s+/g, ''))}
                    clearLabel={t('dashboard.restrictions.clearSearch')}
                    onClear={() => setSearchUserId('')}
                />
                <p role="status" className="text-sm text-muted">{loadFailed ? null : filteredSummaryLabel}</p>
            </DashboardCard>

            {errorKey ? <DashboardAlert tone="error">{t(errorKey)}</DashboardAlert> : null}

            {isRefreshing ? (
                <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-[15px] text-body sm:p-6">
                    <ArrowPathIcon className="h-5 w-5 animate-spin text-coral" aria-hidden="true" />
                    {t('dashboard.restrictions.loading')}
                </div>
            ) : restrictions.length === 0 ? (
                // A list that failed to load is not an empty one: the alert above says so.
                loadFailed ? null : <DashboardStateCard Icon={ShieldCheckIcon}>{t('dashboard.restrictions.empty')}</DashboardStateCard>
            ) : filteredRestrictions.length === 0 ? (
                <DashboardStateCard Icon={MagnifyingGlassIcon}>{t('dashboard.restrictions.noResults')}</DashboardStateCard>
            ) : (
                <ul className="flex flex-col gap-2.5">
                    {filteredRestrictions.map((restriction) => (
                        <li key={restriction.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-4 sm:px-6">
                            <div className="flex min-w-0 flex-[1_1_320px] items-start gap-4">
                                <ParticipantAvatar
                                    name={restriction.userName ?? restriction.userId}
                                    avatarUrl={restriction.userAvatarUrl}
                                    index={restrictions.indexOf(restriction)}
                                    className="h-11 w-11"
                                />
                                <div className="flex min-w-0 flex-col gap-1">
                                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                        <h2 className="text-lg font-bold wrap-anywhere">{restriction.userName ?? restriction.userId}</h2>
                                        {restriction.userName ? <span className="font-mono text-[13px] text-muted">{restriction.userId}</span> : null}
                                        {searchUserId ? <span className="rounded-full bg-live-tint px-2.5 py-0.5 text-xs font-bold text-live">{t('dashboard.restrictions.matchBadge')}</span> : null}
                                    </div>
                                    <p className="text-sm text-body wrap-anywhere">{t('dashboard.restrictions.addedBy', { executor: restriction.executorName ?? restriction.executorId, executorId: restriction.executorId, date: formatDateTime(restriction.createdAt), reason: restriction.reason ?? t('dashboard.restrictions.noReason') })}</p>
                                </div>
                            </div>

                            <ButtonOne
                                label={t('dashboard.restrictions.deleteButton')}
                                variant="danger"
                                Icon={TrashIcon}
                                onClick={() => handleDeleteRestriction(restriction)}
                                loading={deletingRestrictionId === restriction.id}
                                // One deletion at a time: a second one would interrupt the first.
                                disabled={deletingRestrictionId !== null}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </DashboardPage>
    )
}

export default DashboardRecordRestrictionsPage
