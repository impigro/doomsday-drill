import { useCallback, useSyncExternalStore } from 'react'
import { load, save, remove } from '@/state/storage'
import { EMPTY_STATS, recordSession } from '@/state/stats'
import type { SessionEntry, Stats } from '@/state/stats'

const STORAGE_NAME = 'stats'

let current: Stats = load<Stats>(STORAGE_NAME, EMPTY_STATS)
const listeners = new Set<() => void>()

function setState(next: Stats): void {
  current = next
  save(STORAGE_NAME, current)
  listeners.forEach((l) => l())
}

function subscribe(l: () => void): () => void {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

function getSnapshot(): Stats {
  return current
}

export function useStats() {
  const stats = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const record = useCallback((entry: SessionEntry) => {
    setState(recordSession(current, entry))
  }, [])
  const clearAll = useCallback(() => {
    current = EMPTY_STATS
    remove(STORAGE_NAME)
    listeners.forEach((l) => l())
  }, [])
  return { stats, recordSession: record, clearAll }
}
