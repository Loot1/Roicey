import { ArrowDownTrayIcon, DocumentIcon, PhotoIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import type { TranscriptAttachment, TranscriptMedia as Media } from '../../types'
import { formatSize } from '../../utils'
import { fitImage } from './fitImage'
import { useFileSource, useTranscript } from './transcriptContext'

/** True once the element comes near the screen: a long conversation only loads the files that are looked at. */
function useNearScreen<T extends Element>() {
    const ref = useRef<T | null>(null)
    const [isNear, setIsNear] = useState(false)

    useEffect(() => {
        if (!ref.current) {
            return
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsNear(true)
                observer.disconnect()
            }
        }, { rootMargin: '600px' })
        observer.observe(ref.current)
        return () => observer.disconnect()
    }, [])

    return [ref, isNear] as const
}

/** The address the archive files a media under, see `getMediaUrl` in the bot. */
function useMediaUrl(media: Media): string {
    const { transcript } = useTranscript()
    return media.proxy_url && !transcript.files.some((file) => file.url === media.url) ? media.proxy_url : media.url
}

type FileImageProps = {
    url: string
    alt: string
    className?: string
    style?: CSSProperties
    /** Opens the image in a new tab */
    zoomable?: boolean
}

export function FileImage({ url, alt, className = '', style, zoomable }: FileImageProps) {
    const { t } = useTranslation()
    const [ref, isNear] = useNearScreen<HTMLSpanElement>()
    const source = useFileSource(url, isNear)
    const [failedSource, setFailedSource] = useState<string | null>(null)

    if (source && failedSource === source) {
        return (
            <span className={`dt-missing ${className}`} style={style} title={alt || undefined}>
                <PhotoIcon aria-hidden="true" />
                <span>{t('dashboard.transcriptDetail.fileUnavailable')}</span>
            </span>
        )
    }

    const image = source ? <img src={source} alt={alt} referrerPolicy="no-referrer" onError={() => setFailedSource(source)} /> : null

    return (
        <span ref={ref} className={`dt-image ${className}`} style={style}>
            {image && zoomable ? <a href={source!} target="_blank" rel="noreferrer noopener">{image}</a> : image}
        </span>
    )
}

export function MediaImage({ media, ...props }: Omit<FileImageProps, 'url'> & { media: Media }) {
    return <FileImage url={useMediaUrl(media)} {...props} />
}

export function FileVideo({ url, label, style }: { url: string, label: string, style?: CSSProperties }) {
    const [ref, isNear] = useNearScreen<HTMLVideoElement>()
    const source = useFileSource(url, isNear)

    return <video ref={ref} className="dt-video" src={source ?? undefined} aria-label={label} style={style} controls preload="metadata" />
}

export function MediaVideo({ media, ...props }: { media: Media, label: string, style?: CSSProperties }) {
    return <FileVideo url={useMediaUrl(media)} {...props} />
}

function FileCard({ name, size, url, contentType }: { name: string, size: number, url: string, contentType: string | null }) {
    const { t, i18n } = useTranslation()
    const { loadFile, transcript } = useTranscript()
    const [failed, setFailed] = useState(false)
    const [ref, isNear] = useNearScreen<HTMLDivElement>()
    const isAudio = contentType?.startsWith('audio/') ?? false
    const audioSource = useFileSource(url, isNear && isAudio)
    const isArchived = transcript.files.some((file) => file.url === url)

    const download = async () => {
        try {
            const objectUrl = await loadFile(url)
            if (!objectUrl) return
            const anchor = document.createElement('a')
            anchor.href = objectUrl
            anchor.download = name
            anchor.click()
        } catch {
            setFailed(true)
        }
    }

    return (
        <div ref={ref} className="dt-file">
            <div className="dt-file-row">
                <DocumentIcon className="dt-file-icon" aria-hidden="true" />
                <div className="dt-file-text">
                    <span className="dt-file-name">{name}</span>
                    <span className="dt-file-size">
                        {isArchived && !failed ? formatSize(size, i18n.language) : t('dashboard.transcriptDetail.fileUnavailable')}
                    </span>
                </div>
                {isArchived ? (
                    <button type="button" className="dt-file-download" onClick={() => { void download() }} aria-label={t('dashboard.transcriptDetail.downloadFile', { name })}>
                        <ArrowDownTrayIcon aria-hidden="true" />
                    </button>
                ) : null}
            </div>
            {isAudio && isArchived ? <audio src={audioSource ?? undefined} aria-label={name} controls preload="metadata" /> : null}
        </div>
    )
}

/** Hides its content until it is clicked. */
export function SpoilerBox({ spoiler, children }: { spoiler: boolean | undefined, children: React.ReactNode }) {
    const { t } = useTranslation()
    const [revealed, setRevealed] = useState(false)

    if (!spoiler || revealed) {
        return children
    }

    return (
        <div className="dt-spoiler-box">
            <div inert>{children}</div>
            <button type="button" onClick={() => setRevealed(true)}>{t('dashboard.transcriptDetail.spoiler')}</button>
        </div>
    )
}

export function Attachments({ attachments }: { attachments: TranscriptAttachment[] }) {
    const isImage = ({ contentType, width }: TranscriptAttachment) => Boolean(width && contentType?.startsWith('image/') && contentType !== 'image/svg+xml')
    const images = attachments.filter(isImage)
    const others = attachments.filter((attachment) => !isImage(attachment))

    return (
        <>
            {images.length === 1 ? (
                <SpoilerBox spoiler={images[0].spoiler}>
                    <FileImage url={images[0].url} alt={images[0].description ?? images[0].name} style={fitImage(images[0].width, images[0].height, 550, 350)} zoomable />
                </SpoilerBox>
            ) : null}
            {images.length > 1 ? (
                <div className="dt-gallery" data-count={Math.min(images.length, 10)}>
                    {images.map((image) => (
                        <SpoilerBox key={image.id} spoiler={image.spoiler}>
                            <FileImage url={image.url} alt={image.description ?? image.name} zoomable />
                        </SpoilerBox>
                    ))}
                </div>
            ) : null}
            {others.map((attachment) => (
                <SpoilerBox key={attachment.id} spoiler={attachment.spoiler}>
                    {attachment.contentType?.startsWith('video/')
                        ? <FileVideo url={attachment.url} label={attachment.name} style={fitImage(attachment.width, attachment.height, 550, 350)} />
                        : <FileCard {...attachment} />}
                </SpoilerBox>
            ))}
        </>
    )
}

/** File component of a V2 message. Its address is Discord's own, never a proxy. */
export function ComponentFile({ media, name, size }: { media: Media, name: string | undefined, size: number | undefined }) {
    const fallbackName = media.url.split('?')[0].split('/').pop() ?? ''
    return <FileCard url={media.url} name={name ?? fallbackName} size={size ?? 0} contentType={media.content_type ?? null} />
}
