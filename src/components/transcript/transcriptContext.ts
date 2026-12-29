import { createContext, useContext, useEffect, useState } from 'react'
import { downloadTranscriptFile } from '../../api/discordAuth'
import type { DashboardTranscript } from '../../types'

type TranscriptContextValue = {
    transcript: DashboardTranscript
    /** Object URL of a file kept in the archive, or null when it is not in there */
    loadFile: (url: string) => Promise<string> | null
}

export const TranscriptContext = createContext<TranscriptContextValue | null>(null)

export function useTranscript(): TranscriptContextValue {
    const value = useContext(TranscriptContext)
    if (!value) {
        throw new Error('useTranscript must be used inside <DiscordTranscript>.')
    }
    return value
}

/** Loads each file of the archive once, whatever the number of messages that show it. */
export class TranscriptFileStore {
    private readonly objectUrls = new Map<number, Promise<string>>()
    private readonly indexByUrl: Map<string, number>
    private readonly transcript: DashboardTranscript

    constructor(transcript: DashboardTranscript) {
        this.transcript = transcript
        this.indexByUrl = new Map(transcript.files.map((file, index) => [file.url, index]))
    }

    load = (url: string): Promise<string> | null => {
        const index = this.indexByUrl.get(url)
        if (index === undefined) {
            return null
        }

        let objectUrl = this.objectUrls.get(index)
        if (!objectUrl) {
            objectUrl = downloadTranscriptFile(this.transcript.source, index).then((blob) => URL.createObjectURL(blob))
            // A failed download can be tried again
            objectUrl.catch(() => this.objectUrls.delete(index))
            this.objectUrls.set(index, objectUrl)
        }
        return objectUrl
    }

    release = () => {
        for (const objectUrl of this.objectUrls.values()) {
            objectUrl.then(URL.revokeObjectURL, () => undefined)
        }
        this.objectUrls.clear()
    }
}

/**
 * Where to display a file from: the archive, else its original address, which
 * still works for avatars or link previews but expires for attachments.
 * Null while it loads or until `enabled`.
 */
export function useFileSource(url: string | null | undefined, enabled: boolean): string | null {
    const { loadFile } = useTranscript()
    const [loaded, setLoaded] = useState<{ url: string, source: string } | null>(null)

    useEffect(() => {
        if (!url || !enabled) {
            return
        }

        let active = true
        const show = (source: string) => {
            if (active) setLoaded({ url, source })
        }
        Promise.resolve(loadFile(url) ?? url).then(show, () => show(url))

        return () => {
            active = false
        }
    }, [url, enabled, loadFile])

    return loaded && loaded.url === url ? loaded.source : null
}
