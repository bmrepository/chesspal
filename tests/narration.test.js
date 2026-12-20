import { describe, it, expect } from 'vitest'
import { LESSONS } from '../src/data/lessons/index.js'
import { auditLesson, checkText } from './narration.js'

describe('narration matches the board', () => {
  it('catches the kinds of mistakes it is meant to catch', () => {
    const rookOnly = '7k/8/8/8/8/8/8/R3K3 w - - 0 1'
    expect(checkText('The bishop moves diagonally.', [rookOnly])).not.toEqual([])
    expect(checkText('The knight on a1 is strong.', [rookOnly])).not.toEqual([])
    expect(checkText('The a1 rook is strong.', [rookOnly])).toEqual([])
    expect(checkText('Black’s rook attacks.', [rookOnly])).not.toEqual([])
    expect(checkText('Your rook attacks.', [rookOnly], 'w')).toEqual([])
    expect(checkText('Move like a bishop, then make a new queen.', [rookOnly])).toEqual([])
    const lesson = {
      id: 'x',
      name: 'The rook and the bishop',
      exercises: [{ fen: rookOnly, side: 'w', mode: 'both', moves: [{ san: 'Ra2', note: 'The rook moves.' }] }],
    }
    expect(auditLesson(lesson)).toEqual(['x title: names a bishop, but the first board has none'])
  })

  for (const lesson of LESSONS) {
    it(lesson.name, () => {
      expect(auditLesson(lesson)).toEqual([])
    })
  }
})
