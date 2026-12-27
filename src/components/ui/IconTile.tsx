import type { ComponentType, SVGProps } from 'react'

type IconTileProps = {
    Icon: ComponentType<SVGProps<SVGSVGElement>>
    tone?: 'coral' | 'sky'
    size?: 'md' | 'sm'
}

/** Decorative icon on its tinted square. */
export function IconTile({ Icon, tone = 'sky', size = 'md' }: IconTileProps) {
    const toneClassName = tone === 'coral' ? 'bg-coral-tint text-coral' : 'bg-sky-tint text-sky'

    return (
        <span className={`flex shrink-0 items-center justify-center ${size === 'md' ? 'h-12 w-12 rounded-xl' : 'h-9 w-9 rounded-[10px]'} ${toneClassName}`}>
            <Icon className={size === 'md' ? 'h-6 w-6' : 'h-[18px] w-[18px]'} strokeWidth={2} aria-hidden="true" />
        </span>
    )
}
