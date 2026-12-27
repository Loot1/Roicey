import { laneColor } from '../../utils'

type ParticipantAvatarProps = {
    name: string
    avatarUrl: string | null
    /** Position in the recording's participant list, which sets the colour. */
    index: number
    className?: string
}

/** Decorative: the participant's name is always written next to it. */
export function ParticipantAvatar({ name, avatarUrl, index, className = '' }: ParticipantAvatarProps) {
    return (
        <span
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-extrabold uppercase text-[#0B1220] ${className}`}
            style={{ backgroundColor: laneColor(index) }}
        >
            {avatarUrl
                ? <img src={avatarUrl} alt="" loading="lazy" crossOrigin="anonymous" className="h-full w-full object-cover" />
                : name[0] ?? '?'}
        </span>
    )
}
