import { ArrowPathIcon, ClipboardDocumentListIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Suspense, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Await, useLoaderData, useOutletContext, useRevalidator, useSearchParams, type ClientLoaderFunctionArgs } from 'react-router'
import { getGuildDashboardLogs } from '../../api/discordAuth'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardPage, DashboardStateCard, LogsDays, LogsFiltersCard } from '../../components/dashboard'
import type { DashboardLayoutContextValue, DashboardLogsFilters, DashboardLogsPage } from '../../types'
import { guildIdForLoader } from '../../utils/dashboardGuild'
import { LOGS_CATEGORIES, LOGS_PERIODS } from '../../utils/logsFilters'
import { pageData, type PageData } from '../../utils/pageData'

type LogsData = { page: DashboardLogsPage, loadFailed: boolean }

const EMPTY_PAGE: DashboardLogsPage = { events: [], nextBefore: null }

/** The filters live in the URL. An unknown value counts as no filter. */
function readFilters(params: URLSearchParams): DashboardLogsFilters {
    return {
        category: LOGS_CATEGORIES.find(({ id }) => id === params.get('category'))?.id ?? '',
        search: params.get('search')?.trim() ?? '',
        days: LOGS_PERIODS.find(({ days }) => days === params.get('days'))?.days ?? '',
    }
}

export async function clientLoader({ request }: ClientLoaderFunctionArgs): Promise<PageData<LogsData>> {
    return pageData(request, loadLogs(request))
}

async function loadLogs(request: Request): Promise<LogsData> {
    const guildId = await guildIdForLoader(request)

    if (!guildId) {
        return { page: EMPTY_PAGE, loadFailed: false }
    }

    try {
        return { page: await getGuildDashboardLogs(guildId, readFilters(new URL(request.url).searchParams)), loadFailed: false }
    } catch {
        return { page: EMPTY_PAGE, loadFailed: true }
    }
}

export function DashboardLogsViewerPage() {
    const { selectedGuildId } = useOutletContext<DashboardLayoutContextValue>()
    const { data } = useLoaderData<typeof clientLoader>()
    const { t } = useTranslation()
    const revalidator = useRevalidator()
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = readFilters(searchParams)

    const applyFilters = (changes: Partial<DashboardLogsFilters>) => {
        const next = new URLSearchParams(searchParams)

        for (const [key, value] of Object.entries(changes)) {
            if (value) {
                next.set(key, value)
            } else {
                next.delete(key)
            }
        }

        setSearchParams(next, { preventScrollReset: true })
    }

    return (
        <DashboardPage
            title={t('dashboard.logs.title')}
            description={t('dashboard.logs.description')}
            actions={<ButtonOne label={t('dashboard.logs.refreshButton')} variant="outline" Icon={ArrowPathIcon} onClick={() => { void revalidator.revalidate() }} loading={revalidator.state === 'loading'} />}
        >
            <LogsFiltersCard filters={filters} onChange={applyFilters} />

            {/* Keyed by server and filters, so the skeleton shows while another list loads. */}
            <Suspense key={[selectedGuildId, filters.category, filters.days, filters.search].join('|')} fallback={<LogsSkeleton />}>
                <Await resolve={data}>
                    {({ page, loadFailed }) => loadFailed
                        ? <DashboardAlert tone="error">{t('dashboard.logs.loadError')}</DashboardAlert>
                        : <LogsList firstPage={page} filters={filters} />}
                </Await>
            </Suspense>
        </DashboardPage>
    )
}

function LogsSkeleton() {
    const { t } = useTranslation()

    return (
        <div aria-busy="true">
            <span className="sr-only">{t('dashboard.logs.loading')}</span>
            <div aria-hidden="true" className="flex flex-col gap-2.5">
                {Array.from({ length: 5 }, (_, index) => <div key={index} className="skeleton h-19 w-full rounded-2xl" />)}
            </div>
        </div>
    )
}

type OlderPages = DashboardLogsPage & { firstPage: DashboardLogsPage }

function LogsList({ firstPage, filters }: { firstPage: DashboardLogsPage, filters: DashboardLogsFilters }) {
    const { selectedGuildId } = useOutletContext<DashboardLayoutContextValue>()
    const { t } = useTranslation()
    const [loadedPages, setLoadedPages] = useState<OlderPages | null>(null)
    const [moreState, setMoreState] = useState<'idle' | 'loading' | 'failed'>('idle')

    // Older pages belong to the first page they follow: a refresh starts over.
    const older = loadedPages?.firstPage === firstPage ? loadedPages : null
    const events = useMemo(() => older ? [...firstPage.events, ...older.events] : firstPage.events, [firstPage, older])
    const nextBefore = older ? older.nextBefore : firstPage.nextBefore

    const loadMore = async () => {
        if (!selectedGuildId || !nextBefore) {
            return
        }

        setMoreState('loading')

        try {
            const page = await getGuildDashboardLogs(selectedGuildId, filters, nextBefore)
            setLoadedPages({ firstPage, events: [...(older?.events ?? []), ...page.events], nextBefore: page.nextBefore })
            setMoreState('idle')
        } catch {
            setMoreState('failed')
        }
    }

    if (events.length === 0) {
        return filters.category || filters.search || filters.days
            ? <DashboardStateCard Icon={MagnifyingGlassIcon}>{t('dashboard.logs.noResults')}</DashboardStateCard>
            : <DashboardStateCard Icon={ClipboardDocumentListIcon}>{t('dashboard.logs.empty')}</DashboardStateCard>
    }

    return (
        <>
            <LogsDays events={events} />
            {moreState === 'failed' ? <DashboardAlert tone="error">{t('dashboard.logs.loadMoreError')}</DashboardAlert> : null}
            {nextBefore ? (
                <ButtonOne className="self-center" label={t('dashboard.logs.loadMore')} variant="outline" onClick={() => { void loadMore() }} loading={moreState === 'loading'} />
            ) : null}
        </>
    )
}

export default DashboardLogsViewerPage
