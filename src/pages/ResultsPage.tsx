import type { ResultState } from '../App'
import { WebBackdrop } from '../components/WebBackdrop'
import type { Navigate } from '../lib/router'
import { totalsForRounds } from '../lib/workout'

type ResultsPageProps = {
  result: ResultState
  navigate: Navigate
}

export function ResultsPage({ result, navigate }: ResultsPageProps) {
  const { record, saveState, isNewPersonalBest } = result
  const totals = totalsForRounds(record.completedRounds)
  const endedEarly = record.status === 'ended_early'

  return (
    <main className="screen screen--results">
      <WebBackdrop />

      <p className={`results__heading display ${endedEarly ? 'is-early' : ''}`}>
        {endedEarly ? 'Workout ended early' : 'Workout complete'}
      </p>

      {isNewPersonalBest ? (
        <p className="pb-banner display" role="status">
          New personal best
        </p>
      ) : null}

      <p className="results__rounds">
        <span className="results__rounds-value display">{record.completedRounds}</span>
        <span className="results__rounds-label">
          {record.completedRounds === 1 ? 'Round' : 'Rounds'}
        </span>
      </p>

      <ul className="results__breakdown">
        <li>
          <span className="results__breakdown-value display">{totals.pullUps}</span>
          <span className="results__breakdown-name">Pull Ups</span>
        </li>
        <li>
          <span className="results__breakdown-value display">{totals.pushUps}</span>
          <span className="results__breakdown-name">Push Ups</span>
        </li>
        <li>
          <span className="results__breakdown-value display">{totals.airSquats}</span>
          <span className="results__breakdown-name">Air Squats</span>
        </li>
      </ul>

      <p className="results__total display">
        {totals.totalReps} <span>total reps</span>
      </p>

      {saveState === 'failed' ? (
        <p className="notice notice--warning" role="alert">
          This workout could not be saved on this device, so it will not appear in your history.
        </p>
      ) : null}

      <div className="results__actions">
        <button type="button" className="btn btn--solid" onClick={() => navigate('/')}>
          Done
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/history')}>
          View history
        </button>
      </div>
    </main>
  )
}
