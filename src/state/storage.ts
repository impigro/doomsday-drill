const NAMESPACE = 'doomsday.v1'

export function storageKey(name: string): string {
  return `${NAMESPACE}.${name}`
}

export function load<T>(name: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(storageKey(name))
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function save<T>(name: string, value: T): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(storageKey(name), JSON.stringify(value))
  } catch {
    // quota exceeded or serialization failure — silently drop
  }
}

export function remove(name: string): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.removeItem(storageKey(name))
  } catch {
    // ignore
  }
}
