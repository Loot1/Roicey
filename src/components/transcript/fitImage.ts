import type { CSSProperties } from 'react'

/** Keeps the ratio of the image before it loads, so that the conversation does not jump. */
export function fitImage(width: number | null | undefined, height: number | null | undefined, maxWidth: number, maxHeight: number): CSSProperties {
    if (!width || !height) {
        return { maxWidth, maxHeight }
    }
    const scale = Math.min(1, maxWidth / width, maxHeight / height)
    return { width: Math.round(width * scale), aspectRatio: `${width} / ${height}` }
}
