import { localeStrings, type LocaleStrings } from './i18n'
import {
    AUTHOR_GITHUB_URL,
    OG_IMAGE_PATHS,
    ROICEY_GITHUB_URL,
    SITE_NAME,
    SITE_URL,
    VOICEY_HELP_DISCORD_URL,
    canonicalUrl,
    type Locale,
    type SeoRoute,
} from './seoRoutes'

/**
 * JSON-LD built from the locale files rather than from literals, so the markup
 * can never describe something the page does not actually show -- which is what
 * Google checks when it validates structured data.
 */

/**
 * The locale's strings, grouped by the file they come from. A locale is one
 * merged object, so `common` and `docs` are the same object under two names:
 * the names only say where to look a key up.
 */
function messages(locale: Locale) {
    const strings = localeStrings(locale)

    return { common: strings, docs: strings, seo: strings.seo }
}

/** Route id -> the `docs.<key>` block holding that page's own title. */
const DOCS_TITLE_KEYS: Record<string, keyof LocaleStrings['docs']> = {
    docs: 'gettingStarted',
    docsCommands: 'commands',
    docsRecording: 'recording',
    docsTranscripts: 'transcripts',
    docsDashboard: 'dashboard',
    docsSettings: 'settings',
    docsModeration: 'moderation',
    docsFaq: 'faq',
}

type JsonLd = Record<string, unknown>

/**
 * Names the site itself, so a search engine can attach the brand to the domain
 * instead of guessing it from the <title>. No SearchAction: the site has no
 * internal search, and declaring one it does not have is a markup error.
 */
function website(locale: Locale): JsonLd {
    const { seo } = messages(locale)

    return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        alternateName: seo.ogTagline,
        url: canonicalUrl('/', locale),
        description: seo.home.description,
        inLanguage: locale,
        publisher: { '@type': 'Person', name: 'Loot1', url: AUTHOR_GITHUB_URL },
    }
}

function softwareApplication(locale: Locale): JsonLd {
    const { seo } = messages(locale)

    return {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: SITE_NAME,
        url: canonicalUrl('/', locale),
        description: seo.home.description,
        applicationCategory: 'CommunicationApplication',
        operatingSystem: 'Discord',
        inLanguage: locale,
        image: `${SITE_URL}${OG_IMAGE_PATHS[locale]}`,
        author: { '@type': 'Person', name: 'Loot1' },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        sameAs: [ROICEY_GITHUB_URL, VOICEY_HELP_DISCORD_URL],
    }
}

function faqEntries(locale: Locale, routeId: string) {
    const { common, docs } = messages(locale)

    if (routeId === 'home' || routeId === 'autoVoiceChannels') {
        const faq: Record<string, string> = routeId === 'home' ? common.home.setup.faq : common.landing.autoVoiceChannels.faq
        const numbers = routeId === 'home' ? [1, 2, 3] : [1, 2, 3, 4]
        return numbers.map((n) => ({ question: faq[`q${n}`], answer: faq[`a${n}`] }))
    }

    const faq = docs.docs.faq as Record<string, string>
    const entries: { question: string; answer: string }[] = []

    for (let n = 0; faq[`q${n}Title`]; n += 1) {
        // Two answers are split around an inline <code> command in the page.
        const answer = faq[`q${n}Text`]
            ?? [faq[`q${n}TextPre`], faq[`q${n}Command`], faq[`q${n}TextPost`]].filter(Boolean).join(' ')

        entries.push({ question: faq[`q${n}Title`], answer })
    }

    return entries
}

function faqPage(locale: Locale, routeId: string): JsonLd {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        inLanguage: locale,
        mainEntity: faqEntries(locale, routeId).map(({ question, answer }) => ({
            '@type': 'Question',
            // The page renders the emoji prefix too; the markup must match it.
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
    }
}

/** The label a page shows in a breadcrumb trail, in the visitor's language. */
function pageName(locale: Locale, routeId: string): string {
    const { common, docs } = messages(locale)

    if (routeId in DOCS_TITLE_KEYS) {
        return (docs.docs[DOCS_TITLE_KEYS[routeId]] as { title: string }).title
    }

    switch (routeId) {
        case 'autoVoiceChannels':
            return common.landing.autoVoiceChannels.name
        case 'about':
            return common.nav.about
        case 'demo':
            return common.nav.demo
        case 'demoTranscripts':
            return common.dashboard.layout.nav.transcripts
        case 'demoStats':
            return common.dashboard.layout.nav.stats
        case 'demoLogs':
            return common.dashboard.layout.nav.logs
        case 'guidelines':
            return common.nav.guidelines
        case 'legal':
            return common.footer.legal
        case 'privacy':
            return common.footer.privacy
        default:
            return messages(locale).seo[routeId as 'home'].title
    }
}

function breadcrumb(locale: Locale, route: SeoRoute): JsonLd {
    const { seo } = messages(locale)

    const trail = [{ name: seo.breadcrumbHome, item: canonicalUrl('/', locale) }]

    // Docs and demo pages hang under a shared section page; every other page
    // sits one level below the home page.
    if (route.path.startsWith('/docs')) {
        trail.push({ name: seo.breadcrumbDocs, item: canonicalUrl('/docs', locale) })
    }

    if (route.path.startsWith('/demo/')) {
        trail.push({ name: pageName(locale, 'demo'), item: canonicalUrl('/demo', locale) })
    }

    if (route.id !== 'docs' && route.path !== '/') {
        trail.push({ name: pageName(locale, route.id), item: canonicalUrl(route.path, locale) })
    }

    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((entry, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: entry.name,
            item: entry.item,
        })),
    }
}

/** Returns the JSON-LD objects a given route declares in the route table. */
export function structuredDataFor(route: SeoRoute, locale: Locale): JsonLd[] {
    return (route.structuredData ?? []).map((kind) => {
        switch (kind) {
            case 'softwareApplication':
                return softwareApplication(locale)
            case 'website':
                return website(locale)
            case 'faq':
                return faqPage(locale, route.id)
            case 'breadcrumb':
                return breadcrumb(locale, route)
        }
    })
}
