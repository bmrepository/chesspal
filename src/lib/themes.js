// Board themes. "green" follows the familiar green and cream board;
// "wood" follows the classic brown and tan board.
export const THEMES = {
  green: {
    id: 'green',
    name: 'Green',
    light: '#ebecd0',
    dark: '#739552',
    lightHighlight: '#f5f682',
    darkHighlight: '#b9ca43',
    hint: 'rgba(66, 135, 245, 0.55)',
    dot: 'rgba(0, 0, 0, 0.18)',
  },
  wood: {
    id: 'wood',
    name: 'Brown wood',
    light: '#f0d9b5',
    dark: '#b58863',
    lightHighlight: '#f7ec74',
    darkHighlight: '#dac34b',
    hint: 'rgba(30, 110, 200, 0.5)',
    dot: 'rgba(0, 0, 0, 0.2)',
  },
}

export const DEFAULT_THEME = 'green'
