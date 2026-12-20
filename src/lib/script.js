// Everything Pal the coach says, in one place.
//
// The coach's voice is pre-recorded (see scripts/render-voice.mjs), so every spoken line
// must come from these functions. Lines that would include the player's name are built
// twice: with the name for the caption, and without it (`name = null`) for the recording.

import { Chess } from 'chess.js'

export const PRAISE = ['Good move!', 'Nice!', 'Exactly right!', 'Well done!', 'Correct!', 'That’s the one!']
export const QUIZ_PROMPT = 'Your move. Play the next move of the line.'
export const HINT_TEXT = 'Move the highlighted piece.'
export const NEXT_EXERCISE = 'Well done! Let’s try the next one.'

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
      `Here’s what to focus on. ${lesson.ideas.join(' ')} First, watch me play the main line. Then it’s your turn to play it as ${colourName(lesson.side)}.`
    )
  }
  const plan = practiceList(lesson).length === 0
    ? 'Sit back and watch.'
    : demoList(lesson).length === 0
      ? 'Let’s get straight to it.'
      : 'First, watch me show you how it works. Then it’s your turn.'
  return `${greet} I’m Pal, your chess coach. Today’s lesson: ${lesson.name}. ${lesson.history} Here’s what to focus on. ${lesson.ideas.join(' ')} ${plan}`
}

// Spoken before each demo move's note, e.g. "White plays Nf3."
export const demoPrefix = (colour, san) => `${colourName(colour)} plays ${san}.`

export function demoOutro(lesson) {
  if (isOpening(lesson)) {
    return `That’s the main line of the ${lesson.name}. Now it’s your turn! You play ${colourName(lesson.side)}, and I’ll play ${colourName(otherColour(lesson.side))}. If you get stuck, press Hint.`
  }
  return 'Now it’s your turn! If you get stuck, press Hint.'
}

export const opponentPrefix = (san) => `I play ${san}.`

export function wrongText(lesson, tries) {
  const what = isOpening(lesson) ? `the ${lesson.name} move here` : 'the move we’re looking for'
  return `Not quite. That’s a legal move, but it isn’t ${what}. ${tries >= 2 ? 'Look at the highlighted piece.' : 'Try again.'}`
}

export const showMoveText = (label) => `The move is ${label}. Play it on the board.`

export function finishText(lesson, name) {
  const greet = name ? `Excellent work, ${name}!` : 'Excellent work!'
  if (isOpening(lesson)) {
    return `${greet} You played the whole ${lesson.name}. Remember: ${lesson.ideas.join(' ')} Try it again in quiz mode, or move on to the next opening.`
  }
  return `${greet} You’ve finished this lesson. Remember: ${lesson.ideas.join(' ')} Try it again, or move on to the next lesson.`
}

export function previewText(name) {
  return `${name ? `Hi ${name}!` : 'Hi!'} I’m Pal, your chess coach. Let’s learn some openings together.`
}

/** Every line the coach can say, for pre-recording. */
export function allLines(lessons) {
  const lines = [QUIZ_PROMPT, HINT_TEXT, NEXT_EXERCISE, previewText(null), ...PRAISE]
  for (const lesson of lessons) {
    lines.push(introText(lesson, null), finishText(lesson, null), wrongText(lesson, 1), wrongText(lesson, 2))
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
