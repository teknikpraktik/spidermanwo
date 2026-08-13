import { memo, useEffect, useRef, useState } from 'react'
import { playCue } from '../lib/audio'
import { FINAL_COUNTDOWN_SECONDS, formatDuration } from '../lib/workout'

type WorkoutTimerProps = {
  /** Absolute end of the workout. The only source of truth for remaining time. */
  targetEndAt: string
  soundEnabled: boolean
  onExpire: () => void
  onFinalCountdown: () => void
}

const TICK_MS = 200

/**
 * Wall-clock timer.
 *
 * Remaining time is always `targetEndAt - now`, never a decremented counter, so
 * throttled rendering, a backgrounded tab or a skipped frame cannot make the
 * workout longer or shorter than 20 minutes.
 *
 * Kept in its own memoised component so ticking repaints the digits only, not
 * the whole workout screen.
 */
export const WorkoutTimer = memo(function WorkoutTimer({
  targetEndAt,
  soundEnabled,
  onExpire,
  onFinalCountdown,
}: WorkoutTimerProps) {
  const targetMs = Date.parse(targetEndAt)
  const [remainingMs, setRemainingMs] = useState(() => Math.max(0, targetMs - Date.now()))

  // Callbacks are read through a ref so changing them never restarts the tick.
  const handlers = useRef({ onExpire, onFinalCountdown, soundEnabled })
  handlers.current = { onExpire, onFinalCountdown, soundEnabled }

  const cuedSecond = useRef<number | null>(null)
  const announcedFinal = useRef(false)
  const expired = useRef(false)

  useEffect(() => {
    const tick = () => {
      const remaining = Math.max(0, targetMs - Date.now())
      setRemainingMs(remaining)

      const secondsLeft = Math.ceil(remaining / 1000)

      if (secondsLeft <= FINAL_COUNTDOWN_SECONDS && secondsLeft >= 1) {
        if (!announcedFinal.current) {
          announcedFinal.current = true
          handlers.current.onFinalCountdown()
        }
        // One cue per second, and never twice for the same second even if the
        // tick runs several times inside it.
        if (cuedSecond.current !== secondsLeft) {
          cuedSecond.current = secondsLeft
          playCue('final', handlers.current.soundEnabled)
        }
      }

      if (remaining <= 0 && !expired.current) {
        expired.current = true
        handlers.current.onExpire()
      }
    }

    // Recalculate immediately when the app comes back to the foreground, where
    // timers may have been throttled to a crawl.
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') tick()
    }

    tick()
    const interval = setInterval(tick, TICK_MS)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [targetMs])

  const secondsLeft = Math.ceil(remainingMs / 1000)
  const isFinal = secondsLeft <= FINAL_COUNTDOWN_SECONDS

  return (
    <div className={`timer ${isFinal ? 'timer--final' : ''}`}>
      <span className="timer__value display" role="timer" aria-live="off">
        {formatDuration(remainingMs)}
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {isFinal && secondsLeft > 0 ? `${secondsLeft} seconds remaining` : ''}
      </span>
    </div>
  )
})
