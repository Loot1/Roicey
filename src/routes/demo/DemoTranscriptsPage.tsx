import { useTranslation } from 'react-i18next'
import { TranscriptSummaryCard } from '../../components/dashboard'
import { DemoNotice } from '../../components/layouts/DemoNotice'
import { DiscordTranscript } from '../../components/transcript/DiscordTranscript'
import { DEMO_TRANSCRIPTS } from '../../config/demoTranscript'
import { seoMeta } from '../../config/seoMeta'
import { useHydrated } from '../../hooks/useHydrated'
import { useLocale } from '../../hooks/useLocale'

export function DemoTranscriptsPage() {
    const { t } = useTranslation()
    const { locale } = useLocale()
    const hydrated = useHydrated()
    const transcript = DEMO_TRANSCRIPTS[locale]

    return (
        <div className="flex flex-col gap-4">
            <TranscriptSummaryCard transcript={transcript} headingLevel="h2" />

            {/* The conversation is dated, and split into days, in the visitor's timezone: it cannot be prerendered. */}
            {hydrated
                ? <div className="overflow-hidden rounded-2xl border border-line bg-surface"><DiscordTranscript transcript={transcript} /></div>
                : <div className="skeleton h-[1200px] w-full rounded-2xl" aria-hidden="true" />}

            <DemoNotice>{t('demo.transcripts.notice')}</DemoNotice>
        </div>
    )
}

export default DemoTranscriptsPage

export const meta = seoMeta('demoTranscripts')
