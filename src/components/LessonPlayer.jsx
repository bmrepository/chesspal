import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from './Board.jsx'
import Coach from './Coach.jsx'
import { LESSONS, sectionOf } from '../data/lessons/index.js'
import { navigate } from '../lib/route.js'
import { hushCurrent, primeAudio, say, splitSentences, stopSpeaking } from '../lib/speech.js'
import {
  HINT_TEXT,
  NEXT_EXERCISE,
  PRAISE,
  QUIZ_PROMPT,
  colourName,
  demoOutro,
  demoPrefix,
  finishText,
  introText as buildIntro,
  moveLabel,
  opponentPrefix,
  showMoveText,
  wrongText,
} from '../lib/script.js'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)]

function legalDests(fen) {
  const map = new Map()
  for (const m of new Chess(fen).moves({ verbose: true })) {
    if (!map.has(m.from)) map.set(m.from, [])
    map.get(m.from).push(m.to)
  }
  return map
}

// Every position along an exercise's line, so any step can be shown directly.
function buildLine(ex) {
  const chess = new Chess(ex.fen)
  const fens = [chess.fen()]
  const moves = []
  for (const m of ex.moves) {
    const before = chess.fen()
    const mover = chess.turn()
    const r = chess.move(m.san)
    moves.push({ from: r.from, to: r.to, san: r.san, mover, label: moveLabel(before, r.san), mates: chess.isCheckmate() })
    fens.push(chess.fen())
  }
  return { fens, moves }
}

/**
 * A lesson has up to three steps, led by the coach:
 *   1. Welcome: background and what the student will learn.
 *   2. Watch: the coach plays the demo exercises on the board, with arrows, sliding pieces and narration.
 *   3. Practice: the student plays their side of each practice exercise (or solves the puzzles);
 *      the coach plays the other side and corrects mistakes.
 */
export default function LessonPlayer({ lesson, username, settings, setSettings, onComplete, completed }) {
  const lines = useMemo(() => lesson.exercises.map(buildLine), [lesson])
  const demoIdx = useMemo(() => lesson.exercises.flatMap((e, i) => (e.mode !== 'practice' ? [i] : [])), [lesson])
  const practiceIdx = useMemo(() => lesson.exercises.flatMap((e, i) => (e.mode !== 'demo' ? [i] : [])), [lesson])
  const firstEx = demoIdx[0] ?? practiceIdx[0]
  const isOpening = lesson.section === 'openings'
  const introText = useMemo(() => buildIntro(lesson, username), [lesson, username])

  const [started, setStarted] = useState(false)
  const [phase, setPhase] = useState('intro') // intro | demo | practice | done
  const [exIndex, setExIndex] = useState(firstEx)
  const [ply, setPly] = useState(0)
  const [fen, setFen] = useState(lesson.exercises[firstEx].fen)
  const [lastMove, setLastMove] = useState(null)
  const [arrows, setArrows] = useState([])
  const [hint, setHint] = useState(null)
  const [wrongTries, setWrongTries] = useState(0)
  const [quiz, setQuiz] = useState(false)
  const [paused, setPaused] = useState(false)
  const [orientation, setOrientation] = useState(lesson.exercises[firstEx].side)
  const [caption, setCaption] = useState({ title: lesson.name, text: introText })
  const [sentence, setSentence] = useState(-1)
  const [speaking, setSpeaking] = useState(false)
  const [log, setLog] = useState([])

  const ex = lesson.exercises[exIndex]
  const line = lines[exIndex]
  const total = ex.moves.length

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
  // `audioText` is the text without the player's name, used to find the pre-recorded clips.
  const narrate = useCallback(async (title, text, prefix, audioText) => {
    setCaption({ title, text, audioText })
    setSentence(0)
    setSpeaking(true)
    const offset = prefix ? splitSentences(prefix).length : 0
    const join = (t) => (prefix ? `${prefix} ${t}` : t)
    const ok = await say(join(text), {
      audioText: audioText ? join(audioText) : undefined,
      source: voiceRef.current.source,
      enabled: () => voiceRef.current.enabled,
      voiceURI: voiceRef.current.voiceURI,
      rate: voiceRef.current.rate,
      onSentence: (i) => setSentence(Math.max(0, i - offset)),
    })
    if (ok) setSpeaking(false)
    return ok
  }, [])

  // Shows exercise `e` after `p` moves.
  const show = useCallback(
    (e, p, animate = false) => {
      setExIndex(e)
      setPly(p)
      setFen(lines[e].fens[p])
      setLastMove(p > 0 ? { ...lines[e].moves[p - 1], animate } : null)
    },
    [lines],
  )

  const exTitle = useCallback((e) => lesson.exercises[e].title ?? lesson.name, [lesson])

  // ---- Finish ----
  const finish = useCallback(
    (run) => {
      setPhase('done')
      setArrows([])
      onComplete?.(lesson.id)
      if (!alive(run)) return
      narrate('Lesson complete', finishText(lesson, username), undefined, finishText(lesson, null))
    },
    [narrate, onComplete, lesson, username],
  )

  // ---- Step 3: practice ----
  const promptStudent = useCallback(
    (e, i, run, prefix) => {
      if (!alive(run)) return
      const text = quizRef.current ? QUIZ_PROMPT : lesson.exercises[e].moves[i].prompt
      narrate('Your move', text, prefix)
    },
    [narrate, lesson],
  )

  // What happens after the last move of a practice exercise (set below, once startExercise exists).
  const exerciseDone = useRef(null)

  const opponentTurn = useCallback(
    async (e, i, run) => {
      await sleep(550)
      if (!alive(run)) return
      const m = lines[e].moves[i]
      show(e, i + 1, true)
      setLog((l) => [...l, { kind: 'opponent', label: m.label, text: lesson.exercises[e].moves[i].note }])
      if (i + 1 >= lines[e].moves.length) return exerciseDone.current(e, run)
      promptStudent(e, i + 1, run, opponentPrefix(m.san))
    },
    [lines, lesson, show, promptStudent],
  )

  const startExercise = useCallback(
    async (k, run) => {
      const e = practiceIdx[k]
      const exercise = lesson.exercises[e]
      show(e, 0)
      setArrows([])
      setHint(null)
      setWrongTries(0)
      setOrientation(exercise.side)
      setLog((l) => [...l, { kind: 'info', text: `${exTitle(e)}${exercise.intro ? `: ${exercise.intro}` : ''}` }])
      if (exercise.intro) {
        const ok = await narrate(exTitle(e), exercise.intro)
        if (!ok || !alive(run)) return
      }
      if (lines[e].moves[0].mover !== exercise.side) opponentTurn(e, 0, run)
      else promptStudent(e, 0, run)
    },
    [practiceIdx, lesson, show, narrate, lines, opponentTurn, promptStudent, exTitle],
  )

  exerciseDone.current = async (e, run) => {
    const k = practiceIdx.indexOf(e)
    if (k + 1 >= practiceIdx.length) return finish(run)
    const ok = await narrate('Well done', NEXT_EXERCISE)
    if (!ok || !alive(run)) return
    await sleep(300)
    if (alive(run)) startExercise(k + 1, run)
  }

  const startPractice = useCallback(
    (asQuiz) => {
      if (!practiceIdx.length) return
      if (typeof asQuiz === 'boolean') {
        setQuiz(asQuiz)
        quizRef.current = asQuiz
      }
      primeAudio()
      const run = newRun()
      setStarted(true)
      setPhase('practice')
      setPaused(false)
      setLog([])
      startExercise(0, run)
    },
    [newRun, practiceIdx, startExercise],
  )

  // ---- Step 2: watch the demo ----
  const runDemo = useCallback(
    async (fromK = 0, fromPly = 0) => {
      if (!demoIdx.length) return startPractice()
      primeAudio()
      const run = newRun()
      setStarted(true)
      setPhase('demo')
      setPaused(false)
      setHint(null)
      for (let k = fromK; k < demoIdx.length; k++) {
        const e = demoIdx[k]
        const exercise = lesson.exercises[e]
        setOrientation(exercise.side)
        const start = k === fromK ? fromPly : 0
        if (start === 0) {
          show(e, 0)
          setArrows([])
          if (exercise.intro) {
            const ok = await narrate(exTitle(e), exercise.intro)
            if (!ok || !alive(run)) return
          }
        }
        for (let i = start; i < exercise.moves.length; i++) {
          const m = lines[e].moves[i]
          show(e, i)
          setArrows([m])
          await sleep(750)
          if (!alive(run)) return
          setArrows([])
          show(e, i + 1, true)
          const ok = await narrate(`${colourName(m.mover)} plays ${m.label}`, exercise.moves[i].note, demoPrefix(m.mover, m.san))
          if (!ok || !alive(run)) return
          await sleep(400)
          if (!alive(run)) return
        }
        await sleep(400)
        if (!alive(run)) return
      }
      if (!practiceIdx.length) return finish(run)
      const ok = await narrate('Your turn', demoOutro(lesson))
      if (ok && alive(run)) startPractice()
    },
    [demoIdx, practiceIdx, newRun, narrate, lines, lesson, show, startPractice, finish, exTitle],
  )

  const demoK = demoIdx.indexOf(exIndex)

  function pauseDemo() {
    newRun()
    setPaused(true)
  }

  function resumeDemo() {
    if (ply < total) runDemo(demoK, ply)
    else runDemo(demoK + 1 < demoIdx.length ? demoK + 1 : 0)
  }

  function stepDemo(delta) {
    newRun()
    setPaused(true)
    setArrows([])
    const p = Math.max(0, Math.min(total, ply + delta))
    show(exIndex, p, delta > 0)
    if (p === 0) setCaption({ title: exTitle(exIndex), text: ex.intro ?? 'Press play to watch.' })
    else {
      const m = line.moves[p - 1]
      const title = `${colourName(m.mover)} plays ${m.label}`
      if (delta > 0) narrate(title, ex.moves[p - 1].note, demoPrefix(m.mover, m.san))
      else setCaption({ title, text: ex.moves[p - 1].note })
    }
  }

  // ---- Step 1: welcome ----
  const runIntro = useCallback(async () => {
    primeAudio()
    const run = newRun()
    setStarted(true)
    setPhase('intro')
    setArrows([])
    setHint(null)
    show(firstEx, 0)
    setOrientation(lesson.exercises[firstEx].side)
    const ok = await narrate('Welcome', introText, undefined, buildIntro(lesson, null))
    if (!ok || !alive(run)) return
    await sleep(500)
    if (alive(run)) runDemo(0)
  }, [newRun, narrate, introText, lesson, runDemo, show, firstEx])

  // ---- Student moves ----
  const studentTurn = phase === 'practice' && ex.mode !== 'demo' && ply < total && line.moves[ply].mover === ex.side
  const dests = useMemo(() => (studentTurn ? legalDests(fen) : new Map()), [studentTurn, fen])

  async function handleMove(from, to) {
    if (!studentTurn) return
    const expected = line.moves[ply]
    const trial = new Chess(fen)
    let played
    try {
      played = trial.move({ from, to, promotion: 'q' })
    } catch {
      return
    }
    // On the last move, any checkmate counts when the line ends in checkmate.
    const isLast = ply + 1 >= total
    const accepted = played.san === expected.san || (isLast && expected.mates && trial.isCheckmate())
    primeAudio()
    const run = newRun()
    if (accepted) {
      const at = ply
      setPly(at + 1)
      setFen(trial.fen())
      setLastMove({ from, to })
      setHint(null)
      setArrows([])
      setWrongTries(0)
      setLog((l) => [...l, { kind: 'you', label: moveLabel(fen, played.san), text: ex.moves[at].note }])
      await narrate('Correct', praise())
      if (!alive(run)) return
      if (isLast) exerciseDone.current(exIndex, run)
      else opponentTurn(exIndex, at + 1, run)
    } else {
      const tries = wrongTries + 1
      setWrongTries(tries)
      const text = wrongText(lesson, tries)
      setLog((l) => [...l, { kind: 'wrong', label: played.san, text }])
      if (tries >= 2) setHint({ from: expected.from })
      narrate('Not quite', quizRef.current ? text : `${text} ${ex.moves[ply].prompt}`)
    }
  }

  function showHint() {
    if (!studentTurn) return
    setHint({ from: line.moves[ply].from })
    narrate('Hint', HINT_TEXT)
  }

  function showMove() {
    if (!studentTurn) return
    const m = line.moves[ply]
    setHint({ from: m.from, to: m.to })
    setArrows([m])
    setLog((l) => [...l, { kind: 'info', text: showMoveText(m.label) }])
    narrate('Show move', showMoveText(m.label))
  }

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [log])

  function toggleVoice() {
    const enabled = !settings.voice.enabled
    if (!enabled) hushCurrent()
    setSettings({ ...settings, voice: { ...settings.voice, enabled } })
  }

  function replay() {
    if (phase === 'demo') pauseDemo()
    else newRun()
    primeAudio()
    narrate(caption.title, caption.text, undefined, caption.audioText)
  }

  const index = LESSONS.findIndex((l) => l.id === lesson.id)
  const nextLesson = LESSONS[(index + 1) % LESSONS.length]
  const section = sectionOf(lesson)
  const phases = [
    { id: 'intro', label: 'Welcome', go: runIntro },
    ...(demoIdx.length ? [{ id: 'demo', label: 'Watch', go: () => runDemo(0) }] : []),
    ...(practiceIdx.length ? [{ id: 'practice', label: 'Practice', go: () => startPractice() }] : []),
  ]
  const activeStep = phase === 'done' ? phases.length : phases.findIndex((p) => p.id === phase)
  const practiceK = practiceIdx.indexOf(exIndex)
  const studentTotal = line.moves.filter((m) => m.mover === ex.side).length
  const studentDone = line.moves.slice(0, ply).filter((m) => m.mover === ex.side).length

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
            {practiceIdx.length > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => startPractice()}>
                Skip to practice
              </button>
            )}
          </div>
        )}
      </div>

      <div className="lesson-board">
        {ex.title && started && phase !== 'intro' && (
          <div className="exercise-title">
            {ex.title}
            {(phase === 'practice' || phase === 'done') && practiceIdx.length > 1 && practiceK >= 0 && (
              <span className="muted">
                {' '}
                · {practiceK + 1} of {practiceIdx.length}
              </span>
            )}
          </div>
        )}
        <Board
          fen={fen}
          orientation={orientation}
          theme={settings.theme}
          showCoords={settings.showCoords}
          dests={dests}
          onMove={handleMove}
          lastMove={lastMove}
          hint={hint}
          arrows={arrows}
          label={`${lesson.name} lesson board`}
        />
        <div className="board-toolbar">
          {phase === 'demo' ? (
            <>
              <button type="button" className="btn btn-ghost" onClick={() => stepDemo(-1)} disabled={ply === 0} aria-label="Previous move">
                ⏮ Back
              </button>
              {paused ? (
                <button type="button" className="btn" onClick={resumeDemo}>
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
              {practiceIdx.length > 0 && (
                <button type="button" className="btn btn-primary" onClick={() => startPractice()}>
                  Practice now →
                </button>
              )}
            </>
          ) : (
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}>
                ⇅ Flip
              </button>
              {(phase === 'practice' || phase === 'done') && practiceIdx.length > 0 && (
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
              {phase === 'intro' && started && demoIdx.length > 0 && (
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
            {lesson.name}
            {completed && <span className="badge badge-done" title="Completed">✓</span>}
          </h1>
          <p className="muted">
            {section?.name} · {lesson.subtitle}
            {lesson.eco ? ` · ${lesson.eco}` : ''}
            {isOpening ? ` · You play ${colourName(lesson.side)}` : ''}
          </p>
        </div>

        <ol className="stepper" aria-label="Lesson steps">
          {phases.map((p, i) => {
            const state = i === activeStep ? 'current' : i < activeStep ? 'done' : 'todo'
            return (
              <li key={p.id} className={`step step-${state}`}>
                <button type="button" onClick={p.go} aria-current={state === 'current' ? 'step' : undefined}>
                  <span className="step-num">{state === 'done' ? '✓' : i + 1}</span>
                  {p.label}
                </button>
              </li>
            )
          })}
        </ol>

        {(phase === 'intro' || phase === 'demo') && (
          <div className="moves-strip" aria-label="Moves">
            {line.moves.map((m, i) => (
              <span key={i} className={`mv ${i < ply ? 'mv-played' : ''} ${i === ply - 1 ? 'mv-current' : ''}`}>
                {(m.mover === 'w' || i === 0) && <span className="mv-num">{m.label.slice(0, -m.san.length)}</span>}
                {m.san}
              </span>
            ))}
          </div>
        )}

        {(phase === 'practice' || phase === 'done') && practiceIdx.length > 0 && (
          <>
            <div className="progress" aria-label={`${studentDone} of ${studentTotal} moves`}>
              <div className="progress-bar" style={{ width: `${(studentDone / Math.max(1, studentTotal)) * 100}%` }} />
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
              {lesson.ideas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
            <div className="row">
              {practiceIdx.length > 0 && (
                <button type="button" className="btn" onClick={() => startPractice(true)}>
                  Practise in quiz mode
                </button>
              )}
              {demoIdx.length > 0 && (
                <button type="button" className="btn" onClick={() => runDemo(0)}>
                  Watch again
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={() => navigate(`/lessons/${nextLesson.id}`)}>
                Next: {nextLesson.name} →
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
