/**
 * Voice channel sounds, in the spirit of Discord's. They are synthesized here
 * rather than copied: Discord's own files are not ours to host.
 */

type Note = { frequency: number, at: number, duration: number }

const SOUNDS = {
    join: [
        { frequency: 392, at: 0, duration: 0.16 },
        { frequency: 587.33, at: 0.1, duration: 0.3 },
    ],
    move: [
        { frequency: 440, at: 0, duration: 0.12 },
        { frequency: 659.25, at: 0.08, duration: 0.12 },
        { frequency: 523.25, at: 0.16, duration: 0.28 },
    ],
    leave: [
        { frequency: 587.33, at: 0, duration: 0.16 },
        { frequency: 392, at: 0.1, duration: 0.3 },
    ],
} satisfies Record<string, Note[]>

export type VoiceSound = keyof typeof SOUNDS

const VOLUME = 0.12

let context: AudioContext | null = null

/** The first call must come from a click: browsers keep audio suspended until then. */
export function playVoiceSound(sound: VoiceSound) {
    try {
        context ??= new AudioContext()
        void context.resume().catch(() => undefined)

        for (const { frequency, at, duration } of SOUNDS[sound]) {
            const start = context.currentTime + 0.02 + at
            const oscillator = context.createOscillator()
            const gain = context.createGain()

            oscillator.type = 'triangle'
            oscillator.frequency.value = frequency
            gain.gain.setValueAtTime(0.0001, start)
            gain.gain.exponentialRampToValueAtTime(VOLUME, start + 0.012)
            gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

            oscillator.connect(gain).connect(context.destination)
            oscillator.start(start)
            oscillator.stop(start + duration)
        }
    } catch {
        // No audio on this device: the demo works without it.
    }
}
