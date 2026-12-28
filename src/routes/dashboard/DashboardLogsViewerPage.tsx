import { ArrowPathIcon, ClipboardDocumentListIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Suspense, useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Await, useLoaderData, useOutletContext, useRevalidator, useSearchParams, type ClientLoaderFunctionArgs } from 'react-router'
import { getGuildDashboardLogs } from '../../api/discordAuth'
import { ButtonOne } from '../../components/ButtonOne'
import { DashboardAlert, DashboardCard, DashboardField, DashboardPage, DashboardSearchField, DashboardStateCard, LogEventRow } from '../../components/dashboard'
import type { DashboardLayoutContextValue, DashboardLogEvent, DashboardLogsFilters, DashboardLogsPage } from '../../types'
import { guildIdForLoader } from '../../utils/dashboardGuild'
import { pageData, type PageData } from '../../utils/pageData'

type LogsData = { page: DashboardLogsPage, loadFailed: boolean }

const EMPTY_PAGE: DashboardLogsPage = { events: [], nextBefore: null }

const CATEGORIES = [
    { id: '', label: 'dashboard.logs.categoryAll' },
    { id: 'rooms', label: 'dashboard.logs.categoryRooms' },
    { id: 'moderation', label: 'dashboard.logs.categoryModeration' },
] as const

const PERIODS = [
    { days: '', label: 'dashboard.logs.periodAll' },
    { days: '7', label: 'dashboard.logs.period7' },
    { days: '30', label: 'dashboard.logs.period30' },
] as const

/** The filters live in the URL. An unknown value counts as no filter. */
function readFilters(params: URLSearchParams): DashboardLogsFilters {
    return {
        category: CATEGORIES.find(({ id }) => id === params.get('category'))?.id ?? '',
        search: params.get('search')?.trim() ?? '',
        days: PERIODS.find(({ days }) => days === params.get('days'))?.days ?? '',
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
            <DashboardCard>
                <div className="flex flex-wrap items-end gap-4">
                    {/* Keyed by the search in the URL, which the Back button can change. */}
                    <LogsSearchForm key={filters.search} search={filters.search} onSearch={(search) => applyFilters({ search })} />
                    <div className="w-full sm:w-44">
                        <DashboardField label={t('dashboard.logs.categoryLabel')}>
                            <select className="select w-full border-edge" value={filters.category} onChange={(event) => applyFilters({ category: event.target.value as DashboardLogsFilters['category'] })}>
                                {CATEGORIES.map(({ id, label }) => <option key={id} value={id}>{t(label)}</option>)}
                            </select>
                        </DashboardField>
                    </div>
                    <div className="w-full sm:w-44">
                        <DashboardField label={t('dashboard.logs.periodLabel')}>
                            <select className="select w-full border-edge" value={filters.days} onChange={(event) => applyFilters({ days: event.target.value })}>
                                {PERIODS.map(({ days, label }) => <option key={days} value={days}>{t(label)}</option>)}
                            </select>
                        </DashboardField>
                    </div>
                </div>
            </DashboardCard>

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

/** Searches on submit, not on each key: the API asks Discord for the members' names. */
function LogsSearchForm({ search, onSearch }: { search: string, onSearch: (search: string) => void }) {
    const { t } = useTranslation()
    const [value, setValue] = useState(search)

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()
        onSearch(value.trim())
    }

    return (
        <form role="search" onSubmit={handleSubmit} className="flex min-w-0 flex-[1_1_280px] items-end gap-2">
            <DashboardSearchField
                type="text"
                maxLength={100}
                label={t('dashboard.logs.searchLabel')}
                placeholder={t('dashboard.logs.searchPlaceholder')}
                value={value}
                onValueChange={setValue}
                clearLabel={t('dashboard.logs.clearSearch')}
                onClear={() => {
                    setValue('')
                    if (search) onSearch('')
                }}
            />
            <ButtonOne type="submit" label={t('dashboard.logs.searchButton')} variant="outline" />
        </form>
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
    const { t, i18n } = useTranslation()
    const [loadedPages, setLoadedPages] = useState<OlderPages | null>(null)
    const [moreState, setMoreState] = useState<'idle' | 'loading' | 'failed'>('idle')

    // Older pages belong to the first page they follow: a refresh starts over.
    const older = loadedPages?.firstPage === firstPage ? loadedPages : null
    const events = useMemo(() => older ? [...firstPage.events, ...older.events] : firstPage.events, [firstPage, older])
    const nextBefore = older ? older.nextBefore : firstPage.nextBefore
    const days = useMemo(() => groupByDay(events, i18n.language), [events, i18n.language])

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
            {days.map((day) => (
                <section key={day.key} className="flex flex-col gap-2.5">
                    <h2 className="eyebrow mt-1 text-xs text-muted">{day.label}</h2>
                    <ul className="rounded-2xl border border-line bg-surface">
                        {day.events.map((event) => <LogEventRow key={event.id} event={event} />)}
                    </ul>
                </section>
            ))}
            {moreState === 'failed' ? <DashboardAlert tone="error">{t('dashboard.logs.loadMoreError')}</DashboardAlert> : null}
            {nextBefore ? (
                <ButtonOne className="self-center" label={t('dashboard.logs.loadMore')} variant="outline" onClick={() => { void loadMore() }} loading={moreState === 'loading'} />
            ) : null}
        </>
    )
}

type LogsDay = { key: string, label: string, events: DashboardLogEvent[] }

/** Splits the events, already sorted, by day in the visitor's timezone. */
function groupByDay(events: DashboardLogEvent[], locale: string): LogsDay[] {
    const today = new Date()
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
    const relativeFormat = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
    const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
    const days: LogsDay[] = []

    for (const event of events) {
        const date = new Date(event.at)
        const key = date.toDateString()
        const currentDay = days.at(-1)

        if (currentDay?.key === key) {
            currentDay.events.push(event)
            continue
        }

        const label = key === today.toDateString()
            ? relativeFormat.format(0, 'day')
            : key === yesterday.toDateString() ? relativeFormat.format(-1, 'day') : dateFormat.format(date)
        days.push({ key, label, events: [event] })
    }

    return days
}

export default DashboardLogsViewerPage
