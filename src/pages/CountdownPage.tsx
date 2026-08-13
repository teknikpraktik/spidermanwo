import { useEffect, useRef, useState } from 'react'
import { playCue } from '../lib/audio'
import { WebBackdrop } from '../components/WebBackdrop'

const STEPS = ['3', '2', '1', 'GO!'] as const
const STEP_MS = 1000
/** GO! is held briefly, then the workout timer starts. */
const GO_MS = 700

type CountdownPageProps = {
  soundEnabled: boolean
  onFinished: () => void
}

/**
 * The pre-workout sequence. It is deliberately outside the 20 minutes: timing
 * only starts when `onFinished` fires.
 */
export function CountdownPage({ soundEnabled, onFinished }: CountdownPageProps) {
  const [step, setStep] = useState(0)
  const cuedStep = useRef(-1)

  useEffect(() => {
    const isGo = step === STEPS.length - 1

    // Sound and visuals land together, and each step is cued exactly once.
    if (cuedStep.current !== step) {
      cuedStep.current = step
      playCue(isGo ? 'go' : 'countdown', soundEnabled)
    }

    const timeout = setTimeout(
      () => {
        if (isGo) onFinished()
        else setStep((current) => current + 1)
      },
      isGo ? GO_MS : STEP_MS,
    )

    return () => clearTimeout(timeout)
  }, [step, soundEnabled, onFinished])

  const label = STEPS[step]

  return (
    <main className="screen screen--countdown">
      <WebBackdrop />
      <p className="countdown__eyebrow">Get ready</p>
      <p
        className={`countdown__value display ${label === 'GO!' ? 'is-go' : ''}`}
        key={label}
        role="status"
        aria-live="assertive"
      >
        {label}
      </p>
    </main>
  )
}
