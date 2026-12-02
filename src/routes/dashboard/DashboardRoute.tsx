import { redirect, useLoaderData, type ClientLoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router'
import { DashboardLayout, DashboardLoadingScreen, type DashboardLayoutProps } from '../../components/layouts/DashboardLayout'
import { getDashboardGuilds, getDiscordLoginUrl, getDiscordSession } from '../../api/discordAuth'
import { privateSeoMeta } from '../../config/seoMeta'
import { GUILD_PARAM, dashboardPath, readStoredGuildId, storeGuildId } from '../../utils/dashboardGuild'
import type { DiscordGuild, DiscordUser } from '../../types'

/**
 * The server list fetched by a run that ends in a redirect, handed to the run
 * the redirect triggers right after, so that one does not fetch it again.
 */
let guildsForRedirect: DiscordGuild[] | null = null

function redirectWithGuilds(guilds: DiscordGuild[], to: string): never {
    guildsForRedirect = guilds
    throw redirect(to)
}

/**
 * Who is signed in, the servers they manage, and which one the URL selects.
 *
 * Runs in the browser only (the site has no server); while it does, the
 * prerendered HTML shows `HydrateFallback`. The pages below have their own
 * loaders, which React Router runs in parallel with this one.
 *
 * Every dashboard URL ends up naming a server it can manage: a missing or
 * foreign `?guild=` is replaced, with a redirect, by the last one picked or
 * else the first of the list.
 */
export async function clientLoader({ request }: ClientLoaderFunctionArgs): Promise<DashboardLayoutProps> {
    const url = new URL(request.url)
    const authError = url.searchParams.get('authError')

    let user: DiscordUser | null
    let guilds: DiscordGuild[]

    try {
        user = await getDiscordSession()

        if (!user) {
            if (authError) {
                return {
                    user: null,
                    guilds: [],
                    errorKey: authError === 'access_denied' ? 'dashboard.layout.authCancelled' : 'dashboard.layout.authError',
                }
            }

            // React Router sends a redirect to another origin through a full page load.
            const loginUrl = await getDiscordLoginUrl(`${url.pathname}${url.search}`)
            throw redirect(loginUrl)
        }

        guilds = guildsForRedirect ?? await getDashboardGuilds()
        guildsForRedirect = null
    } catch (error) {
        if (error instanceof Response) {
            throw error
        }

        return { user: null, guilds: [], errorKey: 'dashboard.layout.loadError' }
    }

    if (guilds.length === 0) {
        return { user, guilds, errorKey: null }
    }

    const isManaged = (guildId: string | null): guildId is string =>
        guildId !== null && guilds.some((guild) => guild.id === guildId)
    const fallbackGuildId = () => {
        const storedGuildId = readStoredGuildId()
        return isManaged(storedGuildId) ? storedGuildId : guilds[0].id
    }

    // Back from the bot invite, Discord appends `guild_id`, `code` and
    // `permissions`: only the server is worth keeping, and it becomes the selection.
    const invitedGuildId = url.searchParams.get('guild_id')
    if (invitedGuildId !== null) {
        redirectWithGuilds(guilds, dashboardPath(url.pathname, isManaged(invitedGuildId) ? invitedGuildId : fallbackGuildId()))
    }

    const requestedGuildId = url.searchParams.get(GUILD_PARAM)
    if (!isManaged(requestedGuildId)) {
        url.searchParams.set(GUILD_PARAM, fallbackGuildId())
        redirectWithGuilds(guilds, `${url.pathname}${url.search}`)
    }

    storeGuildId(requestedGuildId)
    return { user, guilds, errorKey: null }
}

/**
 * The session and the server list do not change while browsing the
 * dashboard, nor after a page saves something: this loader only runs again
 * when the selected server changes or goes missing, to check or pick one.
 */
export function shouldRevalidate({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
    const nextGuildId = nextUrl.searchParams.get(GUILD_PARAM)

    if (!nextGuildId || nextGuildId !== currentUrl.searchParams.get(GUILD_PARAM)) {
        return defaultShouldRevalidate
    }

    return false
}

export function HydrateFallback() {
    return <DashboardLoadingScreen />
}

export default function DashboardRoute() {
    return <DashboardLayout {...useLoaderData<typeof clientLoader>()} />
}

export const meta = privateSeoMeta('dashboard')
