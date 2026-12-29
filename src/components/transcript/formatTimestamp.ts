const FORMATS: Record<string, Intl.DateTimeFormatOptions> = {
    t: { timeStyle: 'short' },
    T: { timeStyle: 'medium' },
    d: { dateStyle: 'short' },
    D: { dateStyle: 'long' },
    f: { dateStyle: 'long', timeStyle: 'short' },
    F: { dateStyle: 'full', timeStyle: 'short' },
    s: { dateStyle: 'short', timeStyle: 'short' },
    S: { dateStyle: 'short', timeStyle: 'medium' },
}

const RELATIVE_UNITS = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
    ['second', 1],
] as const

/** `<t:123:R>` and the like, with the styles of the Discord client. */
export function formatTimestamp(date: Date, style: string, locale: string): string {
    if (style === 'R') {
        const seconds = Math.round((date.getTime() - Date.now()) / 1_000)
        const [unit, size] = RELATIVE_UNITS.find(([, unitSeconds]) => Math.abs(seconds) >= unitSeconds) ?? RELATIVE_UNITS[5]
        return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(Math.round(seconds / size), unit)
    }

    return new Intl.DateTimeFormat(locale, FORMATS[style] ?? FORMATS.f).format(date)
}
