import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'
import { OPENINGS } from '../src/data/openings.js'

describe('opening lessons', () => {
  it('has unique ids', () => {
    const ids = OPENINGS.map((o) => o.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const opening of OPENINGS) {
    describe(opening.name, () => {
      it('is a legal line', () => {
        const chess = new Chess()
        for (const m of opening.moves) {
          const played = chess.move(m.san, { strict: true })
          expect(played.san).toBe(m.san)
        }
      })

      it("has a history, a prompt for every student move and a note for every move", () => {
        expect(opening.history).toBeTruthy()
        opening.moves.forEach((m, i) => {
          const mover = i % 2 === 0 ? 'w' : 'b'
          expect(m.note, `${opening.id} move ${i}`).toBeTruthy()
          if (mover === opening.side) expect(m.prompt, `${opening.id} move ${i}`).toBeTruthy()
        })
      })
    })
  }
})
