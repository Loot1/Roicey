import type { ComponentType, ReactNode, SVGProps } from 'react'
import { IconTile } from '../ui'

type DashboardStateCardProps = {
    children: ReactNode
    Icon: ComponentType<SVGProps<SVGSVGElement>>
}

/** Stands in for content that is empty or unavailable. */
export function DashboardStateCard({ children, Icon }: DashboardStateCardProps) {
    return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-edge px-6 py-12 text-center text-[15px] text-body">
            <IconTile Icon={Icon} />
            <p className="max-w-[480px]">{children}</p>
        </div>
    )
}
