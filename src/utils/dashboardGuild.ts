import { getDiscordSession } from '../api/discordAuth'

/**
 * The dashboard's selected server lives in the URL, as `?guild=<id>`.
 *
 * A query parameter rather than a `/dashboard/:guildId` segment: the dashboard
 * paths are prerendered (src/config/seoRoutes.ts, SHELL_ROUTES) and answer 200,
 * whereas a dynamic segment would fall through to 404.html.
 *
 * The last server picked is also remembered, but only to choose one when a
 * link reaches the dashboard without any (the header, the 404 page).
 */
export const GUILD_PARAM = 'guild'

const STORAGE_KEY = 'dashboard-selected-guild'

export function readStoredGuildId(): string | null {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        // Older builds stored the id JSON-encoded.
        return stored ? stored.replace(/^"|"$/g, '') : null
    } catch {
        return null
    }
}

export function storeGuildId(guildId: string) {
    try {
        localStorage.setItem(STORAGE_KEY, guildId)
    } catch {
        // Storage blocked: the URL still carries the selection.
    }
}

/**
 * The server a dashboard page's loader or action works on, or `null` when it
 * has nothing to do.
 *
 * Page loaders run alongside the dashboard route's own, which may be about to
 * redirect: to Discord when signed out, or to a URL naming a server. Waiting
 * for the session here shares that loader's `/auth/me` request and keeps the
 * pages from calling the API, and answering 401, in the meantime.
 */
export async function guildIdForLoader(request: Request): Promise<string | null> {
    const guildId = new URL(request.url).searchParams.get(GUILD_PARAM)

    if (!guildId) {
        return null
    }

    const user = await getDiscordSession().catch(() => null)
    return user ? guildId : null
}

/** `path` for the given server: `/dashboard/settings` -> `/dashboard/settings?guild=123`. */
export function dashboardPath(path: string, guildId: string | null, params?: Record<string, string>): string {
    const search = new URLSearchParams(params)

    if (guildId) {
        search.set(GUILD_PARAM, guildId)
    }

    const query = search.toString()
    return query ? `${path}?${query}` : path
}
