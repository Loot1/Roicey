import { ArrowTopRightOnSquareIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import type { TranscriptComponent } from '../../types'
import { DiscordMarkdown, Emoji } from './DiscordMarkdown'
import { ComponentFile, MediaImage, MediaVideo, SpoilerBox } from './TranscriptMedia'
import { fitImage } from './fitImage'

/** Component types of the Discord API. */
const TYPE = {
    ACTION_ROW: 1,
    BUTTON: 2,
    STRING_SELECT: 3,
    USER_SELECT: 5,
    ROLE_SELECT: 6,
    MENTIONABLE_SELECT: 7,
    CHANNEL_SELECT: 8,
    SECTION: 9,
    TEXT_DISPLAY: 10,
    THUMBNAIL: 11,
    MEDIA_GALLERY: 12,
    FILE: 13,
    SEPARATOR: 14,
    CONTAINER: 17,
} as const

const BUTTON_STYLES: Record<number, string> = { 1: 'primary', 2: 'secondary', 3: 'success', 4: 'danger', 5: 'secondary', 6: 'primary' }

/** Buttons only show what was there: except for links, there is nothing left to click. */
function Button({ component }: { component: TranscriptComponent }) {
    const className = `dt-button dt-button-${BUTTON_STYLES[component.style ?? 2] ?? 'secondary'} ${component.disabled ? 'dt-disabled' : ''}`
    const content = (
        <>
            {component.emoji ? <Emoji emoji={component.emoji} className="dt-button-emoji" /> : null}
            {component.label ? <span>{component.label}</span> : null}
        </>
    )

    return component.url && /^(?:https?|discord):\/\//i.test(component.url) && !component.disabled
        ? <a className={className} href={component.url} target="_blank" rel="noreferrer noopener">{content}<ArrowTopRightOnSquareIcon className="dt-button-link" aria-hidden="true" /></a>
        : <span className={className}>{content}</span>
}

function SelectMenu({ component }: { component: TranscriptComponent }) {
    const { t } = useTranslation()
    const selected = component.options?.filter((option) => option.default) ?? []

    return (
        <div className={`dt-select ${component.disabled ? 'dt-disabled' : ''}`}>
            {selected.length > 0
                ? <span>{selected.map((option) => option.label).join(', ')}</span>
                : <span className="dt-select-placeholder">{component.placeholder ?? t('dashboard.transcriptDetail.selectPlaceholder')}</span>}
            <ChevronDownIcon aria-hidden="true" />
        </div>
    )
}

function MediaGallery({ items }: { items: NonNullable<TranscriptComponent['items']> }) {
    return (
        <div className="dt-gallery" data-count={Math.min(items.length, 10)}>
            {items.map(({ media, description, spoiler }, index) => {
                const style = items.length === 1 ? fitImage(media.width, media.height, 550, 350) : undefined
                return (
                    <SpoilerBox key={index} spoiler={spoiler}>
                        {media.content_type?.startsWith('video/')
                            ? <MediaVideo media={media} label={description ?? ''} style={style} />
                            : <MediaImage media={media} alt={description ?? ''} style={style} zoomable />}
                    </SpoilerBox>
                )
            })}
        </div>
    )
}

function DiscordComponent({ component }: { component: TranscriptComponent }) {
    const { t } = useTranslation()

    switch (component.type) {
        case TYPE.ACTION_ROW:
            return <div className="dt-action-row"><DiscordComponents components={component.components} /></div>
        case TYPE.BUTTON:
            return <Button component={component} />
        case TYPE.STRING_SELECT:
        case TYPE.USER_SELECT:
        case TYPE.ROLE_SELECT:
        case TYPE.MENTIONABLE_SELECT:
        case TYPE.CHANNEL_SELECT:
            return <SelectMenu component={component} />
        case TYPE.SECTION:
            return (
                <div className="dt-section">
                    <div className="dt-section-text"><DiscordComponents components={component.components} /></div>
                    {component.accessory ? <DiscordComponent component={component.accessory} /> : null}
                </div>
            )
        case TYPE.TEXT_DISPLAY:
            return <DiscordMarkdown text={component.content ?? ''} />
        case TYPE.THUMBNAIL:
            return component.media
                ? <SpoilerBox spoiler={component.spoiler}><MediaImage media={component.media} alt={component.description ?? ''} className="dt-thumbnail" zoomable /></SpoilerBox>
                : null
        case TYPE.MEDIA_GALLERY:
            return <MediaGallery items={component.items ?? []} />
        case TYPE.FILE:
            return component.file
                ? <SpoilerBox spoiler={component.spoiler}><ComponentFile media={component.file} name={component.name} size={component.size} /></SpoilerBox>
                : null
        case TYPE.SEPARATOR:
            return <div role="presentation" className={`dt-separator ${component.divider === false ? '' : 'dt-separator-line'} ${component.spacing === 2 ? 'dt-separator-large' : ''}`} />
        case TYPE.CONTAINER:
            return (
                <SpoilerBox spoiler={component.spoiler}>
                    <div className="dt-container" style={typeof component.accent_color === 'number' ? { borderLeft: `4px solid #${component.accent_color.toString(16).padStart(6, '0')}` } : undefined}>
                        <DiscordComponents components={component.components} />
                    </div>
                </SpoilerBox>
            )
        default:
            // A type Discord added since: show what it holds rather than nothing
            return component.components
                ? <DiscordComponents components={component.components} />
                : <span className="dt-subtext">{t('dashboard.transcriptDetail.unsupportedComponent')}</span>
    }
}

export function DiscordComponents({ components = [] }: { components?: TranscriptComponent[] }) {
    return components.map((component, index) => <DiscordComponent key={index} component={component} />)
}
