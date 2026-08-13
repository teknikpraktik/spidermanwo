/**
 * Small preference and active-session storage.
 *
 * These two values are tiny and must be readable synchronously during the very
 * first render (the sound setting) or a page reload mid-workout (the active
 * session), which is exactly what localStorage is good at. Workout history
 * lives in IndexedDB instead — see `db.ts`.
 */
// Storage identifiers deliberately keep their original spelling: renaming them
// would orphan the history and preferences already saved on a device.
const PREFS_KEY = 'spider-workout.preferences'
const ACTIVE_KEY = 'spider-workout.active-session'

export type Preferences = {
  soundEnabled: boolean
}

export const DEFAULT_PREFERENCES: Preferences = {
  soundEnabled: true,
}

/**
 * The temporary state of a workout in progress, persisted so an accidental
 * refresh does not lose completed rounds. The id is carried through to the
 * saved record, which keeps a repeated finalize idempotent.
 */
export type ActiveSession = {
  id: string
  startedAt: string
  targetEndAt: string
  completedRounds: number
}

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable (private mode, quota). Not worth interrupting
    // a workout over.
  }
}

function removeKey(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Ignore — see writeJson.
  }
}

export function loadPreferences(): Preferences {
  const value = readJson(PREFS_KEY)
  if (typeof value !== 'object' || value === null) return DEFAULT_PREFERENCES

  const { soundEnabled } = value as Record<string, unknown>
  return {
    soundEnabled: typeof soundEnabled === 'boolean' ? soundEnabled : DEFAULT_PREFERENCES.soundEnabled,
  }
}

export function savePreferences(preferences: Preferences): void {
  writeJson(PREFS_KEY, preferences)
}

export function loadActiveSession(): ActiveSession | null {
  const value = readJson(ACTIVE_KEY)
  if (typeof value !== 'object' || value === null) return null

  const { id, startedAt, targetEndAt, completedRounds } = value as Record<string, unknown>
  if (typeof id !== 'string' || id.length === 0) return null
  if (typeof startedAt !== 'string' || Number.isNaN(Date.parse(startedAt))) return null
  if (typeof targetEndAt !== 'string' || Number.isNaN(Date.parse(targetEndAt))) return null
  if (typeof completedRounds !== 'number' || !Number.isFinite(completedRounds)) return null

  return {
    id,
    startedAt,
    targetEndAt,
    completedRounds: Math.max(0, Math.floor(completedRounds)),
  }
}

export function saveActiveSession(session: ActiveSession): void {
  writeJson(ACTIVE_KEY, session)
}

export function clearActiveSession(): void {
  removeKey(ACTIVE_KEY)
}
