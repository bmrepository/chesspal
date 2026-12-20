import Board from './Board.jsx'
import UsernameEditor from './UsernameEditor.jsx'
import { THEMES } from '../lib/themes.js'

const PREVIEW_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'

export default function Settings({ settings, setSettings, username, setUsername }) {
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
          only in this browser. Chess pieces by Colin M.L. Burnett (BSD licence).
        </p>
      </div>
    </section>
  )
}
