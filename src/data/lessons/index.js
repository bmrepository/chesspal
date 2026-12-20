// All lessons, grouped into sections.
//
// Lesson format:
//   id, name, subtitle, side ('w' | 'b': the colour the student plays), summary,
//   history (background read in the welcome step), ideas (key points),
//   exercises: [{
//     title?    shown above the board
//     intro?    read by the coach when the exercise starts
//     fen?      start position (default: the normal starting position)
//     setup?    SAN moves played from the start position before the exercise begins
//     side?     overrides the lesson's side for this exercise
//     mode?     'both' (default): shown in the demo and practised;
//               'demo': only demonstrated; 'practice': only practised (puzzles)
//     moves:    [{ san, prompt (student moves), note }]
//   }]
//
// tests/lessons.test.js checks every line with chess.js.

import { Chess } from 'chess.js'
import { OPENINGS } from '../openings.js'
import basics from './basics.js'
import checkmates from './checkmates.js'
import tactics from './tactics.js'
import principles from './principles.js'
import strategy from './strategy.js'
import endgames from './endgames.js'
import famous from './famous.js'

export const SECTIONS = [
  { id: 'basics', name: 'Chess basics', description: 'How every piece moves, plus castling, en passant, promotion and checkmate.' },
  { id: 'checkmates', name: 'Basic checkmates', description: 'The essential mating patterns every player needs.' },
  { id: 'tactics', name: 'Tactics', description: 'Forks, pins, skewers and other tricks, with puzzles to solve.' },
  { id: 'principles', name: 'Opening principles', description: 'Why openings work: the centre, development and king safety.' },
  { id: 'openings', name: 'Openings', description: 'The most well-known chess openings, move by move.' },
  { id: 'strategy', name: 'Middlegame strategy', description: 'Open files, outposts and passed pawns.' },
  { id: 'endgames', name: 'Endgames', description: 'King and pawn endings and the classic rook endgames.' },
  { id: 'famous', name: 'Famous games', description: 'Masterpieces from chess history, narrated by Pal.' },
]

function startFen(ex) {
  if (ex.fen) return ex.fen
  const chess = new Chess()
  for (const san of ex.setup ?? []) chess.move(san)
  return chess.fen()
}

function prepare(lesson, section) {
  return {
    ...lesson,
    section,
    exercises: lesson.exercises.map((ex) => ({
      ...ex,
      fen: startFen(ex),
      side: ex.side ?? lesson.side,
      mode: ex.mode ?? 'both',
    })),
  }
}

const openingLessons = OPENINGS.map((o) => ({
  id: o.id,
  name: o.name,
  subtitle: o.aka,
  eco: o.eco,
  side: o.side,
  summary: o.summary,
  history: o.history,
  ideas: o.ideas,
  exercises: [{ moves: o.moves }],
}))

const BY_SECTION = { basics, checkmates, tactics, principles, openings: openingLessons, strategy, endgames, famous }

export const LESSONS = SECTIONS.flatMap((s) => BY_SECTION[s.id].map((l) => prepare(l, s.id)))

export function getLesson(id) {
  return LESSONS.find((l) => l.id === id)
}

export function sectionOf(lesson) {
  return SECTIONS.find((s) => s.id === lesson.section)
}
