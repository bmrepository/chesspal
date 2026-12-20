import { useCallback, useEffect, useRef, useState } from 'react'
import Home from './components/Home.jsx'
import LessonList from './components/LessonList.jsx'
import LessonPlayer from './components/LessonPlayer.jsx'
import Settings from './components/Settings.jsx'
import { getLesson } from './data/lessons/index.js'
import { useRoute } from './lib/route.js'
import { useStoredState } from './lib/storage.js'
import { hushCurrent } from './lib/speech.js'
import { SpeakerIcon } from './components/SpeakerIcon.jsx'
import { randomUsername } from './lib/username.js'
import { DEFAULT_THEME, THEMES } from './lib/themes.js'

const DEFAULT_VOICE = { enabled: true, source: 'pal', voiceURI: null, rate: 1 }
const DEFAULT_SETTINGS = { theme: DEFAULT_THEME, showCoords: true, appearance: 'system', voice: DEFAULT_VOICE }

function useSystemDark() {
  const query = '(prefers-color-scheme: dark)'
  const [dark, setDark] = useState(() => window.matchMedia?.(query).matches ?? true)
  useEffect(() => {
    const mq = window.matchMedia?.(query)
    if (!mq) return
    const onChange = (e) => setDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return dark
}

export default function App() {
  const route = useRoute()
  const [username, setUsername] = useStoredState('username', randomUsername)
  const [storedSettings, setSettings] = useStoredState('settings', DEFAULT_SETTINGS)
  const [completed, setCompleted] = useStoredState('completed', {})

  const settings = { ...DEFAULT_SETTINGS, ...storedSettings }
  settings.voice = { ...DEFAULT_VOICE, ...storedSettings.voice }
  if (!THEMES[settings.theme]) settings.theme = DEFAULT_THEME

  const systemDark = useSystemDark()
  const mode = settings.appearance === 'light' || settings.appearance === 'dark' ? settings.appearance : systemDark ? 'dark' : 'light'
  useEffect(() => {
    document.documentElement.dataset.mode = mode
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#312e2b' : '#f7f5f1')
  }, [mode])
  const toggleMode = () => setSettings({ ...settings, appearance: mode === 'dark' ? 'light' : 'dark' })

  // The coach voice can be muted from anywhere; the choice is saved and kept on every visit.
  // Captions keep working while the voice is off.
  const voiceOn = settings.voice.enabled
  const toggleVoice = () => {
    if (voiceOn) hushCurrent()
    setSettings({ ...settings, voice: { ...settings.voice, enabled: !voiceOn } })
  }
  const toggleVoiceRef = useRef(toggleVoice)
  toggleVoiceRef.current = toggleVoice
  useEffect(() => {
    // Keyboard shortcut: M mutes or unmutes Pal (not while typing).
    const onKey = (e) => {
      if (e.key !== 'm' && e.key !== 'M') return
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return
      toggleVoiceRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const markComplete = useCallback(
    (id) => setCompleted((c) => (c[id] ? c : { ...c, [id]: true })),
    [setCompleted],
  )

  let page
  if (route.page === 'lessons') {
    page = <LessonList settings={settings} completed={completed} />
  } else if (route.page === 'lesson') {
    const lesson = getLesson(route.id)
    page = lesson ? (
      <LessonPlayer
        key={lesson.id}
        lesson={lesson}
        username={username}
        settings={settings}
        onToggleVoice={toggleVoice}
        completed={!!completed[lesson.id]}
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
        <button
          type="button"
          className={`mode-toggle voice-toggle ${voiceOn ? '' : 'is-muted'}`}
          onClick={toggleVoice}
          aria-pressed={!voiceOn}
          aria-label={voiceOn ? 'Mute Pal’s voice' : 'Unmute Pal’s voice'}
          title={voiceOn ? 'Mute Pal’s voice (M)' : 'Unmute Pal’s voice (M)'}
        >
          <SpeakerIcon on={voiceOn} />
        </button>
        <button
          type="button"
          className="mode-toggle"
          onClick={toggleMode}
          aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={mode === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {mode === 'dark' ? (
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor" /><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></g></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" fill="currentColor" /></svg>
          )}
        </button>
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
