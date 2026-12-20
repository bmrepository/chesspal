// Records every line Pal can say (src/lib/script.js) with the Kokoro text-to-speech model,
// and writes public/voice/<voice>/<key>.mp3 plus src/data/voice-manifest.json.
//
// Usage (needs ffmpeg on PATH; downloads the ~330 MB full-quality model on first run):
//   npm install --no-save kokoro-js
//   npm run voice
//
// Only sentences without a recording are rendered, so re-running after a script change is quick.
// Pass --force to re-record everything.

import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LESSONS } from '../src/data/lessons/index.js'
import { allLines } from '../src/lib/script.js'
import { clipKey, normalizeForKey, splitSentences, textToSpeech } from '../src/lib/speech.js'

// Pal's voice. American English, because British voices say "pawn" exactly like "porn".
// Pass --voice=<kokoro voice> to try another, e.g. --voice=af_bella.
const KOKORO_VOICE = process.argv.find((a) => a.startsWith('--voice='))?.slice(8) ?? 'af_heart'
const VOICE = KOKORO_VOICE.replace(/^[ab][fm]_/, '')
const force = process.argv.includes('--force')
const outDir = new URL(`../public/voice/${VOICE}/`, import.meta.url).pathname
const manifestPath = new URL('../src/data/voice-manifest.json', import.meta.url).pathname
mkdirSync(outDir, { recursive: true })

// Unique sentences, keyed the same way the app looks them up.
const sentences = new Map()
for (const line of allLines(LESSONS)) {
  for (const s of splitSentences(line)) sentences.set(clipKey(s), s)
}

// Guard against hash collisions between different sentences.
const seen = new Map()
for (const [key, s] of sentences) {
  const norm = normalizeForKey(s)
  if (seen.has(key) && seen.get(key) !== norm) throw new Error(`Hash collision: "${s}"`)
  seen.set(key, norm)
}

const todo = [...sentences].filter(([key]) => force || !existsSync(join(outDir, `${key}.mp3`)))
console.log(`${sentences.size} sentences, ${todo.length} to record`)

if (todo.length) {
  const { KokoroTTS } = await import('kokoro-js')
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' })
  let n = 0
  for (const [key, s] of todo) {
    const audio = await tts.generate(textToSpeech(s), { voice: KOKORO_VOICE })
    const wav = join(tmpdir(), `pal-${key}.wav`)
    await audio.save(wav)
    // Mono MP3, trimmed of trailing silence, small enough to ship with the app.
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-af', 'areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
      '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '64k', join(outDir, `${key}.mp3`)])
    unlinkSync(wav)
    if (++n % 25 === 0) console.log(`${n}/${todo.length}`)
  }
}

// Remove clips that are no longer used, then write the manifest.
for (const f of readdirSync(outDir)) {
  if (f.endsWith('.mp3') && !sentences.has(f.slice(0, -4))) unlinkSync(join(outDir, f))
}
const clips = Object.fromEntries([...sentences.keys()].sort().map((k) => [k, 1]))
const old = existsSync(manifestPath) ? readFileSync(manifestPath, 'utf8') : ''
const next = JSON.stringify({ voice: VOICE, model: 'Kokoro-82M v1.0', kokoroVoice: KOKORO_VOICE, clips }, null, 0) + '\n'
if (old !== next) writeFileSync(manifestPath, next)
console.log('done')
