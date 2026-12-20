import { describe, it, expect } from 'vitest'
import { sanToSpeech, textToSpeech, splitSentences } from '../src/lib/speech.js'

describe('speech helpers', () => {
  it('reads SAN as words', () => {
    expect(sanToSpeech('Nf3')).toBe('knight to f3')
    expect(sanToSpeech('e4')).toBe('e4')
    expect(sanToSpeech('exd5')).toBe('e takes d5')
    expect(sanToSpeech('Nbd7')).toBe('knight b to d7')
    expect(sanToSpeech('Bxc6+')).toBe('bishop takes c6, check')
    expect(sanToSpeech('O-O')).toBe('castles kingside')
    expect(sanToSpeech('O-O-O')).toBe('castles queenside')
    expect(sanToSpeech('e8=Q#')).toBe('e8 promotes to queen, checkmate')
  })

  it('reads notation inside sentences', () => {
    expect(textToSpeech('2.Nf3 develops.')).toBe('knight to f3 develops.')
    expect(textToSpeech('3…d6! Taking on e4 runs into Qe2.')).toBe('d6! Taking on e4 runs into queen to e2.')
    expect(textToSpeech('Strike with …c5 and …f6.')).toBe('Strike with c5 and f6.')
    expect(textToSpeech('Then Bxc6 followed by Nxe5 and O-O.')).toBe('Then bishop takes c6 followed by knight takes e5 and castles kingside.')
    expect(textToSpeech('ECO B20–B99')).toBe('ECO B20, B99')
  })

  it('splits sentences without breaking notation', () => {
    expect(splitSentences('1.e4 takes space. 1…e5 answers! Good?')).toEqual(['1.e4 takes space.', '1…e5 answers!', 'Good?'])
  })
})
