import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from './Board.jsx'
import Coach from './Coach.jsx'
import { OPENINGS } from '../data/openings.js'
import { navigate } from '../lib/route.js'
import { hushCurrent, say, splitSentences, stopSpeaking } from '../lib/speech.js'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const PRAISE = ['Good move!', 'Nice!', 'Exactly right!', 'Well done!', 'Correct!', 'That’s the one!']

function moveLabel(ply, san) {
  const n = Math.floor(ply / 2) + 1
  return ply % 2 === 0 ? `${n}.${san}` : `${n}…${san}`
}

function legalDests(fen) {
  const map = new Map()
  for (const m of new Chess(fen).moves({ verbose: true })) {
    if (!map.has(m.from)) map.set(m.from, [])
    map.get(m.from).push(m.to)
  }
  return map
}

const PHASES = [
  { id: 'intro', label: 'Welcome' },
  { id: 'demo', label: 'Watch' },
  { id: 'practice', label: 'Practice' },
]

/**
 * A lesson has three steps, led by the coach:
 *   1. Welcome: background on the opening and what the student will learn.
 *   2. Watch: the coach plays the main line on the board, with arrows, sliding pieces and narration.
 *   3. Practice: the student plays their side; the coach plays the other side and corrects mistakes.
 */
export default function LessonPlayer({ opening, username, settings, setSettings, onComplete, completed }) {
  const total = opening.moves.length
  const sideName = opening.side === 'w' ? 'White' : 'Black'
  const otherName = opening.side === 'w' ? 'Black' : 'White'
  const moverName = (i) => (i % 2 === 0 ? 'White' : 'Black')
  const isStudentPly = (i) => (i % 2 === 0 ? 'w' : 'b') === opening.side

  // Every position along the main line, so any step can be shown directly.
  const line = useMemo(() => {
    const chess = new Chess()
    const fens = [chess.fen()]
    const moves = []
    for (const m of opening.moves) {
      const r = chess.move(m.san)
      moves.push({ from: r.from, to: r.to, san: r.san })
      fens.push(chess.fen())
    }
    return { fens, moves }
  }, [opening])

  const introText = useMemo(
    () =>
      `Welcome, ${username}! I’m Pal, your chess coach. Today we’re learning the ${opening.name}. ${opening.history} ` +
      `Here’s what to focus on. ${opening.ideas.join(' ')} First, watch me play the main line. Then it’s your turn to play it as ${sideName}.`,
    [opening, username, sideName],
  )

  const [started, setStarted] = useState(false)
  const [phase, setPhase] = useState('intro') // intro | demo | practice | done
  const [ply, setPly] = useState(0)
  const [lastMove, setLastMove] = useState(null)
  const [arrows, setArrows] = useState([])
  const [hint, setHint] = useState(null)
  const [wrongTries, setWrongTries] = useState(0)
  const [quiz, setQuiz] = useState(false)
  const [paused, setPaused] = useState(false)
  const [orientation, setOrientation] = useState(opening.side)
  const [caption, setCaption] = useState({ title: opening.name, text: introText })
  const [sentence, setSentence] = useState(-1)
  const [speaking, setSpeaking] = useState(false)
  const [log, setLog] = useState([])

  // Each flow (intro, demo, practice turn) gets a run id; starting a new flow cancels the old one.
  const runRef = useRef(0)
  const logRef = useRef(null)
  const voiceRef = useRef(settings.voice)
  voiceRef.current = settings.voice
  const quizRef = useRef(quiz)
  quizRef.current = quiz

  const newRun = useCallback(() => {
    runRef.current++
    stopSpeaking()
    setSpeaking(false)
    return runRef.current
  }, [])
  const alive = (run) => run === runRef.current

  useEffect(
    () => () => {
      runRef.current++
      stopSpeaking()
    },
    [],
  )

  // Shows text in the coach bubble and reads it aloud. `prefix` is spoken before the text but not shown.
  const narrate = useCallback(async (title, text, prefix) => {
    setCaption({ title, text })
    setSentence(0)
    setSpeaking(true)
    const offset = prefix ? splitSentences(prefix).length : 0
    const ok = await say(prefix ? `${prefix} ${text}` : text, {
      enabled: () => voiceRef.current.enabled,
      voiceURI: voiceRef.current.voiceURI,
      rate: voiceRef.current.rate,
      onSentence: (i) => setSentence(Math.max(0, i - offset)),
    })
    if (ok) setSpeaking(false)
    return ok
  }, [])

  function showPosition(p, animate = false) {
    setPly(p)
    setLastMove(p > 0 ? { ...line.moves[p - 1], animate } : null)
  }

  // ---- Step 3: practice ----
  const finish = useCallback(
    (run) => {
      setPhase('done')
      onComplete?.(opening.id)
      if (!alive(run)) return
      narrate(
        'Lesson complete',
        `Excellent work, ${username}! You played the whole ${opening.name}. Remember: ${opening.ideas.join(' ')} Try it again in quiz mode, or move on to the next opening.`,
      )
    },
    [narrate, onComplete, opening, username],
  )

  const promptStudent = useCallback(
    (i, run, prefix) => {
      if (!alive(run)) return
      const text = quizRef.current ? 'Your move. Play the next move of the line.' : opening.moves[i].prompt
      narrate('Your move', text, prefix)
    },
    [narrate, opening],
  )

  const opponentTurn = useCallback(
    async (i, run) => {
      await sleep(550)
      if (!alive(run)) return
      const m = line.moves[i]
      setPly(i + 1)
      setLastMove({ ...m, animate: true })
      setLog((l) => [...l, { kind: 'opponent', label: moveLabel(i, m.san), text: opening.moves[i].note }])
      if (i + 1 >= total) return finish(run)
      promptStudent(i + 1, run, `I play ${m.san}.`)
    },
    [line, opening, total, finish, promptStudent],
  )

  const startPractice = useCallback(
    (asQuiz) => {
      if (typeof asQuiz === 'boolean') {
        setQuiz(asQuiz)
        quizRef.current = asQuiz
      }
      const run = newRun()
      setStarted(true)
      setPhase('practice')
      setPaused(false)
      setArrows([])
      setHint(null)
      setWrongTries(0)
      setOrientation(opening.side)
      showPosition(0)
      setLog([{ kind: 'info', text: `You play ${sideName}. I play ${otherName}.` }])
      if (opening.side === 'b') {
        setCaption({ title: 'Practice', text: 'I’ll start.' })
        opponentTurn(0, run)
      } else promptStudent(0, run)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [newRun, opening, opponentTurn, promptStudent],
  )

  // ---- Step 2: watch the demo ----
  const runDemo = useCallback(
    async (from = 0) => {
      const run = newRun()
      setStarted(true)
      setPhase('demo')
      setPaused(false)
      setHint(null)
      setOrientation(opening.side)
      for (let i = from; i < total; i++) {
        showPosition(i)
        setArrows([line.moves[i]])
        if (i === from) setCaption({ title: `${moverName(i)} to move`, text: 'Watch the arrow.' })
        await sleep(750)
        if (!alive(run)) return
        setArrows([])
        showPosition(i + 1, true)
        const m = opening.moves[i]
        const ok = await narrate(`${moverName(i)} plays ${moveLabel(i, m.san)}`, m.note, `${moverName(i)} plays ${m.san}.`)
        if (!ok || !alive(run)) return
        await sleep(400)
        if (!alive(run)) return
      }
      const ok = await narrate(
        'Your turn',
        `That’s the main line of the ${opening.name}. Now it’s your turn! You play ${sideName}, and I’ll play ${otherName}. If you get stuck, press Hint.`,
      )
      if (ok && alive(run)) startPractice()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [newRun, narrate, line, opening, total, startPractice],
  )

  function pauseDemo() {
    newRun()
    setPaused(true)
  }

  function stepDemo(delta) {
    newRun()
    setPaused(true)
    setArrows([])
    const p = Math.max(0, Math.min(total, ply + delta))
    showPosition(p, delta > 0)
    if (p === 0) setCaption({ title: 'Start position', text: 'Press play to watch the main line.' })
    else {
      const m = opening.moves[p - 1]
      const title = `${moverName(p - 1)} plays ${moveLabel(p - 1, m.san)}`
      if (delta > 0) narrate(title, m.note, `${moverName(p - 1)} plays ${m.san}.`)
      else setCaption({ title, text: m.note })
    }
  }

  // ---- Step 1: welcome ----
  const runIntro = useCallback(async () => {
    const run = newRun()
    setStarted(true)
    setPhase('intro')
    setArrows([])
    setHint(null)
    showPosition(0)
    const ok = await narrate('Welcome', introText)
    if (!ok || !alive(run)) return
    await sleep(500)
    if (alive(run)) runDemo(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newRun, narrate, introText, runDemo])

  // ---- Student moves ----
  const studentTurn = phase === 'practice' && ply < total && isStudentPly(ply)
  const dests = useMemo(() => (studentTurn ? legalDests(line.fens[ply]) : new Map()), [studentTurn, line, ply])

  async function handleMove(from, to) {
    if (!studentTurn) return
    const expected = line.moves[ply]
    let played
    try {
      played = new Chess(line.fens[ply]).move({ from, to, promotion: 'q' })
    } catch {
      return
    }
    const run = newRun()
    if (played.san === expected.san) {
      const at = ply
      setPly(at + 1)
      setLastMove({ from, to })
      setHint(null)
      setWrongTries(0)
      setLog((l) => [...l, { kind: 'you', label: moveLabel(at, played.san), text: opening.moves[at].note }])
      if (at + 1 >= total) return finish(run)
      await narrate('Correct', PRAISE[Math.floor(Math.random() * PRAISE.length)])
      if (alive(run)) opponentTurn(at + 1, run)
    } else {
      const tries = wrongTries + 1
      setWrongTries(tries)
      const text = `${played.san} is a legal move, but it isn’t the ${opening.name} move here. ${tries >= 2 ? 'Look at the highlighted piece.' : 'Try again.'}`
      setLog((l) => [...l, { kind: 'wrong', label: played.san, text }])
      if (tries >= 2) setHint({ from: expected.from })
      narrate('Not quite', quizRef.current ? text : `${text} ${opening.moves[ply].prompt}`)
    }
  }

  function showHint() {
    if (!studentTurn) return
    setHint({ from: line.moves[ply].from })
    narrate('Hint', 'Move the highlighted piece.')
  }

  function showMove() {
    if (!studentTurn) return
    const m = line.moves[ply]
    setHint({ from: m.from, to: m.to })
    setArrows([m])
    setLog((l) => [...l, { kind: 'info', text: `The move is ${moveLabel(ply, m.san)}. Play it on the board.` }])
    narrate('Show move', `The move is ${moveLabel(ply, m.san)}. Play it on the board.`)
  }

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [log])

  // Clear the "show move" arrow once the student moves.
  useEffect(() => {
    if (phase === 'practice') setArrows([])
  }, [ply, phase])

  function toggleVoice() {
    const enabled = !settings.voice.enabled
    if (!enabled) hushCurrent()
    setSettings({ ...settings, voice: { ...settings.voice, enabled } })
  }

  function replay() {
    if (phase === 'demo') pauseDemo()
    else newRun()
    narrate(caption.title, caption.text)
  }

  const index = OPENINGS.findIndex((o) => o.id === opening.id)
  const nextOpening = OPENINGS[(index + 1) % OPENINGS.length]
  const studentTotal = opening.moves.filter((_, i) => isStudentPly(i)).length
  const playedByStudent =
    phase === 'practice' || phase === 'done' ? opening.moves.slice(0, ply).filter((_, i) => isStudentPly(i)).length : 0
  const activePhase = phase === 'done' ? 'practice' : phase

  return (
    <div className="lesson">
      <div className="lesson-coach">
        <Coach
          title={caption.title}
          text={caption.text}
          sentence={sentence}
          speaking={speaking}
          voiceOn={settings.voice.enabled}
          onToggleVoice={toggleVoice}
          onReplay={started ? replay : undefined}
        />
        {!started && (
          <div className="start-row">
            <button type="button" className="btn btn-primary btn-lg" onClick={runIntro}>
              ▶ Start lesson
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => startPractice()}>
              Skip to practice
            </button>
          </div>
        )}
      </div>

      <div className="lesson-board">
        <Board
          fen={line.fens[ply]}
          orientation={orientation}
          theme={settings.theme}
          showCoords={settings.showCoords}
          dests={dests}
          onMove={handleMove}
          lastMove={lastMove}
          hint={hint}
          arrows={arrows}
          label={`${opening.name} lesson board`}
        />
        <div className="board-toolbar">
          {phase === 'demo' ? (
            <>
              <button type="button" className="btn btn-ghost" onClick={() => stepDemo(-1)} disabled={ply === 0} aria-label="Previous move">
                ⏮ Back
              </button>
              {paused ? (
                <button type="button" className="btn" onClick={() => runDemo(ply >= total ? 0 : ply)}>
                  ▶ Play
                </button>
              ) : (
                <button type="button" className="btn" onClick={pauseDemo}>
                  ⏸ Pause
                </button>
              )}
              <button type="button" className="btn btn-ghost" onClick={() => stepDemo(1)} disabled={ply >= total} aria-label="Next move">
                Next ⏭
              </button>
              <button type="button" className="btn btn-primary" onClick={() => startPractice()}>
                Practice now →
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}>
                ⇅ Flip
              </button>
              {phase !== 'intro' && (
                <button type="button" className="btn btn-ghost" onClick={() => startPractice()}>
                  ↺ Restart
                </button>
              )}
              {phase === 'practice' && (
                <>
                  <button type="button" className="btn btn-ghost" onClick={showHint} disabled={!studentTurn}>
                    💡 Hint
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={showMove} disabled={!studentTurn}>
                    👁 Show move
                  </button>
                </>
              )}
              {phase === 'intro' && started && (
                <button type="button" className="btn btn-primary" onClick={() => runDemo(0)}>
                  Watch the demo →
                </button>
              )}
            </>
          )}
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
            {opening.aka} · {opening.eco} · You play {sideName}
          </p>
        </div>

        <ol className="stepper" aria-label="Lesson steps">
          {PHASES.map((p, i) => {
            const state =
              activePhase === p.id ? 'current' : PHASES.findIndex((x) => x.id === activePhase) > i ? 'done' : 'todo'
            const go = p.id === 'intro' ? runIntro : p.id === 'demo' ? () => runDemo(0) : () => startPractice()
            return (
              <li key={p.id} className={`step step-${state}`}>
                <button type="button" onClick={go} aria-current={state === 'current' ? 'step' : undefined}>
                  <span className="step-num">{state === 'done' ? '✓' : i + 1}</span>
                  {p.label}
                </button>
              </li>
            )
          })}
        </ol>

        {(phase === 'intro' || phase === 'demo') && (
          <div className="moves-strip" aria-label="Main line">
            {line.moves.map((m, i) => (
              <span key={i} className={`mv ${i < ply ? 'mv-played' : ''} ${i === ply - 1 ? 'mv-current' : ''}`}>
                {i % 2 === 0 && <span className="mv-num">{i / 2 + 1}.</span>}
                {m.san}
              </span>
            ))}
          </div>
        )}

        {(phase === 'practice' || phase === 'done') && (
          <>
            <div className="progress" aria-label={`${playedByStudent} of ${studentTotal} moves`}>
              <div className="progress-bar" style={{ width: `${(playedByStudent / studentTotal) * 100}%` }} />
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
          </>
        )}

        {phase === 'done' && (
          <div className="lesson-done">
            <h2>Well played!</h2>
            <ul>
              {opening.ideas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
            <div className="row">
              <button type="button" className="btn" onClick={() => startPractice(true)}>
                Practise in quiz mode
              </button>
              <button type="button" className="btn" onClick={() => runDemo(0)}>
                Watch again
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
