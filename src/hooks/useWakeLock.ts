import { useEffect } from 'react'

/**
 * Keeps the screen awake during an active workout.
 *
 * Progressive enhancement only: where the API is missing or the request is
 * refused, the workout is unaffected.
 */
export function useWakeLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return

    let sentinel: WakeLockSentinel | null = null
    let released = false

    const request = async () => {
      try {
        sentinel = await navigator.wakeLock.request('screen')
      } catch {
        sentinel = null
      }
    }

    // The lock is dropped automatically when the page is hidden, so it has to
    // be taken again on the way back.
    const onVisibilityChange = () => {
      if (!released && document.visibilityState === 'visible') void request()
    }

    void request()
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      released = true
      document.removeEventListener('visibilitychange', onVisibilityChange)
      void sentinel?.release().catch(() => undefined)
    }
  }, [enabled])
}
