import voiceyLogo from '../../assets/images/voicey-logo-96.webp'

/** Voicey's avatar in the Discord previews. Decorative: its name is written next to it. */
export function DiscordAvatar({ className = 'h-9 w-9' }: { className?: string }) {
    return (
        <img src={voiceyLogo} alt="" width={36} height={36} className={`shrink-0 rounded-full bg-chip object-cover ${className}`} />
    )
}
