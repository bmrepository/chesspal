// Coach voice.
// By default Pal speaks with pre-recorded clips (an open-source Kokoro voice, rendered at build
// time). Players can switch to their device's own voices (Web Speech API) in Settings.
// When the voice is off or unavailable, say() waits for a reading time instead,
// so the lesson keeps the same rhythm with captions only.

import { useEffect, useState } from 'react'
import voiceManifest from '../data/voice-manifest.json' with { type: 'json' }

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

// ---- Pre-recorded coach voice ("Pal", Kokoro voice af_heart) ----
// scripts/render-voice.mjs records every sentence of src/lib/script.js and lists the
// files in src/data/voice-manifest.json. Clips are found by a hash of the spoken words.

export function normalizeForKey(sentence) {
  return textToSpeech(sentence).replace(/\s+/g, ' ').trim().toLowerCase()
}

// 32-bit FNV-1a, as 8 hex characters.
export function clipKey(sentence) {
  const s = normalizeForKey(sentence)
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

const CLIP_BASE = `${import.meta.env?.BASE_URL ?? '/'}voice/${voiceManifest.voice}/`
export const hasRecordings = Object.keys(voiceManifest.clips).length > 0

export function clipUrl(sentence) {
  const key = clipKey(sentence)
  return voiceManifest.clips[key] ? `${CLIP_BASE}${key}.mp3` : null
}

const SILENCE =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='
let audioEl = null
let pendingClip = null // resolve() of the clip that is playing

function audio() {
  if (!audioEl && typeof Audio !== 'undefined') {
    audioEl = new Audio()
    audioEl.preload = 'auto'
  }
  return audioEl
}

// Call from a click handler: mobile browsers only allow audio that starts from a user gesture,
// and reusing one unlocked <audio> element keeps later clips playing.
export function primeAudio() {
  const el = audio()
  if (!el || el.dataset.primed) return
  el.dataset.primed = '1'
  if (el.paused && !el.src) {
    el.src = SILENCE
    el.play().catch(() => {})
  }
}

// Clips are fetched as whole files (not streamed), so the service worker can cache them,
// and the next sentence can load while the current one plays.
const clipBlobs = new Map()
function loadClip(url) {
  if (!clipBlobs.has(url)) {
    const p = fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.statusText))))
      .then((b) => URL.createObjectURL(b))
    p.catch(() => clipBlobs.delete(url))
    clipBlobs.set(url, p)
  }
  return clipBlobs.get(url)
}

function endClip() {
  const done = pendingClip
  pendingClip = null
  done?.()
}

async function playClip(url, rate, isCurrent) {
  const el = audio()
  let src
  try {
    src = await loadClip(url)
  } catch {
    return false
  }
  if (!isCurrent()) return true
  return new Promise((resolve) => {
    endClip()
    let settled = false
    const finish = (ok) => {
      if (settled) return
      settled = true
      clearTimeout(guard)
      el.onended = el.onerror = null
      if (pendingClip === stop) pendingClip = null
      resolve(ok)
    }
    const stop = () => finish(true)
    pendingClip = stop
    const guard = setTimeout(() => finish(true), 30000)
    el.onended = () => finish(true)
    el.onerror = () => finish(false)
    el.src = src
    el.playbackRate = rate
    el.play().catch(() => finish(false))
  })
}

// ---- Speaking ----

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let token = 0

// Silences the current sentence without stopping the lesson flow (used when muting).
export function hushCurrent() {
  if (speechSupported) synth.cancel()
  if (audioEl && !audioEl.paused) audioEl.pause()
  endClip()
}

export function stopSpeaking() {
  token++
  hushCurrent()
}

function speakDevice(sentence, voice, rate) {
  return new Promise((resolve) => {
    const u = new window.SpeechSynthesisUtterance(textToSpeech(sentence))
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
    const guard = setTimeout(finish, 2500 + (sentence.length * 110) / rate)
    u.onend = finish
    u.onerror = (e) => {
      // Blocked by autoplay rules or no voice available: fall back to reading time.
      if (e.error === 'not-allowed' || e.error === 'synthesis-failed' || e.error === 'synthesis-unavailable') {
        sleep(readingTime(sentence)).then(finish)
      } else finish()
    }
    synth.speak(u)
  })
}

/**
 * Speaks `text` sentence by sentence, cancelling anything already being said.
 * opts:
 *   enabled     boolean or function (so muting mid-speech switches the rest to captions only)
 *   source      'pal' plays the pre-recorded coach voice; 'device' uses the browser's voices.
 *               Sentences without a recording fall back to the device voice.
 *   voiceURI, rate, onSentence(index)
 *   audioText   the same text without the player's name, used to find recordings
 * Resolves true when finished, false when interrupted by another say() or stopSpeaking().
 */
export async function say(text, opts = {}) {
  stopSpeaking()
  const mine = token
  const sentences = splitSentences(text)
  const audioSentences = opts.audioText ? splitSentences(opts.audioText) : sentences
  const enabled = () => (typeof opts.enabled === 'function' ? opts.enabled() : !!opts.enabled)
  const deviceReady = () => speechSupported && synth.getVoices().length > 0
  const voice = speechSupported ? pickVoice(synth.getVoices(), opts.voiceURI) : null
  const rate = opts.rate ?? 1

  for (let i = 0; i < sentences.length; i++) {
    if (mine !== token) return false
    opts.onSentence?.(i)
    const forAudio = audioSentences.length === sentences.length ? audioSentences[i] : sentences[i]
    const url = opts.source !== 'device' && enabled() ? clipUrl(forAudio) : null
    if (url && audio()) {
      const next = audioSentences.length === sentences.length ? audioSentences[i + 1] : sentences[i + 1]
      const nextUrl = next ? clipUrl(next) : null
      if (nextUrl) loadClip(nextUrl).catch(() => {})
      const ok = await playClip(url, rate, () => mine === token)
      if (ok || mine !== token) continue
    }
    if (enabled() && deviceReady()) await speakDevice(sentences[i], voice, rate)
    else await sleep(readingTime(sentences[i]))
  }
  return mine === token
}
