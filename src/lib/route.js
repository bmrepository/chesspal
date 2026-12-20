import { useEffect, useState } from 'react'

// Tiny hash router: #/, #/lessons, #/lessons/<id>, #/settings
export function parseHash(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts[0] === 'lessons' && parts[1]) return { page: 'lesson', id: decodeURIComponent(parts[1]) }
  if (parts[0] === 'lessons') return { page: 'lessons' }
  if (parts[0] === 'settings') return { page: 'settings' }
  return { page: 'home' }
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export function navigate(path) {
  window.location.hash = path
}
