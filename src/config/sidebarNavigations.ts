import { AdjustmentsHorizontalIcon, BoltIcon, ChartBarIcon, ChatBubbleLeftRightIcon, ClipboardDocumentListIcon, CommandLineIcon, MicrophoneIcon, NoSymbolIcon, QuestionMarkCircleIcon, ShieldCheckIcon, SpeakerWaveIcon, Squares2X2Icon } from '@heroicons/react/24/outline'

type SidebarNavigationItem = {
    id: string
    title: string
    href: string
    end?: boolean
}

type SidebarDashboardNavigationItem = SidebarNavigationItem & {
    icon: typeof CommandLineIcon
}

type SidebarDocumentationNavigationItem = SidebarNavigationItem & {
    icon: typeof CommandLineIcon
}

type SidebarDemoNavigationItem = SidebarNavigationItem & {
    icon: typeof CommandLineIcon
}

export const DASHBOARD_SIDEBAR_NAVIGATION = [
    {
        id: 'overview',
        title: 'dashboard.layout.nav.overview',
        href: '/dashboard',
        icon: Squares2X2Icon,
        end: true,
    },
    {
        id: 'settings',
        title: 'dashboard.layout.nav.settings',
        href: '/dashboard/settings',
        icon: AdjustmentsHorizontalIcon,
    },
    {
        id: 'logs',
        title: 'dashboard.layout.nav.logs',
        href: '/dashboard/logs',
        icon: ClipboardDocumentListIcon,
    },
    {
        id: 'stats',
        title: 'dashboard.layout.nav.stats',
        href: '/dashboard/stats',
        icon: ChartBarIcon,
    },
    {
        id: 'recordings',
        title: 'dashboard.layout.nav.recordings',
        href: '/dashboard/recordings',
        icon: SpeakerWaveIcon,
    },
    {
        id: 'transcripts',
        title: 'dashboard.layout.nav.transcripts',
        href: '/dashboard/transcripts',
        icon: ChatBubbleLeftRightIcon,
    },
    {
        id: 'record-restrictions',
        title: 'dashboard.layout.nav.recordRestrictions',
        href: '/dashboard/record-restrictions',
        icon: NoSymbolIcon,
    },
] as const satisfies SidebarDashboardNavigationItem[]

export const DOCS_SIDEBAR_NAVIGATION = [
    {
        id: 'getting-started',
        title: 'docs.layout.nav.gettingStarted',
        href: '/docs',
        icon: BoltIcon,
    },
    {
        id: 'commands',
        title: 'docs.layout.nav.commands',
        href: '/docs/commands',
        icon: CommandLineIcon,
    },
    {
        id: 'settings',
        title: 'docs.layout.nav.settings',
        href: '/docs/settings',
        icon: AdjustmentsHorizontalIcon,
    },
    {
        id: 'moderation',
        title: 'docs.layout.nav.moderation',
        href: '/docs/moderation',
        icon: ShieldCheckIcon,
    },
    {
        id: 'recording',
        title: 'docs.layout.nav.recording',
        href: '/docs/recording',
        icon: MicrophoneIcon,
    },
    {
        id: 'transcripts',
        title: 'docs.layout.nav.transcripts',
        href: '/docs/transcripts',
        icon: ChatBubbleLeftRightIcon,
    },
    {
        id: 'dashboard',
        title: 'docs.layout.nav.dashboard',
        href: '/docs/dashboard',
        icon: ChartBarIcon,
    },
    {
        id: 'faq',
        title: 'docs.layout.nav.faq',
        href: '/docs/faq',
        icon: QuestionMarkCircleIcon,
    },
] as const satisfies SidebarDocumentationNavigationItem[]

export const DEMO_SIDEBAR_NAVIGATION = [
    {
        id: 'recordings',
        title: 'dashboard.layout.nav.recordings',
        href: '/demo',
        icon: SpeakerWaveIcon,
        end: true,
    },
    {
        id: 'transcripts',
        title: 'dashboard.layout.nav.transcripts',
        href: '/demo/transcripts',
        icon: ChatBubbleLeftRightIcon,
        end: true,
    },
    {
        id: 'stats',
        title: 'dashboard.layout.nav.stats',
        href: '/demo/stats',
        icon: ChartBarIcon,
        end: true,
    },
    {
        id: 'logs',
        title: 'dashboard.layout.nav.logs',
        href: '/demo/logs',
        icon: ClipboardDocumentListIcon,
        end: true,
    },
] as const satisfies SidebarDemoNavigationItem[]

export type DashboardSidebarNavigationItem = (typeof DASHBOARD_SIDEBAR_NAVIGATION)[number]
export type DocsSidebarNavigationItem = (typeof DOCS_SIDEBAR_NAVIGATION)[number]
export type DemoSidebarNavigationItem = (typeof DEMO_SIDEBAR_NAVIGATION)[number]