import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from './Board.jsx'
import { OPENINGS } from '../data/openings.js'
import { navigate } from '../lib/route.js'

const OPPONENT_DELAY_MS = 650

function moveLabel(ply, san) {
  const n = Math.floor(ply / 2) + 1
  return ply % 2 === 0 ? `${n}.${san}` : `${n}…${san}`
}

// Legal destinations for the side to move: Map<from, to[]>
function legalDests(chess) {
  const map = new Map()
  for (const m of chess.moves({ verbose: true })) {
    if (!map.has(m.from)) map.set(m.from, [])
    map.get(m.from).push(m.to)
  }
  return map
}

export default function LessonPlayer({ opening, settings, onComplete, completed }) {
  const chessRef = useRef(new Chess())
  const timerRef = useRef(null)
  const logRef = useRef(null)

  const [fen, setFen] = useState(chessRef.current.fen())
  const [ply, setPly] = useState(0)
  const [lastMove, setLastMove] = useState(null)
  const [log, setLog] = useState([])
  const [wrongTries, setWrongTries] = useState(0)
  const [hint, setHint] = useState(null)
  const [quiz, setQuiz] = useState(false)
  const [orientation, setOrientation] = useState(opening.side)

  const total = opening.moves.length
  const done = ply >= total
  const studentTurn = !done && (ply % 2 === 0 ? 'w' : 'b') === opening.side
  const expected = opening.moves[ply]

  const playOpponent = useCallback(
    (atPly) => {
      const m = opening.moves[atPly]
      if (!m) return
      const played = chessRef.current.move(m.san)
      setFen(chessRef.current.fen())
      setLastMove({ from: played.from, to: played.to })
      setLog((l) => [...l, { kind: 'opponent', label: moveLabel(atPly, m.san), text: m.note }])
      setPly(atPly + 1)
    },
    [opening],
  )

  const restart = useCallback(() => {
    clearTimeout(timerRef.current)
    chessRef.current = new Chess()
    setFen(chessRef.current.fen())
    setPly(0)
    setLastMove(null)
    setWrongTries(0)
    setHint(null)
    setLog([{ kind: 'info', text: `You play ${opening.side === 'w' ? 'White' : 'Black'}. ${opening.summary}` }])
    setOrientation(opening.side)
    if (opening.side === 'b') {
      timerRef.current = setTimeout(() => playOpponent(0), OPPONENT_DELAY_MS)
    }
  }, [opening, playOpponent])

  // Start (or restart) when the opening changes.
  useEffect(() => {
    restart()
    return () => clearTimeout(timerRef.current)
  }, [restart])

  // Report completion once.
  useEffect(() => {
    if (done && ply > 0) onComplete?.(opening.id)
  }, [done, ply, opening.id, onComplete])

  useEffect(() => {
    // Scroll the coach log only, never the page.
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [log])

  const dests = useMemo(() => (studentTurn ? legalDests(new Chess(fen)) : new Map()), [fen, studentTurn])

  function handleMove(from, to) {
    if (!studentTurn) return
    const trial = new Chess(chessRef.current.fen())
    let played
    try {
      played = trial.move({ from, to, promotion: 'q' })
    } catch {
      return
    }
    if (played.san === expected.san) {
      chessRef.current.move(expected.san)
      setFen(chessRef.current.fen())
      setLastMove({ from: played.from, to: played.to })
      setLog((l) => [...l, { kind: 'you', label: moveLabel(ply, played.san), text: expected.note }])
      setWrongTries(0)
      setHint(null)
      const next = ply + 1
      setPly(next)
      if (next < total) {
        timerRef.current = setTimeout(() => playOpponent(next), OPPONENT_DELAY_MS)
      }
    } else {
      const tries = wrongTries + 1
      setWrongTries(tries)
      setLog((l) => [
        ...l,
        {
          kind: 'wrong',
          label: played.san,
          text: `${played.san} is legal, but it is not the ${opening.name} move here. ${tries >= 2 ? 'Look at the highlighted piece.' : 'Try again.'}`,
        },
      ])
      if (tries >= 2) showHint(false)
    }
  }

  function findExpected() {
    const m = new Chess(chessRef.current.fen()).move(expected.san)
    return { from: m.from, to: m.to }
  }

  function showHint(full) {
    if (!studentTurn) return
    const m = findExpected()
    setHint(full ? m : { from: m.from })
  }

  function showMove() {
    if (!studentTurn) return
    const m = findExpected()
    setHint(m)
    setLog((l) => [...l, { kind: 'info', text: `The move is ${moveLabel(ply, expected.san)}. Play it on the board.` }])
  }

  const index = OPENINGS.findIndex((o) => o.id === opening.id)
  const nextOpening = OPENINGS[(index + 1) % OPENINGS.length]
  const studentMoves = opening.moves.filter((_, i) => (i % 2 === 0 ? 'w' : 'b') === opening.side).length
  const studentDone = opening.moves.slice(0, ply).filter((_, i) => (i % 2 === 0 ? 'w' : 'b') === opening.side).length

  let status
  if (done) status = 'Lesson complete!'
  else if (studentTurn) status = quiz ? 'Your move. Play the next move of the line.' : expected.prompt
  else status = 'Opponent is thinking…'

  const statusClass = done ? 'status-done' : studentTurn ? 'status-turn' : ''

  return (
    <div className="lesson">
      <div className="lesson-board">
        <div className={`status status-mobile ${statusClass}`} aria-live="polite">
          {status}
        </div>
        <Board
          fen={fen}
          orientation={orientation}
          theme={settings.theme}
          showCoords={settings.showCoords}
          dests={dests}
          onMove={handleMove}
          lastMove={lastMove}
          hint={hint}
          label={`${opening.name} lesson board`}
        />
        <div className="board-toolbar">
          <button type="button" className="btn btn-ghost" onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}>
            ⇅ Flip
          </button>
          <button type="button" className="btn btn-ghost" onClick={restart}>
            ↺ Restart
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => showHint(false)} disabled={!studentTurn}>
            💡 Hint
          </button>
          <button type="button" className="btn btn-ghost" onClick={showMove} disabled={!studentTurn}>
            👁 Show move
          </button>
        </div>
      </div>

      <aside className="lesson-panel">
        <div className="lesson-head">
          <button type="button" className="link-back" onClick={() => navigate('/lessons')}>
            ← All lessons
          </button>
          <h1>
            {opening.name}
            {completed && <span className="badge badge-done" title="Completed">✓</span>}
          </h1>
          <p className="muted">
            {opening.aka} · {opening.eco} · You play {opening.side === 'w' ? 'White' : 'Black'}
          </p>
        </div>

        <div className={`status status-desktop ${statusClass}`} aria-live="polite">
          {status}
        </div>

        <div className="progress" aria-label={`${studentDone} of ${studentMoves} moves`}>
          <div className="progress-bar" style={{ width: `${(studentDone / studentMoves) * 100}%` }} />
        </div>

        <label className="toggle">
          <input type="checkbox" checked={quiz} onChange={(e) => setQuiz(e.target.checked)} />
          Quiz mode (hide the move prompts)
        </label>

        <ol className="coach-log" ref={logRef}>
          {log.map((entry, i) => (
            <li key={i} className={`coach coach-${entry.kind}`}>
              {entry.label && <strong className="coach-move">{entry.label}</strong>}
              <span>{entry.text}</span>
            </li>
          ))}
        </ol>

        {done && (
          <div className="lesson-done">
            <h2>Well played!</h2>
            <p>Key ideas of the {opening.name}:</p>
            <ul>
              {opening.ideas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
            <div className="row">
              <button type="button" className="btn" onClick={() => { setQuiz(true); restart() }}>
                Practise in quiz mode
              </button>
              <button type="button" className="btn btn-primary" onClick={() => navigate(`/lessons/${nextOpening.id}`)}>
                Next: {nextOpening.name} →
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
