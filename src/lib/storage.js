import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'chesspal:'

export function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStored(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable (private mode, quota). The app still works for this visit.
  }
}

// useState that persists to localStorage. `init` may be a value or a function.
export function useStoredState(key, init) {
  const [value, setValue] = useState(() => {
    const fallback = typeof init === 'function' ? init() : init
    const stored = readStored(key, undefined)
    if (stored === undefined) {
      writeStored(key, fallback)
      return fallback
    }
    return stored
  })

  useEffect(() => {
    writeStored(key, value)
  }, [key, value])

  // Keep several tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === PREFIX + key && e.newValue !== null) {
        try {
          setValue(JSON.parse(e.newValue))
        } catch {
          /* ignore */
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  return [value, useCallback((v) => setValue(v), [])]
}
