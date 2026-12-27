const BAR_HEIGHTS = [8, 20, 32, 16, 28, 12, 36, 20, 8, 24, 16, 28, 12, 32, 16, 8, 24, 12, 28, 16, 8, 20, 12, 24, 8, 16]
const PLAYED_BARS = 10

/** Decorative waveform, partly played. */
export function WaveformDecoration() {
    return (
        <svg viewBox="0 0 260 40" className="mt-auto h-10 w-full" aria-hidden="true">
            {BAR_HEIGHTS.map((height, index) => (
                <rect
                    key={index}
                    x={index * 10}
                    y={(40 - height) / 2}
                    width={5}
                    height={height}
                    rx={2}
                    className={index < PLAYED_BARS ? 'fill-coral' : 'fill-edge'}
                />
            ))}
        </svg>
    )
}
