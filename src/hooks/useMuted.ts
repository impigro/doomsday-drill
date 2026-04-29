import { useSyncExternalStore } from 'react'
import { isMuted, subscribeMuted, toggleMuted } from '@/audio/sounds'

export function useMuted(): { muted: boolean; toggle: () => void } {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, isMuted)
  return { muted, toggle: toggleMuted }
}
