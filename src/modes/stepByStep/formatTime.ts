export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const mm = Math.floor(total / 60)
  const ss = (total % 60).toString().padStart(2, '0')
  return `${mm}:${ss}`
}
