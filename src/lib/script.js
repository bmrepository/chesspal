// Everything Pal the coach says, in one place.
//
// The coach's voice is pre-recorded (see scripts/render-voice.mjs), so every spoken line
// must come from these functions. Lines that would include the player's name are built
// twice: with the name for the caption, and without it (`name = null`) for the recording.

export const PRAISE = ['Good move!', 'Nice!', 'Exactly right!', 'Well done!', 'Correct!', 'That’s the one!']
export const QUIZ_PROMPT = 'Your move. Play the next move of the line.'
export const HINT_TEXT = 'Move the highlighted piece.'

export const sideName = (opening) => (opening.side === 'w' ? 'White' : 'Black')
export const otherName = (opening) => (opening.side === 'w' ? 'Black' : 'White')
export const moverName = (ply) => (ply % 2 === 0 ? 'White' : 'Black')

export function moveLabel(ply, san) {
  const n = Math.floor(ply / 2) + 1
  return ply % 2 === 0 ? `${n}.${san}` : `${n}…${san}`
}

export function introText(opening, name) {
  return (
    `${name ? `Welcome, ${name}!` : 'Welcome!'} I’m Pal, your chess coach. Today we’re learning the ${opening.name}. ${opening.history} ` +
    `Here’s what to focus on. ${opening.ideas.join(' ')} First, watch me play the main line. Then it’s your turn to play it as ${sideName(opening)}.`
  )
}

// Spoken before each demo move's note, e.g. "White plays Nf3."
export const demoPrefix = (ply, san) => `${moverName(ply)} plays ${san}.`

export function demoOutro(opening) {
  return `That’s the main line of the ${opening.name}. Now it’s your turn! You play ${sideName(opening)}, and I’ll play ${otherName(opening)}. If you get stuck, press Hint.`
}

export const opponentPrefix = (san) => `I play ${san}.`

export function wrongText(opening, tries) {
  return `Not quite. That’s a legal move, but it isn’t the ${opening.name} move here. ${tries >= 2 ? 'Look at the highlighted piece.' : 'Try again.'}`
}

export const showMoveText = (ply, san) => `The move is ${moveLabel(ply, san)}. Play it on the board.`

export function finishText(opening, name) {
  return `${name ? `Excellent work, ${name}!` : 'Excellent work!'} You played the whole ${opening.name}. Remember: ${opening.ideas.join(' ')} Try it again in quiz mode, or move on to the next opening.`
}

export function previewText(name) {
  return `${name ? `Hi ${name}!` : 'Hi!'} I’m Pal, your chess coach. Let’s learn some openings together.`
}

/** Every line the coach can say, for pre-recording. */
export function allLines(openings) {
  const lines = [QUIZ_PROMPT, HINT_TEXT, previewText(null), ...PRAISE]
  for (const o of openings) {
    lines.push(introText(o, null), demoOutro(o), wrongText(o, 1), wrongText(o, 2), finishText(o, null))
    o.moves.forEach((m, i) => {
      lines.push(demoPrefix(i, m.san), m.note)
      const studentMove = (i % 2 === 0 ? 'w' : 'b') === o.side
      if (studentMove) lines.push(m.prompt, showMoveText(i, m.san))
      else lines.push(opponentPrefix(m.san))
    })
  }
  return lines
}
