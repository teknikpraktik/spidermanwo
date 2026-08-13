import airSquat from '../assets/exercises/air-squat.png'
import pullUp from '../assets/exercises/pull-up.png'
import pushUp from '../assets/exercises/push-up.png'
import panels from '../assets/exercises/panels.json'

/**
 * The exercise drawings: one spider, three positions, cut from the original
 * artwork in `art/spider-exercises.png` by `scripts/prepare-exercise-art.mjs`.
 *
 * All three are exported at the same scale, and `panels.json` carries their
 * intrinsic sizes so a row of them keeps the proportions of the drawing.
 */
export type ExerciseName = 'pull-up' | 'push-up' | 'air-squat'

const SOURCES: Record<ExerciseName, string> = {
  'pull-up': pullUp,
  'push-up': pushUp,
  'air-squat': airSquat,
}

const ALT_TEXT: Record<ExerciseName, string> = {
  'pull-up': 'A spider hanging from a pull up bar',
  'push-up': 'A spider at the bottom of a push up',
  'air-squat': 'A spider in a squat, arms reaching forward',
}

export const PANEL_SIZES: Record<ExerciseName, { width: number; height: number }> = panels

type ExerciseFigureProps = {
  exercise: ExerciseName
  className?: string
  /** Decorative next to a text label, meaningful on its own elsewhere. */
  decorative?: boolean
}

export function ExerciseFigure({ exercise, className, decorative = true }: ExerciseFigureProps) {
  const size = PANEL_SIZES[exercise]

  return (
    <img
      className={className}
      src={SOURCES[exercise]}
      width={size.width}
      height={size.height}
      alt={decorative ? '' : ALT_TEXT[exercise]}
      aria-hidden={decorative || undefined}
      draggable={false}
      decoding="async"
    />
  )
}
