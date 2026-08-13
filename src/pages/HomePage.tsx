import { ExerciseFigure } from '../components/ExerciseFigure'
import { EXERCISES } from '../components/ExerciseList'
import { SpiderMark } from '../components/SpiderMark'
import { WebBackdrop } from '../components/WebBackdrop'
import type { Navigate } from '../lib/router'

type HomePageProps = {
  onStart: () => void
  navigate: Navigate
}

export function HomePage({ onStart, navigate }: HomePageProps) {
  return (
    <main className="screen screen--home">
      <WebBackdrop />

      <header className="masthead">
        <SpiderMark className="masthead__mark" />
        <h1 className="masthead__title display">
          Spider
          <span>Workout</span>
        </h1>
      </header>

      <section className="workout-overview" aria-label="The workout">
        <ul className="exercise-cards">
          {EXERCISES.map((exercise) => (
            <li key={exercise.key} className="exercise-card">
              <ExerciseFigure exercise={exercise.key} className="exercise-card__figure" />
              <p className="exercise-card__label">
                <span className="exercise-card__reps display">{exercise.reps}</span>
                <span className="exercise-card__name">{exercise.name}</span>
              </p>
            </li>
          ))}
        </ul>

        <p className="format-line">
          <span className="format-line__duration display">20 Minutes</span>
          <span className="format-line__rule">As many complete rounds as possible</span>
        </p>
      </section>

      <div className="home-actions">
        <button type="button" className="btn btn--start display" onClick={onStart}>
          Start Workout
        </button>

        <nav className="home-nav" aria-label="Secondary">
          <button type="button" className="btn btn--link" onClick={() => navigate('/history')}>
            History
          </button>
          <button type="button" className="btn btn--link" onClick={() => navigate('/settings')}>
            Settings
          </button>
        </nav>
      </div>
    </main>
  )
}
