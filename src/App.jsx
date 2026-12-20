import { useCallback } from 'react'
import Home from './components/Home.jsx'
import LessonList from './components/LessonList.jsx'
import LessonPlayer from './components/LessonPlayer.jsx'
import Settings from './components/Settings.jsx'
import { getOpening } from './data/openings.js'
import { useRoute } from './lib/route.js'
import { useStoredState } from './lib/storage.js'
import { randomUsername } from './lib/username.js'
import { DEFAULT_THEME, THEMES } from './lib/themes.js'

const DEFAULT_SETTINGS = { theme: DEFAULT_THEME, showCoords: true }

export default function App() {
  const route = useRoute()
  const [username, setUsername] = useStoredState('username', randomUsername)
  const [storedSettings, setSettings] = useStoredState('settings', DEFAULT_SETTINGS)
  const [completed, setCompleted] = useStoredState('completed', {})

  const settings = { ...DEFAULT_SETTINGS, ...storedSettings }
  if (!THEMES[settings.theme]) settings.theme = DEFAULT_THEME

  const markComplete = useCallback(
    (id) => setCompleted((c) => (c[id] ? c : { ...c, [id]: true })),
    [setCompleted],
  )

  let page
  if (route.page === 'lessons') {
    page = <LessonList settings={settings} completed={completed} />
  } else if (route.page === 'lesson') {
    const opening = getOpening(route.id)
    page = opening ? (
      <LessonPlayer
        key={opening.id}
        opening={opening}
        settings={settings}
        completed={!!completed[opening.id]}
        onComplete={markComplete}
      />
    ) : (
      <section className="page">
        <h1>Lesson not found</h1>
        <a className="btn" href="#/lessons">Back to lessons</a>
      </section>
    )
  } else if (route.page === 'settings') {
    page = <Settings settings={settings} setSettings={setSettings} username={username} setUsername={setUsername} />
  } else {
    page = <Home username={username} settings={settings} completed={completed} />
  }

  const nav = [
    { href: '#/', label: 'Home', active: route.page === 'home' },
    { href: '#/lessons', label: 'Lessons', active: route.page === 'lessons' || route.page === 'lesson' },
    { href: '#/settings', label: 'Settings', active: route.page === 'settings' },
  ]

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>The Chess Pal</span>
        </a>
        <nav className="nav" aria-label="Main">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className={n.active ? 'active' : ''} aria-current={n.active ? 'page' : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <a className="user-chip" href="#/settings" title="Change your name">
          <span aria-hidden="true">♟</span> {username}
        </a>
      </header>
      <main className="main">{page}</main>
      <footer className="footer small muted">
        The Chess Pal · Free and open source (MIT) ·{' '}
        <a href="https://github.com/bmrepository/chesspal" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </footer>
    </div>
  )
}
