import { useEffect, useState } from 'react'
import { getDiscordSession, onAuthChanged } from '../api/discordAuth'
import type { DiscordUser } from '../types'

/** The signed-in visitor, or `null` while unknown, signed out or unreachable. Shares the header's request. */
export function useDiscordUser(): DiscordUser | null {
    const [user, setUser] = useState<DiscordUser | null>(null)

    useEffect(() => {
        let ignore = false

        const load = () => {
            getDiscordSession()
                .catch(() => null)
                .then((sessionUser) => {
                    if (!ignore) {
                        setUser(sessionUser)
                    }
                })
        }

        load()
        const unsubscribe = onAuthChanged(load)

        return () => {
            ignore = true
            unsubscribe()
        }
    }, [])

    return user
}
