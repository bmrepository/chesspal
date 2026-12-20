// Endgames. Lines were checked with Stockfish. See src/data/lessons/index.js for the format.

export default [
  {
    id: 'endgame-opposition',
    name: 'The opposition',
    subtitle: 'King and pawn against king',
    side: 'w',
    summary: 'In king and pawn endings, the kings fight for key squares. Taking the opposition lets your king push the enemy king aside.',
    history:
      'The opposition is when the two kings face each other with one square between them. The side that does not have to move “has the opposition” and usually wins the fight.',
    ideas: [
      'Kings facing each other with one square between them are in opposition.',
      'Your king in front of your pawn is the key to winning.',
      'Push the enemy king aside, then escort the pawn home.',
    ],
    exercises: [
      {
        fen: '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1',
        intro: 'Your king is in front of your pawn and Black has to move. That is a winning position.',
        moves: [
          { san: 'Kd8', note: 'Black steps to the side.' },
          { san: 'Kf7', prompt: 'Step your king forward to the side, taking control of e7 and e8.', note: 'Your king now guards the squares in front of the pawn.' },
          { san: 'Kd7', note: 'Black tries to get in front of the pawn.' },
          { san: 'e6+', prompt: 'Push the pawn with check.', note: 'The pawn advances safely, protected by your king.' },
          { san: 'Kd6', note: 'Black attacks the pawn.' },
          { san: 'e7', prompt: 'Push again.', note: 'Your king guards e7 and e8.' },
          { san: 'Kd7', note: 'Too late.' },
          { san: 'e8=Q+', prompt: 'Promote!', note: 'A new queen, and an easy win.' },
        ],
      },
    ],
  },
  {
    id: 'endgame-square',
    name: 'The rule of the square',
    subtitle: 'Can the king catch the pawn?',
    side: 'w',
    summary: 'Imagine a square from the pawn to its promotion square. If the enemy king can’t step inside it, the pawn queens by itself.',
    history:
      'Counting moves in a pawn race is slow and easy to get wrong. The rule of the square lets you see the answer at a glance.',
    ideas: [
      'Draw a square from the pawn to the promotion rank.',
      'If the defending king can step into the square on its move, it catches the pawn.',
      'If not, just push the pawn: no help is needed.',
    ],
    exercises: [
      {
        fen: '8/8/8/8/8/7k/1P6/6K1 w - - 0 1',
        intro: 'After b4, picture a square with corners on b4, f4, f8 and b8. Black’s king on h3 can’t step inside it.',
        moves: [
          { san: 'b4', prompt: 'Push the pawn two squares.', note: 'Black’s king can’t reach the square.' },
          { san: 'Kg4', note: 'The king chases.' },
          { san: 'b5', prompt: 'Keep pushing.', note: 'The square shrinks as the pawn advances.' },
          { san: 'Kf5', note: 'Still outside.' },
          { san: 'b6', prompt: 'Push.', note: 'Nearly there.' },
          { san: 'Ke6', note: 'Too slow.' },
          { san: 'b7', prompt: 'Push again.', note: 'One step to go.' },
          { san: 'Kd7', note: 'The king arrives one move too late.' },
          { san: 'b8=Q', prompt: 'Promote.', note: 'The rule of the square was right.' },
        ],
      },
    ],
  },
  {
    id: 'endgame-lucena',
    name: 'The Lucena position',
    subtitle: 'Building a bridge',
    side: 'w',
    summary: 'The most important winning technique in rook endgames: use your rook as a bridge to shield your king from checks.',
    history:
      'It is named after Luis Ramírez de Lucena, who wrote one of the oldest surviving chess books in 1497. Every serious player knows how to build the bridge.',
    ideas: [
      'Cut the enemy king off with your rook.',
      'Bring your rook to the fourth rank.',
      'Walk your king out; when the checks come, block them with the rook.',
    ],
    exercises: [
      {
        fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
        intro: 'Your pawn is one step from promotion, but your own king is in the way, and Black’s rook is ready to check.',
        moves: [
          { san: 'Rd1+', prompt: 'Drive the black king away from the pawn with a check.', note: 'The king is pushed further from the pawn.' },
          { san: 'Ke7', note: 'Black’s king steps aside.' },
          { san: 'Rd4', prompt: 'Bring your rook to the fourth rank. This will be the bridge.', note: 'The rook waits on the fourth rank, ready to block checks.' },
          { san: 'Ra1', note: 'Black prepares to check from the side.' },
          { san: 'Kc7', prompt: 'Step your king out of the corner.', note: 'Now the checks begin.' },
          { san: 'Rc1+', note: 'Check.' },
          { san: 'Kb6', prompt: 'Walk towards your rook.', note: 'The king comes closer to the bridge.' },
          { san: 'Rb1+', note: 'Another check.' },
          { san: 'Kc6', prompt: 'Keep walking.', note: 'Nearly there.' },
          { san: 'Rc1+', note: 'Black keeps checking.' },
          { san: 'Kb5', prompt: 'Step to b5.', note: 'One more check is coming.' },
          { san: 'Rb1+', note: 'Check.' },
          { san: 'Rb4', prompt: 'Block the check with your rook. The bridge is built.', note: 'No more checks. Nothing can stop the pawn now.' },
        ],
      },
    ],
  },
  {
    id: 'endgame-philidor',
    name: 'The Philidor position',
    subtitle: 'How to defend a rook endgame',
    side: 'b',
    summary: 'The best-known way to draw a rook ending a pawn down: keep your rook on the third rank, then check from behind.',
    history:
      'François-André Danican Philidor, the best player of the 1700s and also a famous composer, showed this defence in 1777.',
    ideas: [
      'Keep your king in front of the pawn.',
      'Put your rook on the third rank from your side, so the enemy king can’t come forward.',
      'When the pawn steps up, swing the rook back and check from behind.',
    ],
    exercises: [
      {
        fen: '4k3/8/8/4PK2/8/8/7R/1r6 b - - 0 1',
        intro: 'You play Black, a pawn down. With the right setup this is a draw.',
        moves: [
          { san: 'Rb6', prompt: 'Put your rook on the sixth rank to keep White’s king out.', note: 'The rook on the sixth stops the white king from coming forward.' },
          { san: 'e6', note: 'White pushes the pawn to make progress, but now the king has no shelter.' },
          { san: 'Rb1', prompt: 'Now swing your rook all the way back to check from behind.', note: 'From far away, the rook can check the king from behind.' },
          { san: 'Kf6', note: 'White’s king steps forward to support the pawn.' },
          { san: 'Rf1+', prompt: 'Start checking.', note: 'Check from behind.' },
          { san: 'Ke5', note: 'The king has no shelter from the checks.' },
          { san: 'Re1+', prompt: 'Keep checking.', note: 'White cannot escape the checks. It is a draw.' },
        ],
      },
    ],
  },
]
