// Middlegame strategy. See src/data/lessons/index.js for the format.

export default [
  {
    id: 'strategy-open-files',
    name: 'Rooks on open files',
    subtitle: 'And the seventh rank',
    side: 'w',
    summary: 'Rooks need open lines. Put them on files with no pawns, then invade the seventh rank.',
    history:
      'An open file is a column with no pawns on it. The great teacher Aron Nimzowitsch said a rook on an open file aims at the seventh rank, where the enemy pawns stand undefended.',
    ideas: [
      'Place your rooks on open files.',
      'A rook on the seventh rank attacks pawns and traps the enemy king.',
      'Two rooks doubled on the same file are twice as strong.',
    ],
    exercises: [
      {
        fen: 'r4rk1/pp3ppp/2p5/8/8/1P6/P1P2PPP/R4RK1 w - - 0 1',
        intro: 'The d-file and the e-file are open. Whoever controls them will have the better rooks.',
        moves: [
          { san: 'Rfe1', prompt: 'Take the open e-file with a rook.', note: 'The rook grabs the open e-file.' },
          { san: 'Rfd8', note: 'Black takes the d-file.' },
          { san: 'Re7', prompt: 'Invade the seventh rank.', note: 'The rook on the seventh attacks the b7 pawn.' },
          { san: 'b6', note: 'Black saves the pawn.' },
          { san: 'Rae1', prompt: 'Bring your other rook to the e-file.', note: 'The rooks are connected and White controls the e-file. White’s rooks are more active than Black’s.' },
        ],
      },
    ],
  },
  {
    id: 'strategy-outpost',
    name: 'The knight outpost',
    subtitle: 'A square the enemy pawns can’t reach',
    side: 'w',
    summary: 'An outpost is a square in the enemy half that no enemy pawn can attack. A knight placed there is a monster.',
    history:
      'Knights are short-range pieces, so they love safe, advanced posts. Black’s pawns on d6 and e5 have left a hole on d5 that no black pawn can ever attack.',
    ideas: [
      'Look for holes: squares the enemy pawns can no longer guard.',
      'Knights are the best pieces for outposts.',
      'Support the outpost with your own pieces so it can’t be traded off easily.',
    ],
    exercises: [
      {
        fen: '2r2rk1/1p2bppp/p2p4/4p3/4P3/2N5/PPP2PPP/2R2RK1 w - - 0 1',
        intro: 'Look at d5. No black pawn can ever attack it.',
        moves: [
          { san: 'Nd5', prompt: 'Put your knight on the outpost.', note: 'The knight on d5 can never be chased away by a pawn.' },
          { san: 'Bd8', note: 'Black avoids trading the bishop for the knight.' },
          { san: 'c4', prompt: 'Support the knight with a pawn.', note: 'Now the knight is protected by a pawn as well.' },
          { san: 'g6', note: 'Black waits.' },
          { san: 'Rc3', prompt: 'Bring a rook up to join the game.', note: 'The knight on d5 is White’s best piece, and White can slowly improve the rest.' },
        ],
      },
    ],
  },
  {
    id: 'strategy-passed-pawn',
    name: 'Passed pawns',
    subtitle: 'Pawns must be pushed',
    side: 'w',
    summary: 'A passed pawn has no enemy pawns in front of it or on the files beside it. It can march all the way to promotion.',
    history:
      'Nimzowitsch famously wrote that a passed pawn is a criminal which should be kept under lock and key. If you have one, push it; if your opponent has one, block it.',
    ideas: [
      'A passed pawn has no enemy pawns blocking or guarding its path.',
      'The further advanced it is, the more dangerous it becomes.',
      'Push it when the enemy king is too far away to stop it.',
    ],
    exercises: [
      {
        fen: '6k1/5ppp/8/1P6/8/8/5PPP/6K1 w - - 0 1',
        intro: 'White’s b-pawn is passed, and Black’s king is far away.',
        moves: [
          { san: 'b6', prompt: 'Push your passed pawn.', note: 'The pawn races ahead.' },
          { san: 'Kf8', note: 'Black’s king hurries over.' },
          { san: 'b7', prompt: 'Keep pushing.', note: 'One step from promotion.' },
          { san: 'Ke7', note: 'Too slow.' },
          { san: 'b8=Q', prompt: 'Promote to a queen.', note: 'A new queen. Passed pawns win games.' },
        ],
      },
    ],
  },
]
