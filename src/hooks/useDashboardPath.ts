import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { GUILD_PARAM, dashboardPath } from '../utils/dashboardGuild'

/**
 * Builds dashboard links that keep the selected server: `/dashboard/logs` ->
 * `/dashboard/logs?guild=123`. A link without it still works, but costs a
 * redirect and a second round of loaders.
 */
export function useDashboardPath() {
    const [searchParams] = useSearchParams()
    const guildId = searchParams.get(GUILD_PARAM)

    return useCallback(
        (path: string, params?: Record<string, string>) => dashboardPath(path, guildId, params),
        [guildId],
    )
}
