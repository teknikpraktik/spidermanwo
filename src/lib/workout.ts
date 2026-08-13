/** The workout is fixed. These constants are the product. */
export const PULL_UPS_PER_ROUND = 5
export const PUSH_UPS_PER_ROUND = 10
export const AIR_SQUATS_PER_ROUND = 15
export const REPS_PER_ROUND = PULL_UPS_PER_ROUND + PUSH_UPS_PER_ROUND + AIR_SQUATS_PER_ROUND

export const WORKOUT_DURATION_SECONDS = 1200
export const WORKOUT_DURATION_MS = WORKOUT_DURATION_SECONDS * 1000

/** Seconds of audible/visual emphasis at the end of the workout. */
export const FINAL_COUNTDOWN_SECONDS = 10

export type WorkoutStatus = 'completed' | 'ended_early'

export type WorkoutRecord = {
  id: string
  startedAt: string
  endedAt: string
  completedRounds: number
  pullUps: number
  pushUps: number
  airSquats: number
  totalReps: number
  plannedDurationSeconds: 1200
  actualDurationSeconds: number
  status: WorkoutStatus
}

/** Rep totals derived from the canonical `completedRounds` value. */
export type RoundTotals = {
  pullUps: number
  pushUps: number
  airSquats: number
  totalReps: number
}

export function totalsForRounds(rounds: number): RoundTotals {
  const safeRounds = Number.isFinite(rounds) && rounds > 0 ? Math.floor(rounds) : 0
  return {
    pullUps: safeRounds * PULL_UPS_PER_ROUND,
    pushUps: safeRounds * PUSH_UPS_PER_ROUND,
    airSquats: safeRounds * AIR_SQUATS_PER_ROUND,
    totalReps: safeRounds * REPS_PER_ROUND,
  }
}

export function buildWorkoutRecord(params: {
  id: string
  startedAt: string
  endedAt: string
  completedRounds: number
  status: WorkoutStatus
}): WorkoutRecord {
  const totals = totalsForRounds(params.completedRounds)
  const elapsedMs = Date.parse(params.endedAt) - Date.parse(params.startedAt)
  const actualDurationSeconds = Math.max(
    0,
    Math.min(WORKOUT_DURATION_SECONDS, Math.round(elapsedMs / 1000)),
  )

  return {
    id: params.id,
    startedAt: params.startedAt,
    endedAt: params.endedAt,
    completedRounds: params.completedRounds,
    ...totals,
    plannedDurationSeconds: WORKOUT_DURATION_SECONDS,
    actualDurationSeconds,
    status: params.status,
  }
}

/**
 * Only a workout that ran the full standard duration is comparable, so only
 * `completed` workouts can establish a Personal Best.
 */
export function personalBestFrom(records: readonly WorkoutRecord[]): number | null {
  let best: number | null = null
  for (const record of records) {
    if (record.status !== 'completed') continue
    if (best === null || record.completedRounds > best) best = record.completedRounds
  }
  return best
}

export function personalBestRecordFrom(records: readonly WorkoutRecord[]): WorkoutRecord | null {
  let best: WorkoutRecord | null = null
  for (const record of records) {
    if (record.status !== 'completed') continue
    if (!best || record.completedRounds > best.completedRounds) best = record
  }
  return best
}

/** `mm:ss`, clamped at zero, always two digits so the timer never reflows. */
export function formatDuration(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatWorkoutDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'UNKNOWN DATE'
  return date
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .toUpperCase()
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}
