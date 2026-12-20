// Coach voice, built on the browser's Web Speech API (speechSynthesis).
// It is free, needs no server, and works offline with the device's own voices.
// When speech is off or unsupported, say() waits for a reading time instead,
// so the lesson keeps the same rhythm with captions only.

import { useEffect, useState } from 'react'

const PIECE_WORD = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' }
const SAN = '(?:O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?)[+#]?'

// "Nf3" -> "knight to f3", "exd5" -> "e takes d5", "O-O" -> "castles kingside"
export function sanToSpeech(san) {
  const check = san.endsWith('#') ? ', checkmate' : san.endsWith('+') ? ', check' : ''
  const core = san.replace(/[+#]$/, '')
  if (core === 'O-O-O') return `castles queenside${check}`
  if (core === 'O-O') return `castles kingside${check}`
  const m = core.match(/^([KQRBN])?([a-h]?[1-8]?)(x)?([a-h][1-8])(?:=([QRBN]))?$/)
  if (!m) return san
  const [, piece, from, capture, to, promo] = m
  const words = []
  if (piece) {
    words.push(PIECE_WORD[piece])
    if (from) words.push(from)
    words.push(capture ? 'takes' : 'to', to)
  } else {
    if (capture) words.push(from, 'takes')
    words.push(to)
  }
  if (promo) words.push('promotes to', PIECE_WORD[promo])
  return words.join(' ') + check
}

// Turns chess notation inside a sentence into words the voice can say.
export function textToSpeech(text) {
  return text
    .replace(new RegExp(`\\b\\d+\\s?(?:\\.\\.\\.|…|\\.)\\s?(${SAN})`, 'g'), (_, san) => sanToSpeech(san))
    .replace(new RegExp(`(?:\\.\\.\\.|…)(${SAN})`, 'g'), (_, san) => sanToSpeech(san))
    .replace(new RegExp(`(?<![\\w-])(${SAN})(?![\\w-])`, 'g'), (_, san) => (/^[a-h][1-8]/.test(san) ? san : sanToSpeech(san)))
    .replace(/[–—]/g, ', ')
    .replace(/’/g, "'")
}

// Splits on sentence ends, without breaking notation such as "1.e4" or "3…d6".
export function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function readingTime(text) {
  return Math.max(900, Math.min(9000, text.length * 55))
}

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
export const speechSupported = !!synth && typeof window.SpeechSynthesisUtterance !== 'undefined'

const PREFERRED = /natural|neural|premium|enhanced|google us|google uk|samantha|aria|jenny|guy|daniel|karen|serena/i

export function pickVoice(voices, voiceURI) {
  if (!voices.length) return null
  const chosen = voiceURI && voices.find((v) => v.voiceURI === voiceURI)
  if (chosen) return chosen
  const english = voices.filter((v) => /^en(-|_|$)/i.test(v.lang))
  return english.find((v) => PREFERRED.test(v.name)) ?? english.find((v) => v.default) ?? english[0] ?? voices[0]
}

export function useVoices() {
  const [voices, setVoices] = useState(() => (speechSupported ? synth.getVoices() : []))
  useEffect(() => {
    if (!speechSupported) return
    const update = () => setVoices(synth.getVoices())
    update()
    synth.addEventListener?.('voiceschanged', update)
    return () => synth.removeEventListener?.('voiceschanged', update)
  }, [])
  return voices
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let token = 0

// Silences the current sentence without stopping the lesson flow (used when muting).
export function hushCurrent() {
  if (speechSupported) synth.cancel()
}

export function stopSpeaking() {
  token++
  if (speechSupported) synth.cancel()
}

/**
 * Speaks `text`, cancelling anything already being said.
 * opts: { enabled, voiceURI, rate, onSentence(index) }
 *   enabled may be a function, so muting mid-speech switches the rest to captions only.
 * Resolves true when finished, false when it was interrupted by another say() or stopSpeaking().
 */
export async function say(text, opts = {}) {
  stopSpeaking()
  const mine = token
  const sentences = splitSentences(text)
  const voiceOn = () => speechSupported && synth.getVoices().length > 0 && (typeof opts.enabled === 'function' ? opts.enabled() : !!opts.enabled)
  const voice = speechSupported ? pickVoice(synth.getVoices(), opts.voiceURI) : null
  const rate = opts.rate ?? 1

  for (let i = 0; i < sentences.length; i++) {
    if (mine !== token) return false
    opts.onSentence?.(i)
    if (!voiceOn()) {
      await sleep(readingTime(sentences[i]))
      continue
    }
    await new Promise((resolve) => {
      const u = new window.SpeechSynthesisUtterance(textToSpeech(sentences[i]))
      if (voice) u.voice = voice
      u.lang = voice?.lang ?? 'en-US'
      u.rate = rate
      let finished = false
      const finish = () => {
        if (finished) return
        finished = true
        clearTimeout(guard)
        resolve()
      }
      // Some browsers never fire onend; never let the lesson hang.
      const guard = setTimeout(finish, 2500 + (sentences[i].length * 110) / rate)
      u.onend = finish
      u.onerror = (e) => {
        // Blocked by autoplay rules or no voice available: fall back to reading time.
        if (e.error === 'not-allowed' || e.error === 'synthesis-failed' || e.error === 'synthesis-unavailable') {
          sleep(readingTime(sentences[i])).then(finish)
        } else finish()
      }
      synth.speak(u)
    })
  }
  return mine === token
}
