// Everything Pal the coach says, in one place.
//
// The coach's voice is pre-recorded (see scripts/render-voice.mjs), so every spoken line
// must come from these functions. Lines that would include the player's name are built
// twice: with the name for the caption, and without it (`name = null`) for the recording.

import { Chess } from 'chess.js'

// Pal is warm and upbeat. There are no "legal" or "illegal" moves in Pal's vocabulary:
// a move is just the one we're looking for, or not yet.
export const PRAISE = [
  'Great move!',
  'Nice one!',
  'Spot on!',
  'You got it!',
  'Brilliant!',
  'That’s the one!',
  'Perfect!',
  'Lovely move!',
]
// First miss: friendly and short, so the student can just try again.
export const RETRY = [
  'Ooh, not that one. Have another go!',
  'Nice idea, but there’s a better move here. Try again!',
  'Not quite. Take another look, you’ve got this.',
  'Hmm, that’s not the move we’re after. Give it another try!',
  'So close! Have another look.',
]
// Second miss onwards: the board highlights the piece to move.
export const RETRY_HELP = [
  'No worries, this one’s tricky. I’ve lit up the piece to move.',
  'Let me give you a clue. Try the highlighted piece.',
  'You’re nearly there! The highlighted piece is the one to move.',
]
export const NEXT_EXERCISE = [
  'Nicely done! On to the next one.',
  'Great job! Here comes the next challenge.',
  'You’re on a roll! Let’s try another.',
]
export const QUIZ_PROMPT = 'Your move! What comes next?'
export const HINT_TEXT = 'Here’s a clue. Move the highlighted piece.'

export const pick = (list, random = Math.random) => list[Math.floor(random() * list.length)]

export const colourName = (c) => (c === 'w' ? 'White' : 'Black')
export const otherColour = (c) => (c === 'w' ? 'b' : 'w')

const isOpening = (lesson) => lesson.section === 'openings'
const demoList = (lesson) => lesson.exercises.filter((e) => e.mode !== 'practice')
const practiceList = (lesson) => lesson.exercises.filter((e) => e.mode !== 'demo')

// Move label from the position before the move, e.g. "1.e4" or "3…d6".
export function moveLabel(fen, san) {
  const [, turn, , , , full] = fen.split(' ')
  return turn === 'w' ? `${full}.${san}` : `${full}…${san}`
}

export function introText(lesson, name) {
  const greet = name ? `Welcome, ${name}!` : 'Welcome!'
  if (isOpening(lesson)) {
    return (
      `${greet} I’m Pal, your chess coach. Today we’re learning the ${lesson.name}. ${lesson.history} ` +
      `Here’s what to look out for. ${lesson.ideas.join(' ')} First, watch me play the main line. Then it’s your turn to play it as ${colourName(lesson.side)}.`
    )
  }
  const plan = practiceList(lesson).length === 0
    ? 'Sit back and enjoy the show.'
    : demoList(lesson).length === 0
      ? 'Let’s jump straight in.'
      : 'First, I’ll show you how it works. Then it’s your turn.'
  return `${greet} I’m Pal, your chess coach. Today’s lesson: ${lesson.name}. ${lesson.history} Here’s what to look out for. ${lesson.ideas.join(' ')} ${plan}`
}

// Spoken before each demo move's note, e.g. "White plays Nf3."
export const demoPrefix = (colour, san) => `${colourName(colour)} plays ${san}.`

export function demoOutro(lesson) {
  if (isOpening(lesson)) {
    return `That’s the main line of the ${lesson.name}. Now it’s your turn! You’re ${colourName(lesson.side)}, and I’ll be ${colourName(otherColour(lesson.side))}. If you get stuck, just press Hint.`
  }
  return 'Now it’s your turn! If you get stuck, just press Hint.'
}

export const opponentPrefix = (san) => `I play ${san}.`

// Every line Pal may say after a move that isn't the one we're looking for.
export function wrongLines(lesson, tries) {
  if (tries >= 2) return RETRY_HELP
  return isOpening(lesson) ? [...RETRY, `Good thinking, but in the ${lesson.name} we play something else here. Try again!`] : RETRY
}

export const wrongText = (lesson, tries, random = Math.random) => pick(wrongLines(lesson, tries), random)

export const showMoveText = (label) => `The move is ${label}. Go ahead and play it on the board.`

export function finishText(lesson, name) {
  const greet = name ? `Amazing work, ${name}!` : 'Amazing work!'
  if (isOpening(lesson)) {
    return `${greet} You played the whole ${lesson.name}. Quick recap: ${lesson.ideas.join(' ')} Try it again in quiz mode, or jump into the next opening whenever you’re ready.`
  }
  return `${greet} You’ve finished this lesson. Quick recap: ${lesson.ideas.join(' ')} Play it again any time, or head on to the next lesson whenever you’re ready.`
}

export function previewText(name) {
  return `${name ? `Hi ${name}!` : 'Hi!'} I’m Pal, your chess coach. Let’s learn some chess together.`
}

/** Every line the coach can say, for pre-recording. */
export function allLines(lessons) {
  const lines = [QUIZ_PROMPT, HINT_TEXT, previewText(null), ...PRAISE, ...NEXT_EXERCISE]
  for (const lesson of lessons) {
    lines.push(introText(lesson, null), finishText(lesson, null), ...wrongLines(lesson, 1), ...wrongLines(lesson, 2))
    if (practiceList(lesson).length && demoList(lesson).length) lines.push(demoOutro(lesson))
    for (const ex of lesson.exercises) {
      if (ex.intro) lines.push(ex.intro)
      const chess = new Chess(ex.fen)
      for (const m of ex.moves) {
        const fen = chess.fen()
        const mover = chess.turn()
        chess.move(m.san)
        lines.push(m.note)
        if (ex.mode !== 'practice') lines.push(demoPrefix(mover, m.san))
        if (ex.mode === 'demo') continue
        if (mover === ex.side) lines.push(m.prompt, showMoveText(moveLabel(fen, m.san)))
        else lines.push(opponentPrefix(m.san))
      }
    }
  }
  return lines.filter(Boolean)
}
