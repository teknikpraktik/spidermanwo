/**
 * Short synthesised cues. No audio files, so nothing to download and nothing to
 * cache — and no franchise audio anywhere near the product.
 *
 * Cues exist for the start sequence, each completed round, the final ten
 * seconds and the finish. Everything else is silent.
 */
type CueName = 'countdown' | 'go' | 'round' | 'final' | 'complete'

type Tone = {
  frequency: number
  /** Seconds from the start of the cue. */
  at: number
  duration: number
  gain: number
  type?: OscillatorType
  /** Seconds to reach full gain. Longer is softer. */
  attack?: number
}

const DEFAULT_ATTACK = 0.012

const CUES: Record<CueName, Tone[]> = {
  countdown: [{ frequency: 523.25, at: 0, duration: 0.14, gain: 0.5 }],
  go: [
    { frequency: 784, at: 0, duration: 0.5, gain: 0.55 },
    { frequency: 1046.5, at: 0.02, duration: 0.48, gain: 0.4 },
  ],
  // Fires often, so it is short and soft: confirmation, not an alarm. An
  // octave below the other cues and a pure sine, which has no harmonics to
  // make it bright — a low thud rather than a beep.
  round: [
    { frequency: 329.63, at: 0, duration: 0.08, gain: 0.34, type: 'sine', attack: 0.028 },
    { frequency: 493.88, at: 0.07, duration: 0.17, gain: 0.36, type: 'sine', attack: 0.028 },
  ],
  final: [{ frequency: 880, at: 0, duration: 0.11, gain: 0.55, type: 'square' }],
  complete: [
    { frequency: 523.25, at: 0, duration: 0.18, gain: 0.5 },
    { frequency: 659.25, at: 0.16, duration: 0.18, gain: 0.5 },
    { frequency: 1046.5, at: 0.32, duration: 0.8, gain: 0.6 },
  ],
}

type AudioContextConstructor = typeof AudioContext

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null
  const legacy = (window as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext
  return window.AudioContext ?? legacy ?? null
}

let context: AudioContext | null = null

/**
 * Must be called from a user gesture (the START WORKOUT tap) — mobile browsers
 * refuse to produce sound from a context created or resumed anywhere else.
 */
export function unlockAudio(): void {
  try {
    const Constructor = getAudioContextConstructor()
    if (!Constructor) return

    context ??= new Constructor()
    if (context.state === 'suspended') void context.resume()

    // A zero-length silent buffer is the reliable way to mark the context as
    // started on iOS.
    const source = context.createBufferSource()
    source.buffer = context.createBuffer(1, 1, context.sampleRate)
    source.connect(context.destination)
    source.start(0)
  } catch {
    // Audio is an enhancement; the visual countdown carries the same
    // information.
  }
}

export function playCue(cue: CueName, soundEnabled: boolean): void {
  if (!soundEnabled) return

  try {
    if (!context) {
      const Constructor = getAudioContextConstructor()
      if (!Constructor) return
      context = new Constructor()
    }
    if (context.state === 'suspended') void context.resume()

    const startedAt = context.currentTime

    for (const tone of CUES[cue]) {
      const oscillator = context.createOscillator()
      const envelope = context.createGain()
      const toneStart = startedAt + tone.at
      const toneEnd = toneStart + tone.duration

      oscillator.type = tone.type ?? 'triangle'
      oscillator.frequency.setValueAtTime(tone.frequency, toneStart)

      // Exponential attack and release: no clicks at either edge. A slower
      // attack takes the edge off and makes the cue sound softer.
      envelope.gain.setValueAtTime(0.0001, toneStart)
      envelope.gain.exponentialRampToValueAtTime(tone.gain, toneStart + (tone.attack ?? DEFAULT_ATTACK))
      envelope.gain.exponentialRampToValueAtTime(0.0001, toneEnd)

      oscillator.connect(envelope)
      envelope.connect(context.destination)
      oscillator.start(toneStart)
      oscillator.stop(toneEnd + 0.02)
    }
  } catch {
    // See unlockAudio.
  }
}
