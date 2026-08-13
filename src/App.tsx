import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from './lib/router'
import {
  clearActiveSession,
  loadActiveSession,
  loadPreferences,
  saveActiveSession,
  savePreferences,
  type ActiveSession,
  type Preferences,
} from './lib/storage'
import { getWorkouts, saveWorkout } from './lib/db'
import {
  buildWorkoutRecord,
  createId,
  personalBestFrom,
  WORKOUT_DURATION_MS,
  type WorkoutRecord,
  type WorkoutStatus,
} from './lib/workout'
import { playCue, unlockAudio } from './lib/audio'
import { HomePage } from './pages/HomePage'
import { CountdownPage } from './pages/CountdownPage'
import { WorkoutPage } from './pages/WorkoutPage'
import { ResultsPage } from './pages/ResultsPage'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'

/**
 * idle      — no workout in progress
 * countdown — 3, 2, 1, GO! (not part of the 20 minutes)
 * active    — the workout is being timed
 */
type Phase = 'idle' | 'countdown' | 'active'

export type ResultState = {
  record: WorkoutRecord
  /** Saving to IndexedDB must never block the result from being shown. */
  saveState: 'saving' | 'saved' | 'failed'
  isNewPersonalBest: boolean
}

export default function App() {
  const { route, navigate } = useRouter()
  const [phase, setPhase] = useState<Phase>('idle')
  const [session, setSession] = useState<ActiveSession | null>(null)
  const [result, setResult] = useState<ResultState | null>(null)
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences)

  const finalizing = useRef(false)
  const soundEnabled = preferences.soundEnabled

  // Latest values, read from callbacks that must stay referentially stable so
  // the workout timer is never torn down and restarted mid-workout.
  const sessionRef = useRef<ActiveSession | null>(null)
  const soundRef = useRef(soundEnabled)
  useEffect(() => {
    sessionRef.current = session
    soundRef.current = soundEnabled
  }, [session, soundEnabled])

  /**
   * The single exit from a workout. Completed rounds are preserved, the
   * temporary session is dropped, and the record is written under the session
   * id so a repeated finalize can only ever overwrite the same row.
   */
  const finalizeWorkout = useCallback(
    async (
      activeSession: ActiveSession,
      status: WorkoutStatus,
      endedAtMs: number,
      options?: { playCompletionCue?: boolean },
    ) => {
      if (finalizing.current) return
      finalizing.current = true

      const record = buildWorkoutRecord({
        id: activeSession.id,
        startedAt: activeSession.startedAt,
        endedAt: new Date(endedAtMs).toISOString(),
        completedRounds: activeSession.completedRounds,
        status,
      })

      if (options?.playCompletionCue) playCue('complete', soundRef.current)

      // Everything below the first await must be synchronous, so the workout
      // screen is replaced by the result in a single render.
      clearActiveSession()
      setResult({ record, saveState: 'saving', isNewPersonalBest: false })
      setSession(null)
      setPhase('idle')
      navigate('/results')

      try {
        const existing = await getWorkouts()
        const previousBest = personalBestFrom(existing.filter((item) => item.id !== record.id))
        await saveWorkout(record)

        const isNewPersonalBest =
          record.status === 'completed' &&
          record.completedRounds > 0 &&
          (previousBest === null || record.completedRounds > previousBest)

        setResult((current) =>
          current && current.record.id === record.id
            ? { ...current, saveState: 'saved', isNewPersonalBest }
            : current,
        )
      } catch {
        setResult((current) =>
          current && current.record.id === record.id
            ? { ...current, saveState: 'failed', isNewPersonalBest: false }
            : current,
        )
      } finally {
        finalizing.current = false
      }
    },
    [navigate],
  )

  // Recover from a reload during a workout. Runs once, on mount.
  useEffect(() => {
    const restored = loadActiveSession()
    if (!restored) return

    if (Date.parse(restored.targetEndAt) > Date.now()) {
      setSession(restored)
      setPhase('active')
      navigate('/workout', { replace: true })
    } else {
      // The workout ran out while the app was closed: finish it where it
      // actually ended, without extending it and without a late cue.
      void finalizeWorkout(restored, 'completed', Date.parse(restored.targetEndAt))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount only
  }, [])

  // Keep the URL and the workout state consistent, in both directions. This is
  // what suppresses navigation away from an active workout.
  useEffect(() => {
    const workoutRunning = phase === 'countdown' || phase === 'active'

    if (workoutRunning && route !== '/workout') navigate('/workout', { replace: true })
    else if (!workoutRunning && route === '/workout') navigate('/', { replace: true })
    else if (route === '/results' && !result) navigate('/', { replace: true })
  }, [phase, route, result, navigate])

  const startWorkout = useCallback(() => {
    if (phase !== 'idle') return
    // This tap is the user gesture that unlocks audio on mobile.
    unlockAudio()
    setResult(null)
    setPhase('countdown')
    navigate('/workout')
  }, [navigate, phase])

  /** Called on GO!: the 20 minutes start here, from a single timestamp. */
  const beginTiming = useCallback(() => {
    const startedAtMs = Date.now()
    const next: ActiveSession = {
      id: createId(),
      startedAt: new Date(startedAtMs).toISOString(),
      targetEndAt: new Date(startedAtMs + WORKOUT_DURATION_MS).toISOString(),
      completedRounds: 0,
    }

    saveActiveSession(next)
    setSession(next)
    setPhase('active')
  }, [])

  const completeRound = useCallback(() => {
    setSession((current) => {
      if (!current) return current
      // No rounds after the clock runs out.
      if (Date.now() >= Date.parse(current.targetEndAt)) return current

      const next = { ...current, completedRounds: current.completedRounds + 1 }
      saveActiveSession(next)
      return next
    })
  }, [])

  const endWorkoutEarly = useCallback(() => {
    const current = sessionRef.current
    if (!current) return
    void finalizeWorkout(current, 'ended_early', Date.now())
  }, [finalizeWorkout])

  const completeWorkout = useCallback(() => {
    const current = sessionRef.current
    if (!current) return
    // The workout ends at its planned end time, not at the moment the tick
    // happened to notice.
    void finalizeWorkout(current, 'completed', Date.parse(current.targetEndAt), {
      playCompletionCue: true,
    })
  }, [finalizeWorkout])

  const updatePreferences = useCallback((next: Preferences) => {
    setPreferences(next)
    savePreferences(next)
  }, [])

  if (route === '/workout') {
    if (phase === 'countdown') {
      return <CountdownPage soundEnabled={soundEnabled} onFinished={beginTiming} />
    }
    if (phase === 'active' && session) {
      return (
        <WorkoutPage
          session={session}
          soundEnabled={soundEnabled}
          onCompleteRound={completeRound}
          onEndEarly={endWorkoutEarly}
          onTimeExpired={completeWorkout}
        />
      )
    }
    return null
  }

  if (route === '/results') {
    return result ? <ResultsPage result={result} navigate={navigate} /> : null
  }

  if (route === '/history') return <HistoryPage navigate={navigate} />

  if (route === '/settings') {
    return (
      <SettingsPage
        preferences={preferences}
        onChangePreferences={updatePreferences}
        navigate={navigate}
      />
    )
  }

  return <HomePage onStart={startWorkout} navigate={navigate} />
}
