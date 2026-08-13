import { useEffect, useState } from 'react'
import { WebBackdrop } from '../components/WebBackdrop'
import { getWorkouts } from '../lib/db'
import type { Navigate } from '../lib/router'
import {
  formatWorkoutDate,
  personalBestRecordFrom,
  type WorkoutRecord,
} from '../lib/workout'

type LoadState = 'loading' | 'ready' | 'failed'

export function HistoryPage({ navigate }: { navigate: Navigate }) {
  const [records, setRecords] = useState<WorkoutRecord[]>([])
  const [state, setState] = useState<LoadState>('loading')

  useEffect(() => {
    let cancelled = false

    getWorkouts()
      .then((workouts) => {
        if (cancelled) return
        setRecords(workouts)
        setState('ready')
      })
      .catch(() => {
        if (!cancelled) setState('failed')
      })

    return () => {
      cancelled = true
    }
  }, [])

  const personalBest = personalBestRecordFrom(records)

  return (
    <main className="screen screen--page">
      <WebBackdrop />

      <header className="page-header">
        <button type="button" className="btn btn--back" onClick={() => navigate('/')}>
          <span aria-hidden="true">←</span> Home
        </button>
        <h1 className="page-header__title display">History</h1>
      </header>

      <section className="pb-card" aria-label="Personal best">
        <p className="pb-card__label">Personal best</p>
        {personalBest ? (
          <>
            <p className="pb-card__value display">
              {personalBest.completedRounds}{' '}
              <span>{personalBest.completedRounds === 1 ? 'Round' : 'Rounds'}</span>
            </p>
            <p className="pb-card__date">{formatWorkoutDate(personalBest.startedAt)}</p>
          </>
        ) : (
          <p className="pb-card__empty display">No personal best yet</p>
        )}
      </section>

      {state === 'failed' ? (
        <p className="notice notice--warning" role="alert">
          Your workout history could not be read on this device.
        </p>
      ) : null}

      {state === 'ready' && records.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state__title display">No workouts yet</p>
          <p className="empty-state__body">
            Complete your first Spiderman Workout to start your history.
          </p>
        </div>
      ) : null}

      {records.length > 0 ? (
        <ul className="history-list">
          {records.map((record) => (
            <li key={record.id} className="history-item">
              <p className="history-item__date display">{formatWorkoutDate(record.startedAt)}</p>
              <p className="history-item__stats">
                {record.completedRounds} {record.completedRounds === 1 ? 'round' : 'rounds'} ·{' '}
                {record.totalReps} reps
              </p>
              {record.status === 'ended_early' ? (
                <p className="history-item__flag">Ended early</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  )
}
