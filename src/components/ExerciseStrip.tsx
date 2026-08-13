import { ExerciseFigure, PANEL_SIZES } from './ExerciseFigure'
import { EXERCISES } from './ExerciseList'

type ExerciseStripProps = {
  /** Shows the rep count and name under each drawing. */
  withLabels?: boolean
  className?: string
}

/**
 * The three drawings in a row, at the scale they have relative to each other in
 * the original artwork: each column is as wide as its panel, so the spider is
 * one consistent character rather than three differently sized ones.
 */
export function ExerciseStrip({ withLabels = false, className }: ExerciseStripProps) {
  return (
    <div className={className ? `exercise-strip ${className}` : 'exercise-strip'}>
      {EXERCISES.map((exercise) => (
        <div
          key={exercise.key}
          className="exercise-strip__item"
          style={{ flexGrow: PANEL_SIZES[exercise.key].width }}
        >
          <ExerciseFigure exercise={exercise.key} className="exercise-strip__figure" />
          {withLabels ? (
            <p className="exercise-strip__label">
              <span className="exercise-strip__reps display">{exercise.reps}</span>
              <span className="exercise-strip__name">{exercise.name}</span>
            </p>
          ) : null}
        </div>
      ))}
    </div>
  )
}
