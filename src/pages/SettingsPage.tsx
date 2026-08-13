import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { WebBackdrop } from '../components/WebBackdrop'
import { clearWorkouts } from '../lib/db'
import type { Navigate } from '../lib/router'
import type { Preferences } from '../lib/storage'

type SettingsPageProps = {
  preferences: Preferences
  onChangePreferences: (next: Preferences) => void
  navigate: Navigate
}

export function SettingsPage({ preferences, onChangePreferences, navigate }: SettingsPageProps) {
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [clearState, setClearState] = useState<'idle' | 'cleared' | 'failed'>('idle')

  const clearHistory = async () => {
    setConfirmingClear(false)
    try {
      await clearWorkouts()
      setClearState('cleared')
    } catch {
      setClearState('failed')
    }
  }

  return (
    <main className="screen screen--page">
      <WebBackdrop />

      <header className="page-header">
        <button type="button" className="btn btn--back" onClick={() => navigate('/')}>
          <span aria-hidden="true">←</span> Home
        </button>
        <h1 className="page-header__title display">Settings</h1>
      </header>

      <div className="setting-row">
        <div>
          <p className="setting-row__label display">Sound</p>
          <p className="setting-row__hint">
            Cues for the start countdown, each completed round, the final ten seconds and the
            finish.
          </p>
        </div>
        <button
          type="button"
          className="switch"
          role="switch"
          aria-checked={preferences.soundEnabled}
          onClick={() =>
            onChangePreferences({ ...preferences, soundEnabled: !preferences.soundEnabled })
          }
        >
          <span className="switch__track" aria-hidden="true">
            <span className="switch__thumb" />
          </span>
          <span className="switch__state display">{preferences.soundEnabled ? 'On' : 'Off'}</span>
        </button>
      </div>

      <div className="setting-row setting-row--stacked">
        <div>
          <p className="setting-row__label display">Workout history</p>
          <p className="setting-row__hint">
            All workouts are stored on this device only. Nothing is uploaded.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--danger-outline"
          onClick={() => {
            setClearState('idle')
            setConfirmingClear(true)
          }}
        >
          Clear workout history
        </button>
      </div>

      {clearState === 'cleared' ? (
        <p className="notice" role="status">
          Workout history cleared.
        </p>
      ) : null}
      {clearState === 'failed' ? (
        <p className="notice notice--warning" role="alert">
          Your workout history could not be cleared on this device.
        </p>
      ) : null}

      {confirmingClear ? (
        <ConfirmDialog
          title="Clear workout history?"
          body="This permanently removes all saved workouts and your personal best from this device."
          cancelLabel="Cancel"
          confirmLabel="Clear history"
          tone="danger"
          onCancel={() => setConfirmingClear(false)}
          onConfirm={() => void clearHistory()}
        />
      ) : null}
    </main>
  )
}
