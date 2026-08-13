import {
  AIR_SQUATS_PER_ROUND,
  PULL_UPS_PER_ROUND,
  PUSH_UPS_PER_ROUND,
} from '../lib/workout'

export const EXERCISES = [
  { key: 'pull-up', reps: PULL_UPS_PER_ROUND, name: 'PULL UPS' },
  { key: 'push-up', reps: PUSH_UPS_PER_ROUND, name: 'PUSH UPS' },
  { key: 'air-squat', reps: AIR_SQUATS_PER_ROUND, name: 'AIR SQUATS' },
] as const

/** The rep scheme, always shown in the same order and wording. */
export function ExerciseList({ className }: { className?: string }) {
  return (
    <ul className={className ? `exercise-list ${className}` : 'exercise-list'}>
      {EXERCISES.map((exercise) => (
        <li key={exercise.key} className="exercise-list__item">
          <span className="exercise-list__reps display">{exercise.reps}</span>
          <span className="exercise-list__name">{exercise.name}</span>
        </li>
      ))}
    </ul>
  )
}
