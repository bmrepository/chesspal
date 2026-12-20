// Tactics: a short demonstration of each idea, then puzzles.
// Puzzle positions were checked with Stockfish so that the solution is the clear best move.
// See src/data/lessons/index.js for the lesson format.

export default [
  {
    id: 'tactic-fork',
    name: 'The fork',
    subtitle: 'Attack two things at once',
    side: 'w',
    summary: 'A fork is one piece attacking two enemy pieces at the same time. Your opponent can only save one.',
    history:
      'The knight is the most famous forking piece, because its jump is hard to see coming. But every piece can fork, even a humble pawn.',
    ideas: [
      'Look for squares where one of your pieces attacks two enemy pieces.',
      'Forks with check are strongest: the king must move, and you take the other piece.',
      'Knights, queens and pawns are the best forking pieces.',
    ],
    exercises: [
      {
        title: 'The knight fork',
        mode: 'demo',
        fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
        intro: 'Black’s king and rook are on the same knight-jump pattern from c7.',
        moves: [
          { san: 'Nc7+', note: 'The knight checks the king and attacks the rook at the same time. That is a fork.' },
          { san: 'Kd7', note: 'Black has to move the king out of check.' },
          { san: 'Nxa8', note: 'White wins the rook.' },
        ],
      },
      {
        title: 'Puzzle 1',
        mode: 'practice',
        fen: 'r3k3/8/8/8/8/8/8/1Q2K3 w - - 0 1',
        intro: 'White to play. Find a queen move that attacks the king and the rook.',
        moves: [
          { san: 'Qe4+', prompt: 'Find the queen fork: check the king and attack the rook.', note: 'Qe4 checks down the e-file and attacks the rook on a8 along the diagonal.' },
          { san: 'Kd7', note: 'The king steps out of check.' },
          { san: 'Qxa8', prompt: 'Now collect the rook.', note: 'The fork wins a whole rook.' },
        ],
      },
      {
        title: 'Puzzle 2',
        mode: 'practice',
        fen: '6k1/8/8/2n1b3/8/3PP3/8/6K1 w - - 0 1',
        intro: 'White to play. Even a pawn can fork.',
        moves: [
          { san: 'd4', prompt: 'Push a pawn so that it attacks both black pieces.', note: 'The d-pawn attacks the knight and the bishop. It is protected by the e3 pawn.' },
          { san: 'Nb7', note: 'Black saves the knight.' },
          { san: 'dxe5', prompt: 'Take the piece that was left behind.', note: 'The pawn fork wins a bishop.' },
        ],
      },
    ],
  },
  {
    id: 'tactic-pin',
    name: 'The pin',
    subtitle: 'Freeze a piece in place',
    side: 'w',
    summary: 'A pin attacks a piece that cannot move without exposing a more valuable piece behind it.',
    history:
      'Bishops, rooks and queens are the pinning pieces, because they attack along lines. A piece pinned to its king is not allowed to move at all.',
    ideas: [
      'Line up your bishop, rook or queen with an enemy piece and a more valuable piece behind it.',
      'A piece pinned to the king cannot move.',
      'Attack a pinned piece again: it cannot run away.',
    ],
    exercises: [
      {
        title: 'Pin and win',
        mode: 'demo',
        fen: '4k3/4n3/8/8/8/B7/3R4/4K3 w - - 0 1',
        intro: 'Black’s knight on e7 sits right in front of its king.',
        moves: [
          { san: 'Re2', note: 'The rook pins the knight to the king. The knight is attacked twice, by the rook and the bishop.' },
          { san: 'Kf7', note: 'Black defends with the king, but one defender is not enough against two attackers.' },
          { san: 'Rxe7+', note: 'White wins the knight.' },
        ],
      },
      {
        title: 'Puzzle',
        mode: 'practice',
        fen: '6k1/6pp/4q3/8/8/1P6/5PPP/5BK1 w - - 0 1',
        intro: 'White to play and win the queen.',
        moves: [
          { san: 'Bc4', prompt: 'Pin Black’s queen to the king with your bishop.', note: 'The queen is pinned to the king and cannot escape.' },
          { san: 'Qxc4', note: 'Black gives up the queen for the bishop.' },
          { san: 'bxc4', prompt: 'Recapture with your pawn.', note: 'You traded a bishop for a queen.' },
        ],
      },
    ],
  },
  {
    id: 'tactic-skewer',
    name: 'The skewer',
    subtitle: 'A pin in reverse',
    side: 'w',
    summary: 'A skewer attacks a valuable piece; when it moves away, the piece behind it is captured.',
    history:
      'A skewer is like a pin turned around: the more valuable piece is in front. Skewers with check are deadly, because the king must move.',
    ideas: [
      'Attack the king or queen along a line with another piece behind it.',
      'When the front piece moves, take the piece behind.',
      'Rooks, bishops and queens deliver skewers.',
    ],
    exercises: [
      {
        title: 'A bishop skewer',
        mode: 'demo',
        fen: '8/8/2q5/8/4k3/8/8/K4B2 w - - 0 1',
        intro: 'Black’s king on e4 and queen on c6 stand on the same diagonal.',
        moves: [
          { san: 'Bg2+', note: 'The bishop checks the king, and the queen is right behind it on the same diagonal.' },
          { san: 'Kf4', note: 'The king must step off the diagonal.' },
          { san: 'Bxc6', note: 'White wins the queen.' },
        ],
      },
      {
        title: 'Puzzle 1',
        mode: 'practice',
        fen: 'q7/8/8/k7/8/8/5K2/7R w - - 0 1',
        intro: 'White to play. The king and queen are on the same file.',
        moves: [
          { san: 'Ra1+', prompt: 'Check the king along the a-file with your rook.', note: 'The rook checks the king, with the queen behind it on a8.' },
          { san: 'Kb5', note: 'The king steps aside.' },
          { san: 'Rxa8', prompt: 'Take the queen.', note: 'The skewer wins the queen.' },
        ],
      },
      {
        title: 'Puzzle 2',
        mode: 'practice',
        fen: '8/1q6/8/3k4/8/8/8/3BK3 w - - 0 1',
        intro: 'White to play. Find the diagonal.',
        moves: [
          { san: 'Bf3+', prompt: 'Check the king with your bishop along the long diagonal.', note: 'Check, with the queen on b7 behind the king.' },
          { san: 'Kd6', note: 'The king moves off the diagonal.' },
          { san: 'Bxb7', prompt: 'Collect the queen.', note: 'Another skewer, another queen.' },
        ],
      },
    ],
  },
  {
    id: 'tactic-discovered-attack',
    name: 'The discovered attack',
    subtitle: 'Move one piece, attack with another',
    side: 'w',
    summary: 'When a piece moves out of the way, it uncovers an attack by the piece behind it. Two threats at once.',
    history:
      'Discovered attacks are among the most powerful tactics. When the moving piece gives check as well, it is called a discovered check; when both pieces give check, it is a double check.',
    ideas: [
      'Line up a long-range piece behind one of your own pieces.',
      'Move the front piece with a threat of its own, ideally a check.',
      'Against a double check, the only defence is to move the king.',
    ],
    exercises: [
      {
        title: 'Knight moves, rook attacks',
        mode: 'demo',
        fen: '8/8/1k6/4q3/8/4N3/8/4R1K1 w - - 0 1',
        intro: 'White’s knight on e3 blocks the rook’s path to Black’s queen on e5.',
        moves: [
          { san: 'Nc4+', note: 'The knight checks the king and gets out of the rook’s way. Now the rook attacks the queen.' },
          { san: 'Kb5', note: 'Black must deal with the check first.' },
          { san: 'Rxe5+', note: 'White wins the queen, with check.' },
        ],
      },
      {
        title: 'Puzzle',
        mode: 'practice',
        fen: '4k3/8/8/8/q7/8/4B3/4R1K1 w - - 0 1',
        intro: 'White to play. Your bishop is blocking your rook’s attack on the king.',
        moves: [
          { san: 'Bb5+', prompt: 'Move the bishop with check and attack the queen at the same time.', note: 'Double check! The rook and the bishop both give check, and the bishop attacks the queen.' },
          { san: 'Kf7', note: 'Against a double check the king must move.' },
          { san: 'Bxa4', prompt: 'Take the queen.', note: 'The discovered attack wins the queen.' },
        ],
      },
    ],
  },
  {
    id: 'tactic-double-attack',
    name: 'The double attack',
    subtitle: 'The queen’s favourite trick',
    side: 'w',
    summary: 'The queen can attack in eight directions at once, which makes it the perfect piece for a double attack.',
    history:
      'A double attack is any move that creates two threats. Loose pieces, ones that nothing defends, are the usual targets. A good habit: before every move, look for your opponent’s loose pieces.',
    ideas: [
      'Loose, undefended pieces are targets.',
      'A check plus an attack on a loose piece often wins material.',
      'Count: if your opponent can only answer one threat, you win something.',
    ],
    exercises: [
      {
        title: 'Check and attack',
        fen: '6k1/8/8/8/r7/8/8/3QK3 w - - 0 1',
        intro: 'Black’s rook on a4 is loose: nothing defends it.',
        moves: [
          { san: 'Qb3+', prompt: 'Give check with your queen from a square that also attacks the rook.', note: 'The queen checks the king along the diagonal and attacks the loose rook.' },
          { san: 'Kf8', note: 'Black gets out of check.' },
          { san: 'Qxa4', prompt: 'Now take the rook.', note: 'The double attack wins the rook.' },
        ],
      },
    ],
  },
  {
    id: 'tactic-remove-defender',
    name: 'Removing the defender',
    subtitle: 'Take away the guard',
    side: 'w',
    summary: 'If one enemy piece is guarding something important, capture or chase away that guard.',
    history:
      'Many attacks fail because one defender holds everything together. Find that defender, remove it, and the position collapses.',
    ideas: [
      'Ask what each enemy piece is defending.',
      'If a single piece guards a key square, capture it or drive it away.',
      'Often the defender is a knight in front of the king.',
    ],
    exercises: [
      {
        title: 'The knight on f6',
        fen: 'r2q1rk1/ppp2ppp/5n2/6B1/8/3B3Q/PPP2PPP/R5K1 w - - 0 1',
        intro: 'White would love to play queen takes h7 with checkmate, but Black’s knight on f6 guards h7.',
        moves: [
          { san: 'Bxf6', prompt: 'Remove the defender of h7.', note: 'The bishop captures the only defender of h7.' },
          { san: 'Qxf6', note: 'Black recaptures, but now nothing guards h7.' },
          { san: 'Qxh7#', prompt: 'Now strike on h7.', note: 'Checkmate! The queen is protected by the bishop on d3.' },
        ],
      },
    ],
  },
]
