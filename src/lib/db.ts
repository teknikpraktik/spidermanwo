/**
 * Workout history storage. IndexedDB, no wrapper library — the surface we need
 * is a handful of operations on a single object store.
 *
 * Every read tolerates missing or corrupt data: a broken record is skipped
 * rather than allowed to break History.
 */
import type { WorkoutRecord } from './workout'
import { WORKOUT_DURATION_SECONDS, totalsForRounds } from './workout'

// Kept as-is through the rename: an existing device's history lives under this
// database name.
const DB_NAME = 'spider-workout'
const DB_VERSION = 1
const STORE = 'workouts'

let dbPromise: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('startedAt', 'startedAt')
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open the workout database'))
    request.onblocked = () => reject(new Error('The workout database is blocked by another tab'))
  }).catch((error) => {
    // Allow a later attempt to retry rather than caching the failure forever.
    dbPromise = null
    throw error
  })

  return dbPromise
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T> | null,
): Promise<T | undefined> {
  return openDatabase().then(
    (db) =>
      new Promise<T | undefined>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode)
        const request = work(transaction.objectStore(STORE))
        let result: T | undefined

        if (request) request.onsuccess = () => (result = request.result)
        transaction.oncomplete = () => resolve(result)
        transaction.onerror = () =>
          reject(transaction.error ?? new Error('Workout database transaction failed'))
        transaction.onabort = () =>
          reject(transaction.error ?? new Error('Workout database transaction aborted'))
      }),
  )
}

/** Repairs what can be repaired, rejects what cannot. */
function normalizeRecord(value: unknown): WorkoutRecord | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>

  const id = raw.id
  const startedAt = raw.startedAt
  const endedAt = raw.endedAt
  const completedRounds = raw.completedRounds
  const status = raw.status

  if (typeof id !== 'string' || id.length === 0) return null
  if (typeof startedAt !== 'string' || Number.isNaN(Date.parse(startedAt))) return null
  if (typeof endedAt !== 'string' || Number.isNaN(Date.parse(endedAt))) return null
  if (typeof completedRounds !== 'number' || !Number.isFinite(completedRounds)) return null
  if (completedRounds < 0) return null
  if (status !== 'completed' && status !== 'ended_early') return null

  const rounds = Math.floor(completedRounds)
  const actualDurationSeconds =
    typeof raw.actualDurationSeconds === 'number' && Number.isFinite(raw.actualDurationSeconds)
      ? raw.actualDurationSeconds
      : 0

  // `completedRounds` is canonical: rep totals are always recomputed from it so
  // stored totals can never drift out of sync.
  return {
    id,
    startedAt,
    endedAt,
    completedRounds: rounds,
    ...totalsForRounds(rounds),
    plannedDurationSeconds: WORKOUT_DURATION_SECONDS,
    actualDurationSeconds,
    status,
  }
}

/** Newest first. Uses `put`, so re-saving the same id can never duplicate. */
export async function getWorkouts(): Promise<WorkoutRecord[]> {
  const rows = await runTransaction<unknown[]>('readonly', (store) => store.getAll())
  const records: WorkoutRecord[] = []

  for (const row of rows ?? []) {
    const record = normalizeRecord(row)
    if (record) records.push(record)
  }

  records.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
  return records
}

export async function saveWorkout(record: WorkoutRecord): Promise<void> {
  await runTransaction('readwrite', (store) => store.put(record))
}

export async function clearWorkouts(): Promise<void> {
  await runTransaction('readwrite', (store) => store.clear())
}
