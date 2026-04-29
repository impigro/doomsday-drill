import { load, save } from '@/state/storage'

export type SoundName = 'button' | 'correct' | 'wrong' | 'page'

const FILES: Record<SoundName, string> = {
  button: '/sounds/button.mp3',
  correct: '/sounds/correct.mp3',
  wrong: '/sounds/wrong.mp3',
  page: '/sounds/page.mp3',
}

// Per-sound gain. Button is a subtle click so it shouldn't drown out result tones.
const VOLUMES: Record<SoundName, number> = {
  button: 0.35,
  correct: 0.8,
  wrong: 0.8,
  page: 0.6,
}

let ctx: AudioContext | null = null
const buffers: Partial<Record<SoundName, AudioBuffer>> = {}
let loadStarted = false

let muted = load<boolean>('muted', false)
const listeners = new Set<() => void>()

function notify() {
  for (const fn of listeners) fn()
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (ctx) return ctx
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  ctx = new Ctor()
  return ctx
}

async function loadOne(name: SoundName): Promise<void> {
  const c = getCtx()
  if (!c) return
  try {
    const res = await fetch(FILES[name])
    const arr = await res.arrayBuffer()
    buffers[name] = await c.decodeAudioData(arr)
  } catch {
    // silently ignore — audio is non-critical
  }
}

export function initSounds(): void {
  if (loadStarted) return
  loadStarted = true
  // Decode buffers eagerly so first play is instant. Safe before unlock —
  // decodeAudioData works without a running context.
  void Promise.all((Object.keys(FILES) as SoundName[]).map(loadOne))
}

export function playSound(name: SoundName): void {
  if (muted) return
  const c = getCtx()
  if (!c) return
  // iOS / Chrome autoplay policy: resume on first user gesture.
  if (c.state === 'suspended') void c.resume()
  const buf = buffers[name]
  if (!buf) return
  const src = c.createBufferSource()
  src.buffer = buf
  const gain = c.createGain()
  gain.gain.value = VOLUMES[name]
  src.connect(gain).connect(c.destination)
  src.start(0)
}

export function isMuted(): boolean {
  return muted
}

export function setMuted(next: boolean): void {
  if (muted === next) return
  muted = next
  save('muted', muted)
  notify()
}

export function toggleMuted(): void {
  setMuted(!muted)
}

export function subscribeMuted(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
