import { describe, it, expect } from 'vitest'
import { LESSONS } from '../src/data/lessons/index.js'
import { allLines, finishText, introText, previewText } from '../src/lib/script.js'
import { clipKey, normalizeForKey, splitSentences } from '../src/lib/speech.js'
import manifest from '../src/data/voice-manifest.json'

describe('coach script', () => {
  it('names the player only in the caption, never in the recorded version', () => {
    const o = LESSONS.find((l) => l.section === 'openings')
    expect(introText(o, 'Matt_99')).toMatch(/^Welcome, Matt_99!/)
    expect(introText(o, null)).toMatch(/^Welcome!/)
    for (const [withName, without] of [
      [introText(o, 'Matt_99'), introText(o, null)],
      [finishText(o, 'Matt_99'), finishText(o, null)],
      [previewText('Matt_99'), previewText(null)],
    ]) {
      expect(splitSentences(withName).length).toBe(splitSentences(without).length)
    }
  })

  it('never talks about legal or illegal moves', () => {
    for (const line of allLines(LESSONS)) expect(line).not.toMatch(/\b(il)?legal(ly)?\b/i)
  })

  it('has no clip key collisions', () => {
    const byKey = new Map()
    for (const line of allLines(LESSONS)) {
      for (const s of splitSentences(line)) {
        const k = clipKey(s)
        // Sentences that sound the same (e.g. "The move is 4.c3." and "The move is 8.c3.") share a clip.
        if (byKey.has(k)) expect(byKey.get(k)).toBe(normalizeForKey(s))
        byKey.set(k, normalizeForKey(s))
      }
    }
  })

  it('has a recording for every line when recordings exist', () => {
    const keys = Object.keys(manifest.clips)
    if (keys.length === 0) return
    const missing = []
    for (const line of allLines(LESSONS)) for (const s of splitSentences(line)) if (!manifest.clips[clipKey(s)]) missing.push(s)
    expect(missing).toEqual([])
  })
})
