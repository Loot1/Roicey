import { ArrowPathIcon, MagnifyingGlassIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Suspense, useMemo, useState } from 'react'
import { Await, useFetcher, useLoaderData, useOutletContext, useRevalidator, type ClientActionFunctionArgs, type ClientLoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { useTranslation } from 'react-i18next'
import { deleteGuildDashboardRecordRestriction, getGuildDashboardRecordRestrictions } from '../../api/discordAuth'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardPageHeader, DashboardStateCard } from '../../components/dashboard'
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
        <section className="space-y-0 bg-base-100" aria-busy="true">
            <DashboardPageHeader
                title={t('dashboard.restrictions.title')}
                description={t('dashboard.restrictions.description', { name: selectedGuild?.name ?? t('dashboard.restrictions.thisServer') })}
                actions={<ButtonOne label={t('dashboard.restrictions.refreshButton')} variant="outline" Icon={ArrowPathIcon} disabled />}
                bottom={(
                    <div className="space-y-3" aria-hidden="true">
                        <div className="skeleton h-5 w-40" />
                        <div className="skeleton h-[3.25rem] w-full rounded-[1.25rem]" />
                    </div>
                )}
            />

            <div className="space-y-4 px-6 py-4 lg:px-8">
                <span className="sr-only">{t('dashboard.restrictions.loading')}</span>
                {Array.from({ length: 3 }, (_, index) => (
                    <div key={index} aria-hidden="true" className="flex items-start gap-4 rounded-[1.5rem] border border-base-300 bg-base-100 p-5 shadow-sm">
                        <div className="skeleton h-14 w-14 shrink-0 rounded-full" />
                        <div className="min-w-0 flex-1 space-y-3">
                            <div className="skeleton h-6 w-64 max-w-full" />
                            <div className="skeleton h-4 w-full max-w-xl" />
                        </div>
                        <div className="skeleton h-8 w-28 shrink-0" />
                    </div>
                ))}
            </div>
        </section>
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

    const getInitials = (value: string) => value
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('') || '??'

    return (
        <section className="space-y-0 bg-base-100">
            <DashboardPageHeader
                title={t('dashboard.restrictions.title')}
                description={t('dashboard.restrictions.description', { name: selectedGuild?.name ?? t('dashboard.restrictions.thisServer') })}
                actions={<ButtonOne label={t('dashboard.restrictions.refreshButton')} variant="outline" Icon={ArrowPathIcon} onClick={() => { void revalidator.revalidate() }} loading={isRefreshing} disabled={!selectedGuildId} />}
                bottom={(
                    <div className="space-y-3">
                        <div className="text-sm text-base-content/60">{filteredSummaryLabel}</div>
                        <label className="flex items-center gap-3 rounded-[1.25rem] border border-base-300 bg-base-100 px-4 py-3 shadow-sm">
                            <MagnifyingGlassIcon className="h-5 w-5 text-base-content/45" />
                            <input
                                type="text"
                                inputMode="numeric"
                                value={searchUserId}
                                onChange={(event) => setSearchUserId(event.target.value.replace(/\s+/g, ''))}
                                className="w-full bg-transparent text-sm outline-none"
                                placeholder={t('dashboard.restrictions.searchPlaceholder')}
                            />
                            {searchUserId ? (
                                <button
                                    type="button"
                                    onClick={() => setSearchUserId('')}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-base-300 text-base-content/55 transition hover:border-base-content/25 hover:text-base-content"
                                    aria-label={t('dashboard.restrictions.clearSearch')}
                                >
                                    <XMarkIcon className="h-4 w-4" />
                                </button>
                            ) : null}
                        </label>
                    </div>
                )}
            />

            {errorKey ? <DashboardAlert tone="warning" className="mx-6 mt-6 lg:mx-8">{t(errorKey)}</DashboardAlert> : null}

            <div className="px-6 py-4 lg:px-8">
                {isRefreshing ? (
                    <DashboardStateCard className="p-6 text-base-content/70">
                        <div className="flex items-center gap-3 text-base-content/70"><ArrowPathIcon className="h-5 w-5 animate-spin text-primary" /><span>{t('dashboard.restrictions.loading')}</span></div>
                    </DashboardStateCard>
                ) : restrictions.length === 0 ? (
                    <DashboardStateCard tone="dashed" className="text-base-content/70">{t('dashboard.restrictions.empty')}</DashboardStateCard>
                ) : filteredRestrictions.length === 0 ? (
                    <DashboardStateCard tone="dashed" className="text-base-content/70">{t('dashboard.restrictions.noResults')}</DashboardStateCard>
                ) : (
                    <div className="space-y-4">
                        {filteredRestrictions.map((restriction) => (
                            <article key={restriction.id} className="rounded-[1.5rem] border border-base-300 bg-base-100 p-5 shadow-sm">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="flex min-w-0 items-start gap-4">
                                        <div className="avatar">
                                            <div className="h-14 w-14 rounded-full border border-base-300 bg-base-200 text-base-content/60 shadow-sm">
                                                {restriction.userAvatarUrl ? (
                                                    <img src={restriction.userAvatarUrl} alt={t('dashboard.avatarAlt', { name: restriction.userName ?? restriction.userId })} loading="lazy" crossOrigin="anonymous" />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center text-sm font-black uppercase tracking-[0.12em]">
                                                        {getInitials(restriction.userName ?? restriction.userId)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="min-w-0 space-y-3">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="text-xl font-black tracking-tight">{restriction.userName ?? restriction.userId} <span className="text-base-content/45">({restriction.userId})</span></h2>
                                                    {searchUserId ? <span className="rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-primary">{t('dashboard.restrictions.matchBadge')}</span> : null}
                                                </div>
                                                <p className="mt-1 text-sm text-base-content/60">{t('dashboard.restrictions.addedBy', { executor: restriction.executorName ?? restriction.executorId, executorId: restriction.executorId, date: formatDateTime(restriction.createdAt), reason: restriction.reason ?? t('dashboard.restrictions.noReason') })}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <ButtonOne
                                            label={t('dashboard.restrictions.deleteButton')}
                                            variant="danger"
                                            size="sm"
                                            Icon={TrashIcon}
                                            onClick={() => handleDeleteRestriction(restriction)}
                                            loading={deletingRestrictionId === restriction.id}
                                            // One deletion at a time: a second one would interrupt the first.
                                            disabled={deletingRestrictionId !== null}
                                        />
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}

export default DashboardRecordRestrictionsPage
