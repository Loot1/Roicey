import { ArrowLeftIcon, ChatBubbleLeftRightIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Await, Link, useLoaderData, useSearchParams, type ClientLoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { getDiscordSession, resolveDashboardTranscriptSource } from '../../api/discordAuth'
import { DashboardAlert, DashboardStateCard, TranscriptSummaryCard } from '../../components/dashboard'
import { DiscordTranscript } from '../../components/transcript/DiscordTranscript'
import { useDashboardPath } from '../../hooks/useDashboardPath'
import type { DashboardTranscript } from '../../types'
import { pageData, type PageData } from '../../utils/pageData'

const sourceFromUrl = (url: URL) => url.searchParams.get('source')?.trim() ?? ''

type TranscriptDetailData = {
    transcript: DashboardTranscript | null
    errorKey: 'dashboard.recordingDetail.noSource' | 'dashboard.transcriptDetail.loadError' | null
}

export async function clientLoader({ request }: ClientLoaderFunctionArgs): Promise<PageData<TranscriptDetailData>> {
    const source = sourceFromUrl(new URL(request.url))

    if (!source) {
        return { data: { transcript: null, errorKey: 'dashboard.recordingDetail.noSource' } }
    }

    return pageData(request, loadTranscript(source))
}

async function loadTranscript(source: string): Promise<TranscriptDetailData> {
    // Signed out, the dashboard route is redirecting to Discord: nothing to resolve.
    if (!await getDiscordSession().catch(() => null)) {
        return { transcript: null, errorKey: null }
    }

    try {
        return { transcript: await resolveDashboardTranscriptSource(source), errorKey: null }
    } catch {
        return { transcript: null, errorKey: 'dashboard.transcriptDetail.loadError' }
    }
}

/** The transcript only depends on `?source=`: switching servers does not load it again. */
export function shouldRevalidate({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
    return sourceFromUrl(currentUrl) !== sourceFromUrl(nextUrl) && defaultShouldRevalidate
}

export function DashboardTranscriptDetailPage() {
    const [searchParams] = useSearchParams()
    const { data } = useLoaderData<typeof clientLoader>()
    const { t } = useTranslation()
    const dashboardPath = useDashboardPath()

    return (
        <section className="flex flex-col gap-4 bg-base-100 px-4 py-6 sm:px-6 lg:px-8">
            <Link to={dashboardPath('/dashboard/transcripts')} className="btn btn-ghost btn-sm self-start">
                <ArrowLeftIcon className="h-4 w-4" />{t('dashboard.transcriptDetail.backButton')}
            </Link>
            <Suspense key={searchParams.get('source')?.trim() ?? ''} fallback={<TranscriptSkeleton />}>
                <Await resolve={data}>
                    {(detail) => <TranscriptDetailView {...detail} />}
                </Await>
            </Suspense>
        </section>
    )
}

/** The page's layout while the archive downloads and is read. */
function TranscriptSkeleton() {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col gap-4" aria-busy="true">
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
                <h1>
                    <span className="sr-only">{t('dashboard.transcriptDetail.loading')}</span>
                    <span className="skeleton block h-9 w-56 max-w-full" aria-hidden="true" />
                </h1>
                <div className="flex flex-wrap gap-2.5" aria-hidden="true">
                    {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-9 w-32 rounded-full" />)}
                </div>
            </div>
            <div className="skeleton h-96 w-full rounded-2xl" aria-hidden="true" />
        </div>
    )
}

function TranscriptDetailView({ transcript, errorKey }: TranscriptDetailData) {
    const { t } = useTranslation()

    if (!transcript) {
        return <DashboardStateCard Icon={ExclamationTriangleIcon}>{t(errorKey ?? 'dashboard.transcriptDetail.loadError')}</DashboardStateCard>
    }

    return (
        <>
            <TranscriptSummaryCard transcript={transcript} headingLevel="h1" />

            {transcript.incomplete ? <DashboardAlert tone="warning">{t('dashboard.transcriptDetail.incomplete')}</DashboardAlert> : null}

            {transcript.messages.length > 0
                ? <div className="overflow-hidden rounded-2xl border border-line bg-surface"><DiscordTranscript transcript={transcript} /></div>
                : <DashboardStateCard Icon={ChatBubbleLeftRightIcon}>{t('dashboard.transcriptDetail.empty')}</DashboardStateCard>}
        </>
    )
}

export default DashboardTranscriptDetailPage
