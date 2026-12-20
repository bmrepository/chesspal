import Board from './Board.jsx'
import UsernameEditor from './UsernameEditor.jsx'
import { THEMES } from '../lib/themes.js'
import { hasRecordings, pickVoice, primeAudio, say, speechSupported, useVoices } from '../lib/speech.js'
import { previewText } from '../lib/script.js'

const APPEARANCES = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
]

const PREVIEW_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'

export default function Settings({ settings, setSettings, username, setUsername }) {
  const voices = useVoices()
  const english = voices.filter((v) => /^en(-|_|$)/i.test(v.lang))
  const current = pickVoice(voices, settings.voice.voiceURI)
  const usePal = hasRecordings && settings.voice.source !== 'device'
  const setVoice = (patch) => setSettings({ ...settings, voice: { ...settings.voice, ...patch } })

  return (
    <section className="page settings">
      <header className="page-head">
        <h1>Settings</h1>
      </header>

      <div className="card">
        <h2>Profile</h2>
        <UsernameEditor key={username} username={username} onChange={setUsername} />
      </div>

      <div className="card">
        <h2>Appearance</h2>
        <div className="seg" role="radiogroup" aria-label="Appearance">
          {APPEARANCES.map((a) => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={settings.appearance === a.id}
              className={settings.appearance === a.id ? 'active' : ''}
              onClick={() => setSettings({ ...settings, appearance: a.id })}
            >
              {a.label}
            </button>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: '0.5rem' }}>
          System follows your device’s light or dark setting. You can also switch with the sun and moon button at the top.
        </p>
      </div>

      <div className="card">
        <h2>Coach voice</h2>
        <label className="toggle">
          <input type="checkbox" checked={settings.voice.enabled} onChange={(e) => setVoice({ enabled: e.target.checked })} />
          Read lessons aloud
        </label>
        <p className="small muted">
          Turn this off to mute Pal for good. Your choice is saved, and the captions keep working. You can also mute with the
          speaker button at the top of every page, or by pressing M.
        </p>
        <div className="voice-source" role="radiogroup" aria-label="Voice">
          <label className={`source-option ${usePal ? 'active' : ''}`}>
            <input
              type="radio"
              name="voice-source"
              checked={usePal}
              disabled={!hasRecordings || !settings.voice.enabled}
              onChange={() => setVoice({ source: 'pal' })}
            />
            <span>
              <strong>Pal (recommended)</strong>
              <span className="small muted">A natural British voice recorded for every lesson. Works offline once heard.</span>
            </span>
          </label>
          <label className={`source-option ${!usePal ? 'active' : ''}`}>
            <input
              type="radio"
              name="voice-source"
              checked={!usePal}
              disabled={!speechSupported || !settings.voice.enabled}
              onChange={() => setVoice({ source: 'device' })}
            />
            <span>
              <strong>My device’s voices</strong>
              <span className="small muted">Uses the voices built into your browser. Quality depends on your device.</span>
            </span>
          </label>
        </div>
        {speechSupported || hasRecordings ? (
          <>
            {!usePal && (
              <div className="voice-row">
                <label htmlFor="voice">Voice</label>
                <select
                  id="voice"
                  className="input"
                  value={current?.voiceURI ?? ''}
                  onChange={(e) => setVoice({ voiceURI: e.target.value })}
                  disabled={!settings.voice.enabled || english.length === 0}
                >
                  {english.length === 0 && <option value="">Default voice</option>}
                  {english.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="voice-row">
              <label htmlFor="rate">Speed</label>
              <input
                id="rate"
                type="range"
                min="0.7"
                max="1.4"
                step="0.05"
                value={settings.voice.rate}
                onChange={(e) => setVoice({ rate: Number(e.target.value) })}
                disabled={!settings.voice.enabled}
              />
              <span className="small muted">{settings.voice.rate.toFixed(2)}×</span>
            </div>
            <button
              type="button"
              className="btn"
              disabled={!settings.voice.enabled}
              onClick={() => {
                primeAudio()
                say(previewText(username), { ...settings.voice, audioText: previewText(null) })
              }}
            >
              ▶ Preview voice
            </button>
            <p className="small muted" style={{ marginTop: '0.5rem' }}>
              Pal’s voice is made with Kokoro, an open-source text-to-speech model. Lines that include your name are spoken
              without it.
            </p>
          </>
        ) : (
          <p className="small muted">This browser does not support speech. Lessons will show captions instead.</p>
        )}
      </div>

      <div className="card">
        <h2>Board theme</h2>
        <div className="theme-grid" role="radiogroup" aria-label="Board theme">
          {Object.values(THEMES).map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={settings.theme === t.id}
              className={`theme-option ${settings.theme === t.id ? 'active' : ''}`}
              onClick={() => setSettings({ ...settings, theme: t.id })}
            >
              <Board fen={PREVIEW_FEN} theme={t.id} showCoords={settings.showCoords} size="mini" lastMove={{ from: 'f1', to: 'c4' }} label={`${t.name} theme preview`} />
              <span>{t.name}</span>
            </button>
          ))}
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.showCoords}
            onChange={(e) => setSettings({ ...settings, showCoords: e.target.checked })}
          />
          Show coordinates (a–h, 1–8) on the board
        </label>
      </div>

      <div className="card">
        <h2>About</h2>
        <p className="small muted">
          The Chess Pal is free and open source under the MIT License. Your name, settings and lesson progress are stored
          only in this browser. Chess pieces by Colin M.L. Burnett (BSD licence). Pal’s voice is made with the Kokoro text-to-speech model (Apache 2.0).
        </p>
      </div>
    </section>
  )
}
