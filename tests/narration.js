// Checks that what the coach says matches the board.
//   - Every piece named in a step must be on the board around that step
//     (comparisons such as "like a rook" and promotion talk are allowed).
//   - "the knight on f6", "the f6 knight", "Black’s bishop", "your rook" must match a real piece.
//   - A piece named in a lesson's title must be on the first board the student sees.
import { Chess } from 'chess.js'

const PIECES = { king: 'k', queen: 'q', rook: 'r', bishop: 'b', knight: 'n', pawn: 'p' }
const NAME = '(king|queen|rook|bishop|knight|pawn)s?'
const SQ = '([a-h][1-8])'
const word = (type) => Object.keys(PIECES).find((k) => PIECES[k] === type)

// Words before a piece name that mean the piece doesn't have to be on the board.
const NOT_ON_BOARD = /(?:like an?|for an?|into an?|to an?|promotes? to|new|becomes?|became|traded an?|(?:taken|captured|won|lost|grabbed) (?:white's|black's|your|the)|gave up (?:an?|the|his|her)|worth (?:about|more than) (?:an?|the)?)\s*$/i
// Uses of the word that are not a piece on the board: "queen’s pawn", "king’s knight", "the king’s side".
const NOT_A_PIECE_AFTER = /^(?:’|')s\b|^side\b/i

function snapshot(fens) {
  const types = new Set()
  const at = new Map() // square -> Set of "colour+type"
  for (const fen of fens) {
    for (const row of new Chess(fen).board()) {
      for (const p of row) {
        if (!p) continue
        types.add(p.type)
        types.add(p.color + p.type)
        if (!at.has(p.square)) at.set(p.square, new Set())
        at.get(p.square).add(p.type)
      }
    }
  }
  return { types, at }
}

/** Problems in `text`, given the positions it talks about. `side` is the student's colour ("your"). */
export function checkText(text, fens, side = 'w') {
  if (!text) return []
  const { types, at } = snapshot(fens)
  const problems = []
  const t = text.replace(/’/g, "'")

  for (const m of t.matchAll(new RegExp(`\\b${NAME}\\b`, 'gi'))) {
    const type = PIECES[m[1].toLowerCase()]
    const before = t.slice(0, m.index)
    const after = t.slice(m.index + m[0].length)
    if (NOT_A_PIECE_AFTER.test(after) || NOT_ON_BOARD.test(before)) continue
    if (!types.has(type)) {
      problems.push(`names a ${m[1].toLowerCase()}, but there is none on the board`)
      continue
    }
    // Owner: "White's bishop", "the black rook", "your knight", "my queen" (the coach plays the other side).
    const owner = before.match(/(?:\b(white|black)(?:'s)?|\b(your|my))\s+(?:(?:own|other|last|light-squared|dark-squared|king's|queen's|[a-h]-?)\s*)*$/i)
    if (owner) {
      const o = owner[1] ? owner[1].toLowerCase()[0] : owner[2].toLowerCase() === 'your' ? side : side === 'w' ? 'b' : 'w'
      if (!types.has(o + type)) problems.push(`names ${owner[0].trim()} ${m[1].toLowerCase()}, but that side has none`)
    }
  }
  const check = (type, sq) => {
    if (!at.get(sq)?.has(type)) problems.push(`says ${word(type)} on ${sq}, but it is not there`)
  }
  for (const m of t.matchAll(new RegExp(`\\b${NAME} (?:on|from) ${SQ}\\b`, 'gi'))) check(PIECES[m[1].toLowerCase()], m[2])
  for (const m of t.matchAll(new RegExp(`\\b${SQ}[- ]${NAME}\\b`, 'gi'))) check(PIECES[m[2].toLowerCase()], m[1])
  return problems
}

/** Every problem in a prepared lesson, as "lesson #exercise step: problem: text". */
export function auditLesson(lesson) {
  const out = []
  const first = lesson.exercises.find((e) => e.mode !== 'practice') ?? lesson.exercises[0]
  for (const m of lesson.name.matchAll(new RegExp(`\\b${NAME}\\b`, 'gi'))) {
    const type = PIECES[m[1].toLowerCase()]
    if (!snapshot([first.fen]).types.has(type)) out.push(`${lesson.id} title: names a ${word(type)}, but the first board has none`)
  }
  lesson.exercises.forEach((ex, n) => {
    const chess = new Chess(ex.fen)
    const where = (s) => `${lesson.id} #${n + 1} ${s}`
    for (const p of checkText(ex.intro, [ex.fen], ex.side)) out.push(`${where('intro')}: ${p}: "${ex.intro}"`)
    ex.moves.forEach((m, i) => {
      const before = chess.fen()
      chess.move(m.san)
      const after = chess.fen()
      const step = `move ${i + 1} ${m.san}`
      for (const p of checkText(m.prompt, [before, after], ex.side)) out.push(`${where(step + ' prompt')}: ${p}: "${m.prompt}"`)
      for (const p of checkText(m.note, [before, after], ex.side)) out.push(`${where(step + ' note')}: ${p}: "${m.note}"`)
    })
  })
  return out
}
