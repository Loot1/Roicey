import { Fragment, memo, useEffect, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { DashboardTranscript, TranscriptMessage, TranscriptMessageBody } from '../../types'
import { DiscordComponents } from './DiscordComponents'
import { DiscordEmbed } from './DiscordEmbed'
import { DiscordMarkdown, Emoji, UserAvatar } from './DiscordMarkdown'
import { formatTimestamp } from './formatTimestamp'
import { Attachments, FileImage } from './TranscriptMedia'
import { TranscriptContext, TranscriptFileStore, useTranscript } from './transcriptContext'
import './transcript.css'

/** Beyond this delay, Discord repeats the author above the message. */
const GROUP_MAX_GAP_MS = 7 * 60_000
const FLAG_COMPONENTS_V2 = 1 << 15
const MESSAGE_TYPE = { DEFAULT: 0, PINNED: 6, REPLY: 19, COMMAND: 20, CONTEXT_COMMAND: 23 } as const
const CONVERSATION_TYPES: readonly number[] = [MESSAGE_TYPE.DEFAULT, MESSAGE_TYPE.REPLY, MESSAGE_TYPE.COMMAND, MESSAGE_TYPE.CONTEXT_COMMAND]

const isSameDay = (a: string, b: string) => new Date(a).toDateString() === new Date(b).toDateString()

function startsGroup(message: TranscriptMessage, previous: TranscriptMessage | undefined): boolean {
    return !previous
        || previous.authorId !== message.authorId
        || message.reply !== null
        || message.command !== null
        || !CONVERSATION_TYPES.includes(message.type)
        || !CONVERSATION_TYPES.includes(previous.type)
        || !isSameDay(previous.createdAt, message.createdAt)
        || new Date(message.createdAt).getTime() - new Date(previous.createdAt).getTime() > GROUP_MAX_GAP_MS
}

function AuthorName({ userId, small }: { userId: string | null, small?: boolean }) {
    const { transcript } = useTranscript()
    const { t } = useTranslation()
    const user = userId ? transcript.users[userId] : undefined

    return (
        <>
            {small && user?.bot ? <BotTag verified={user.verifiedBot} /> : null}
            <span className="dt-author" style={user?.color ? { color: user.color } : undefined} title={user?.username}>
                {user?.displayName ?? t('dashboard.transcriptDetail.unknownUser')}
            </span>
            {!small && user?.bot ? <BotTag verified={user.verifiedBot} /> : null}
        </>
    )
}

function BotTag({ verified }: { verified: boolean }) {
    return (
        <span className="dt-tag">
            {verified ? <svg viewBox="0 0 16 15.2" aria-hidden="true"><path d="M7.4 11.17 4 8.62 5 7.26l2 1.53L10.64 4l1.36 1Z" fill="currentColor" /></svg> : null}
            APP
        </span>
    )
}

function MessageBody({ body, editedMark }: { body: TranscriptMessageBody, editedMark?: ReactNode }) {
    const isComponentsV2 = (body.flags & FLAG_COMPONENTS_V2) !== 0
    // A lone GIF or image link is replaced by what it points to
    const [embed] = body.embeds
    const isMediaLink = body.embeds.length === 1 && (embed.type === 'gifv' || embed.type === 'image') && body.content.trim() === embed.url

    const showsText = body.content !== '' && !isMediaLink

    return (
        <>
            {showsText ? <DiscordMarkdown text={body.content} suffix={editedMark ? <>{' '}{editedMark}</> : null} /> : null}
            {/* In a Components V2 message, attachments only show where a component uses them */}
            {isComponentsV2 ? null : <Attachments attachments={body.attachments} />}
            {body.embeds.map((embed, index) => <DiscordEmbed key={index} embed={embed} />)}
            {body.stickers.map((sticker) => sticker.url
                ? <FileImage key={sticker.id} url={sticker.url} alt={sticker.name} className="dt-sticker" />
                : <span key={sticker.id} className="dt-subtext">{sticker.name}</span>)}
            <DiscordComponents components={body.components} />
            {showsText ? null : editedMark}
        </>
    )
}

function Poll({ poll }: { poll: NonNullable<TranscriptMessage['poll']> }) {
    const { t } = useTranslation()
    const total = poll.answers.reduce((sum, answer) => sum + answer.votes, 0)

    return (
        <div className="dt-poll">
            <strong>{poll.question}</strong>
            {poll.answers.map((answer, index) => {
                const percentage = total > 0 ? Math.round((answer.votes / total) * 100) : 0
                return (
                    <div key={index} className="dt-poll-answer">
                        <span className="dt-poll-bar" style={{ width: `${percentage}%` }} />
                        {answer.emoji ? <Emoji emoji={answer.emoji} /> : null}
                        <span>{answer.text}</span>
                        <span className="dt-poll-votes">{t('dashboard.transcriptDetail.votes', { count: answer.votes })} · {percentage}%</span>
                    </div>
                )
            })}
        </div>
    )
}

function ReplyPreview({ reply }: { reply: NonNullable<TranscriptMessage['reply']> }) {
    const { transcript } = useTranscript()
    const { t } = useTranslation()

    if (!reply.authorId) {
        return <div className="dt-reply"><em>{t('dashboard.transcriptDetail.replyUnavailable')}</em></div>
    }

    return (
        <a className="dt-reply" href={`#message-${reply.messageId}`} title={transcript.users[reply.authorId]?.username}>
            <UserAvatar userId={reply.authorId} className="dt-reply-avatar" />
            <AuthorName userId={reply.authorId} small />
            {reply.content
                ? <DiscordMarkdown text={reply.content.split('\n')[0]} className="dt-reply-text" />
                : <em>{t('dashboard.transcriptDetail.replyAttachment')}</em>}
        </a>
    )
}

const Message = memo(function Message({ message, isGroupStart }: { message: TranscriptMessage, isGroupStart: boolean }) {
    const { t, i18n } = useTranslation()
    const date = new Date(message.createdAt)
    const fullDate = formatTimestamp(date, 'F', i18n.language)

    if (!CONVERSATION_TYPES.includes(message.type)) {
        return (
            <li id={`message-${message.id}`} className="dt-message dt-system dt-group-start">
                <div className="dt-content">
                    <AuthorName userId={message.authorId} />{' '}
                    {message.type === MESSAGE_TYPE.PINNED ? t('dashboard.transcriptDetail.pinned') : message.content || t('dashboard.transcriptDetail.systemMessage')}{' '}
                    <time className="dt-date" dateTime={message.createdAt} title={fullDate}>{formatTimestamp(date, 's', i18n.language)}</time>
                </div>
            </li>
        )
    }

    const editedMark = message.editedAt
        ? <span className="dt-edited" title={formatTimestamp(new Date(message.editedAt), 'F', i18n.language)}>{t('dashboard.transcriptDetail.edited')}</span>
        : null

    return (
        <li id={`message-${message.id}`} className={`dt-message ${isGroupStart ? 'dt-group-start' : ''}`}>
            {message.reply ? <ReplyPreview reply={message.reply} /> : null}
            {message.command ? (
                <div className="dt-reply">
                    <UserAvatar userId={message.command.userId} className="dt-reply-avatar" />
                    <AuthorName userId={message.command.userId} small />
                    <span>{t('dashboard.transcriptDetail.usedCommand')}</span>
                    <span className="dt-mention">{message.command.name}</span>
                </div>
            ) : null}
            {isGroupStart
                ? <UserAvatar userId={message.authorId} className="dt-avatar" />
                : <time className="dt-side-date" dateTime={message.createdAt} title={fullDate}>{formatTimestamp(date, 't', i18n.language)}</time>}
            <div className="dt-content">
                {isGroupStart ? (
                    <div className="dt-header">
                        <AuthorName userId={message.authorId} />
                        <time className="dt-date" dateTime={message.createdAt} title={fullDate}>{formatTimestamp(date, 's', i18n.language)}</time>
                    </div>
                ) : null}
                <MessageBody body={message} editedMark={editedMark} />
                {message.forwarded.map((body, index) => (
                    <div key={index} className="dt-forwarded">
                        <em className="dt-subtext">{t('dashboard.transcriptDetail.forwarded')}</em>
                        <MessageBody body={body} />
                    </div>
                ))}
                {message.poll ? <Poll poll={message.poll} /> : null}
                {message.reactions.length > 0 ? (
                    <div className="dt-reactions">
                        {message.reactions.map(({ emoji, count }, index) => <span key={index} className="dt-reaction"><Emoji emoji={emoji} />{count}</span>)}
                    </div>
                ) : null}
            </div>
        </li>
    )
})

/** The conversation as Discord shows it, on the colours of the dashboard. */
export function DiscordTranscript({ transcript }: { transcript: DashboardTranscript }) {
    const { i18n } = useTranslation()
    const store = useMemo(() => new TranscriptFileStore(transcript), [transcript])
    const context = useMemo(() => ({ transcript, loadFile: store.load }), [transcript, store])

    useEffect(() => store.release, [store])

    return (
        <TranscriptContext.Provider value={context}>
            <ol className="dt-transcript">
                {transcript.messages.map((message, index) => {
                    const previous = transcript.messages[index - 1]
                    return (
                        <Fragment key={message.id}>
                            {!previous || !isSameDay(previous.createdAt, message.createdAt)
                                ? <li className="dt-day"><span>{formatTimestamp(new Date(message.createdAt), 'D', i18n.language)}</span></li>
                                : null}
                            <Message message={message} isGroupStart={startsGroup(message, previous)} />
                        </Fragment>
                    )
                })}
            </ol>
        </TranscriptContext.Provider>
    )
}
