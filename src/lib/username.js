const ADJECTIVES = [
  'Swift', 'Clever', 'Brave', 'Quiet', 'Bold', 'Lucky', 'Sly', 'Noble', 'Witty', 'Calm',
  'Daring', 'Eager', 'Gentle', 'Happy', 'Jolly', 'Keen', 'Mighty', 'Nimble', 'Proud', 'Sharp',
]
const NOUNS = [
  'Knight', 'Bishop', 'Rook', 'Pawn', 'Queen', 'King', 'Gambit', 'Castle', 'Fianchetto', 'Tempo',
  'Fork', 'Pin', 'Skewer', 'Endgame', 'Opening', 'Checkmate', 'Zugzwang', 'Outpost',
]

export const USERNAME_MIN = 3
export const USERNAME_MAX = 20
const USERNAME_PATTERN = /^[A-Za-z0-9_-]+$/

function pick(list, rand) {
  return list[Math.floor(rand() * list.length)]
}

export function randomUsername(rand = Math.random) {
  const num = Math.floor(rand() * 900) + 100
  return `${pick(ADJECTIVES, rand)}${pick(NOUNS, rand)}${num}`
}

// Returns an error message, or null when the name is valid.
export function validateUsername(name) {
  const trimmed = (name ?? '').trim()
  if (trimmed.length < USERNAME_MIN) return `Use at least ${USERNAME_MIN} characters.`
  if (trimmed.length > USERNAME_MAX) return `Use at most ${USERNAME_MAX} characters.`
  if (!USERNAME_PATTERN.test(trimmed)) return 'Use letters, numbers, - or _ only.'
  return null
}
