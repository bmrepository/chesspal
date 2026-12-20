import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'
import { LESSONS, SECTIONS } from '../src/data/lessons/index.js'

describe('lessons', () => {
  it('has unique ids and known sections', () => {
    const ids = LESSONS.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const l of LESSONS) expect(SECTIONS.some((s) => s.id === l.section), l.id).toBe(true)
    for (const s of SECTIONS) expect(LESSONS.some((l) => l.section === s.id), s.id).toBe(true)
  })

  for (const lesson of LESSONS) {
    describe(lesson.name, () => {
      it('has the text the coach needs', () => {
        expect(lesson.history).toBeTruthy()
        expect(lesson.summary).toBeTruthy()
        expect(lesson.ideas.length).toBeGreaterThan(0)
        expect(lesson.exercises.length).toBeGreaterThan(0)
      })

      lesson.exercises.forEach((ex, n) => {
        it(`exercise ${n + 1} is a legal line with notes and prompts`, () => {
          const chess = new Chess(ex.fen)
          expect(['both', 'demo', 'practice']).toContain(ex.mode)
          ex.moves.forEach((m, i) => {
            const mover = chess.turn()
            const played = chess.move(m.san, { strict: true })
            expect(played.san, `${lesson.id} #${n + 1} move ${i}`).toBe(m.san)
            expect(m.note, `${lesson.id} #${n + 1} note ${i}`).toBeTruthy()
            if (mover === ex.side && ex.mode !== 'demo') expect(m.prompt, `${lesson.id} #${n + 1} prompt ${i}`).toBeTruthy()
          })
          // A practice exercise must give the student at least one move.
          if (ex.mode !== 'demo') {
            const replay = new Chess(ex.fen)
            const studentMoves = ex.moves.filter(() => {
              const t = replay.turn()
              replay.move(ex.moves[replay.history().length].san)
              return t === ex.side
            })
            expect(studentMoves.length).toBeGreaterThan(0)
          }
          // A move marked with # must really be checkmate.
          if (ex.moves.at(-1).san.endsWith('#')) expect(chess.isCheckmate()).toBe(true)
        })
      })
    })
  }
})
