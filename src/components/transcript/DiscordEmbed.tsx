import { useTranslation } from 'react-i18next'
import type { TranscriptEmbed, TranscriptMedia } from '../../types'
import { DiscordMarkdown } from './DiscordMarkdown'
import { fitImage } from './fitImage'
import { formatTimestamp } from './formatTimestamp'
import { FileImage, MediaImage, MediaVideo } from './TranscriptMedia'

const toHexColor = (color: number) => `#${color.toString(16).padStart(6, '0')}`
const isWebUrl = (url: string | undefined): url is string => /^https?:\/\//i.test(url ?? '')

function MaybeLink({ url, children }: { url: string | undefined, children: React.ReactNode }) {
    return isWebUrl(url) ? <a href={url} target="_blank" rel="noreferrer noopener">{children}</a> : children
}

/** Three inline fields share a row, two take half of it each, any other takes the whole of it. */
function fieldColumns(fields: NonNullable<TranscriptEmbed['fields']>): string[] {
    const columns: string[] = []
    for (let index = 0; index < fields.length;) {
        let count = 0
        while (count < 3 && fields[index + count]?.inline) count += 1
        if (count < 2) {
            columns.push('1 / 13')
            index += 1
            continue
        }
        const span = 12 / count
        for (let position = 0; position < count; position += 1) {
            columns.push(`${position * span + 1} / ${(position + 1) * span + 1}`)
        }
        index += count
    }
    return columns
}

export function DiscordEmbed({ embed }: { embed: TranscriptEmbed }) {
    const { i18n } = useTranslation()

    // A lone image or GIF is shown as such, without a frame
    if (embed.type === 'gifv' && embed.video?.url) {
        return <MediaVideo media={embed.video as TranscriptMedia} label={embed.title ?? 'GIF'} style={fitImage(embed.video.width, embed.video.height, 400, 300)} />
    }
    const preview = embed.image ?? embed.thumbnail
    if (embed.type === 'image' && preview) {
        return <MediaImage media={preview} alt="" style={fitImage(preview.width, preview.height, 400, 300)} zoomable />
    }

    // Videos and articles show their preview large, other embeds in the corner
    const largeImage = embed.image ?? (embed.type === 'video' || embed.type === 'article' ? embed.thumbnail : undefined)
    const thumbnail = embed.thumbnail === largeImage ? undefined : embed.thumbnail
    const fields = embed.fields ?? []
    const columns = fieldColumns(fields)
    const authorIcon = embed.author?.proxy_icon_url ?? embed.author?.icon_url
    const footerIcon = embed.footer?.proxy_icon_url ?? embed.footer?.icon_url
    const footerText = [embed.footer?.text, embed.timestamp ? formatTimestamp(new Date(embed.timestamp), 's', i18n.language) : null].filter(Boolean).join(' • ')

    return (
        <div className="dt-embed" style={embed.color ? { borderLeftColor: toHexColor(embed.color) } : undefined}>
            <div className="dt-embed-body">
                {embed.provider?.name ? <div className="dt-embed-provider">{embed.provider.name}</div> : null}
                {embed.author ? (
                    <div className="dt-embed-author">
                        {authorIcon ? <FileImage url={authorIcon} alt="" className="dt-embed-author-icon" /> : null}
                        <MaybeLink url={embed.author.url}>{embed.author.name}</MaybeLink>
                    </div>
                ) : null}
                {embed.title ? <div className="dt-embed-title"><MaybeLink url={embed.url}><DiscordMarkdown text={embed.title} /></MaybeLink></div> : null}
                {embed.description ? <DiscordMarkdown text={embed.description} className="dt-embed-description" /> : null}
                {fields.length > 0 ? (
                    <div className="dt-embed-fields">
                        {fields.map((field, index) => (
                            <div key={index} style={{ gridColumn: columns[index] }}>
                                <DiscordMarkdown text={field.name} className="dt-embed-field-name" />
                                <DiscordMarkdown text={field.value} />
                            </div>
                        ))}
                    </div>
                ) : null}
            </div>
            {thumbnail ? <MediaImage media={thumbnail} alt="" className="dt-embed-thumbnail" style={fitImage(thumbnail.width, thumbnail.height, 80, 80)} zoomable /> : null}
            {largeImage ? <MediaImage media={largeImage} alt="" className="dt-embed-image" style={fitImage(largeImage.width, largeImage.height, 400, 300)} zoomable /> : null}
            {footerText ? (
                <div className="dt-embed-footer">
                    {footerIcon ? <FileImage url={footerIcon} alt="" className="dt-embed-footer-icon" /> : null}
                    <span>{footerText}</span>
                </div>
            ) : null}
        </div>
    )
}
