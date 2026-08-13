import { useCallback, useRef, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ExerciseList } from '../components/ExerciseList'
import { ExerciseStrip } from '../components/ExerciseStrip'
import { WorkoutTimer } from '../components/WorkoutTimer'
import { WebBackdrop } from '../components/WebBackdrop'
import { useWakeLock } from '../hooks/useWakeLock'
import { playCue } from '../lib/audio'
import type { ActiveSession } from '../lib/storage'

type WorkoutPageProps = {
  session: ActiveSession
  soundEnabled: boolean
  onCompleteRound: () => void
  onEndEarly: () => void
  onTimeExpired: () => void
}

/**
 * Two taps within this window count as one round. Short enough that deliberate
 * fast rounds still register, long enough to absorb a bounced tap.
 */
const DOUBLE_TAP_GUARD_MS = 250

export function WorkoutPage({
  session,
  soundEnabled,
  onCompleteRound,
  onEndEarly,
  onTimeExpired,
}: WorkoutPageProps) {
  const [confirmingEnd, setConfirmingEnd] = useState(false)
  const [isFinalCountdown, setIsFinalCountdown] = useState(false)
  const lastTapAt = useRef(0)

  useWakeLock(true)

  const handleRoundComplete = useCallback(() => {
    const now = Date.now()
    if (now - lastTapAt.current < DOUBLE_TAP_GUARD_MS) return
    // No round, and so no cue, once the clock has run out.
    if (now >= Date.parse(session.targetEndAt)) return

    lastTapAt.current = now
    onCompleteRound()
    playCue('round', soundEnabled)
  }, [onCompleteRound, session.targetEndAt, soundEnabled])

  const handleFinalCountdown = useCallback(() => setIsFinalCountdown(true), [])

  const rounds = session.completedRounds

  return (
    <main className={`screen screen--workout ${isFinalCountdown ? 'is-final-countdown' : ''}`}>
      <WebBackdrop corner="top-right" />

      <WorkoutTimer
        targetEndAt={session.targetEndAt}
        soundEnabled={soundEnabled}
        onExpire={onTimeExpired}
        onFinalCountdown={handleFinalCountdown}
      />

      <div className="round-counter">
        <span className="round-counter__value display" key={rounds}>
          {rounds}
        </span>
        <span className="round-counter__label">
          {rounds === 1 ? 'Round complete' : 'Rounds complete'}
        </span>
      </div>

      <ExerciseStrip className="exercise-strip--workout" />

      <ExerciseList className="exercise-list--workout" />

      <div className="workout-actions">
        <button
          type="button"
          className="btn btn--round-complete display"
          onClick={handleRoundComplete}
        >
          Round Complete
        </button>

        <button
          type="button"
          className="btn btn--end-workout"
          onClick={() => setConfirmingEnd(true)}
        >
          End Workout
        </button>
      </div>

      {confirmingEnd ? (
        <ConfirmDialog
          title="End workout?"
          body="Your completed rounds will be saved."
          cancelLabel="Keep going"
          confirmLabel="End workout"
          tone="danger"
          onCancel={() => setConfirmingEnd(false)}
          onConfirm={onEndEarly}
        />
      ) : null}
    </main>
  )
}
