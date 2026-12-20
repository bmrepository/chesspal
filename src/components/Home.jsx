import { useEffect, useState } from 'react'
import Board from './Board.jsx'
import { OPENINGS } from '../data/openings.js'

const HERO_FEN = 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4'

export default function Home({ username, settings, completed }) {
  const [installEvent, setInstallEvent] = useState(null)

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault()
      setInstallEvent(e)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const doneCount = OPENINGS.filter((o) => completed[o.id]).length
  const nextLesson = OPENINGS.find((o) => !completed[o.id]) ?? OPENINGS[0]

  return (
    <section className="page home">
      <div className="hero">
        <div className="hero-text">
          <p className="eyebrow">Welcome, {username}</p>
          <h1>Learn chess openings by playing them.</h1>
          <p className="lead">
            The Chess Pal is a free, open-source chess coach in your browser. Pick an opening, watch your coach demonstrate it,
            then play it yourself with spoken guidance. No sign-up, nothing to install.
          </p>
          <div className="row">
            <a className="btn btn-primary btn-lg" href={`#/lessons/${nextLesson.id}`}>
              {doneCount === 0 ? 'Start your first lesson' : `Continue: ${nextLesson.name}`}
            </a>
            <a className="btn btn-lg" href="#/lessons">
              Browse {OPENINGS.length} openings
            </a>
          </div>
          {installEvent && (
            <button
              type="button"
              className="btn btn-ghost install"
              onClick={async () => {
                installEvent.prompt()
                await installEvent.userChoice
                setInstallEvent(null)
              }}
            >
              ⬇ Install The Chess Pal app
            </button>
          )}
        </div>
        <div className="hero-board">
          <Board fen={HERO_FEN} theme={settings.theme} showCoords={settings.showCoords} size="mini" lastMove={{ from: 'f1', to: 'b5' }} label="Ruy Lopez position" />
        </div>
      </div>

      <ul className="features">
        <li className="card">
          <h2>♞ A voice coach</h2>
          <p className="small">Pal welcomes you, tells the story of each opening, demonstrates the moves on the board, then coaches you while you play.</p>
        </li>
        <li className="card">
          <h2>♜ {OPENINGS.length} classic openings</h2>
          <p className="small">From the Ruy Lopez and Italian Game to the Sicilian Najdorf, Queen’s Gambit and London System.</p>
        </li>
        <li className="card">
          <h2>♝ Works everywhere</h2>
          <p className="small">On desktop and mobile. Add it to your home screen and it works offline too.</p>
        </li>
      </ul>
    </section>
  )
}
