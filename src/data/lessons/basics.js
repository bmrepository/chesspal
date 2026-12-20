// Chess basics: how the pieces move, castling, en passant, promotion, check and checkmate.
// See src/data/lessons/index.js for the lesson format.

export default [
  {
    id: 'basics-rook',
    name: 'The rook',
    subtitle: 'Straight lines',
    side: 'w',
    summary: 'Meet the rook, a long-range piece that moves in straight lines.',
    history:
      'The rook is a long-range piece: it can travel as far as it likes, as long as nothing is in the way. It is worth about five pawns.',
    ideas: [
      'The rook moves any number of squares up, down, left or right.',
      'It cannot jump over other pieces.',
    ],
    exercises: [
      {
        title: 'The rook',
        fen: '7k/8/8/8/8/8/8/R3K3 w - - 0 1',
        intro: 'Here is a white rook on a1. Black only has a king, which will step aside each turn.',
        moves: [
          { san: 'Ra6', prompt: 'Move the rook straight up the board to a6.', note: 'The rook slid straight up the a-file, five squares in one move.' },
          { san: 'Kg7', note: 'Black’s king steps aside.' },
          { san: 'Re6', prompt: 'Now slide the rook sideways along the sixth rank to e6.', note: 'Rooks move sideways too, along the ranks.' },
          { san: 'Kh7', note: 'The king steps aside again.' },
          { san: 'Re2', prompt: 'Bring the rook straight back down to e2.', note: 'Up, down, left or right: that is all a rook needs.' },
        ],
      },
    ],
  },
  {
    id: 'basics-bishop',
    name: 'The bishop',
    subtitle: 'Diagonals',
    side: 'w',
    summary: 'Meet the bishop, a long-range piece that moves diagonally.',
    history:
      'The bishop is a long-range piece too: it can travel as far as it likes along a diagonal, as long as nothing is in the way. It is worth about three pawns.',
    ideas: [
      'The bishop moves any number of squares diagonally.',
      'It cannot jump over other pieces.',
      'A bishop stays on squares of one colour for the whole game.',
    ],
    exercises: [
      {
        title: 'The bishop',
        fen: '7k/8/8/8/8/8/8/2B1K3 w - - 0 1',
        intro: 'Now a bishop on c1. Watch how it always stays on squares of the same colour.',
        moves: [
          { san: 'Bf4', prompt: 'Move the bishop diagonally to f4.', note: 'The bishop moved diagonally, three squares.' },
          { san: 'Kg8', note: 'Black’s king steps aside.' },
          { san: 'Bb8', prompt: 'Slide the bishop all the way along the diagonal to b8.', note: 'A long diagonal move. Notice the bishop is still on a dark square.' },
          { san: 'Kf7', note: 'The king moves.' },
          { san: 'Ba7', prompt: 'Make a short diagonal step to a7.', note: 'A bishop that starts on a dark square stays on dark squares for the whole game.' },
        ],
      },
    ],
  },
  {
    id: 'basics-queen-king',
    name: 'The queen and the king',
    subtitle: 'The strongest piece and the most important one',
    side: 'w',
    summary: 'The queen combines the rook and the bishop. The king moves one square at a time and must be kept safe.',
    history:
      'The queen is the most powerful piece, worth about nine pawns. The king is not strong, but it is the most important piece: if it is checkmated, the game is over.',
    ideas: [
      'The queen moves like a rook and a bishop combined.',
      'The king moves one square in any direction.',
      'The two kings can never stand next to each other.',
    ],
    exercises: [
      {
        title: 'The queen',
        fen: '7k/8/8/8/8/8/8/3QK3 w - - 0 1',
        intro: 'Here is the white queen on d1.',
        moves: [
          { san: 'Qd5', prompt: 'Move the queen straight up to d5, like a rook.', note: 'Straight lines, like a rook.' },
          { san: 'Kg7', note: 'Black’s king steps aside.' },
          { san: 'Qa8', prompt: 'Now move it diagonally to a8, like a bishop.', note: 'Diagonals, like a bishop. That is why the queen is so strong.' },
          { san: 'Kh6', note: 'The king moves.' },
          { san: 'Qa1', prompt: 'Bring the queen all the way down the a-file to a1.', note: 'The queen can cross the whole board in one move.' },
        ],
      },
      {
        title: 'The king',
        fen: '7k/8/8/8/8/8/8/4K3 w - - 0 1',
        intro: 'Only the two kings are left. Each one moves a single square at a time.',
        moves: [
          { san: 'Ke2', prompt: 'Step your king one square forward to e2.', note: 'One square at a time.' },
          { san: 'Kg7', note: 'Black does the same.' },
          { san: 'Kd3', prompt: 'Now step diagonally to d3.', note: 'Kings can also move diagonally.' },
          { san: 'Kf6', note: 'Black’s king walks towards the centre.' },
          { san: 'Ke4', prompt: 'Move up to e4.', note: 'The kings are two squares apart. They may never stand on touching squares.' },
        ],
      },
    ],
  },
  {
    id: 'basics-knight',
    name: 'The knight',
    subtitle: 'The jumping piece',
    side: 'w',
    summary: 'The knight moves in an L shape and is the only piece that can jump over others.',
    history:
      'The knight is worth about three pawns, like a bishop. Its unusual L-shaped jump makes it the trickiest piece for beginners, and the best piece for surprise attacks.',
    ideas: [
      'The knight moves two squares in one direction, then one square to the side.',
      'It is the only piece that can jump over other pieces.',
      'Every time a knight moves, it lands on a square of the other colour.',
    ],
    exercises: [
      {
        title: 'The L shape',
        fen: '7k/8/8/8/8/8/8/1N2K3 w - - 0 1',
        intro: 'A knight on b1. Watch its L-shaped jumps.',
        moves: [
          { san: 'Nc3', prompt: 'Jump the knight to c3: two squares up and one to the right.', note: 'Two up, one across. That is the L shape.' },
          { san: 'Kg7', note: 'Black’s king steps aside.' },
          { san: 'Nd5', prompt: 'Jump again, to d5.', note: 'The knight landed on a light square after starting on a dark one.' },
          { san: 'Kf7', note: 'The king moves.' },
          { san: 'Nf4', prompt: 'Now jump to f4: two squares across and one down.', note: 'The L can point in any direction.' },
        ],
      },
      {
        title: 'Jumping over pieces',
        intro: 'At the start of the game, the knights are the only pieces that can move before any pawn does.',
        moves: [
          { san: 'Nf3', prompt: 'Jump your king’s knight over the pawns to f3.', note: 'The knight jumped straight over the pawn on g2.' },
          { san: 'Nc6', note: 'Black does the same with a knight.' },
          { san: 'Nc3', prompt: 'Jump your other knight out to c3.', note: 'Both white knights are out, and not a single pawn has moved.' },
        ],
      },
    ],
  },
  {
    id: 'basics-pawns',
    name: 'Pawns and promotion',
    subtitle: 'Small pieces with big dreams',
    side: 'w',
    summary: 'Pawns move forward, capture diagonally, and turn into a queen when they reach the far side.',
    history:
      'Pawns are the smallest pieces, but the great player Philidor called them the soul of chess. A pawn that reaches the last rank is promoted, usually to a queen.',
    ideas: [
      'Pawns move straight forward one square, or two on their first move.',
      'Pawns capture one square diagonally forward.',
      'A pawn that reaches the last rank becomes a queen, rook, bishop or knight.',
    ],
    exercises: [
      {
        title: 'Moving forward',
        intro: 'Pawns can move two squares on their very first move.',
        moves: [
          { san: 'e4', prompt: 'Push your king’s pawn two squares, to e4.', note: 'On its first move, a pawn may go two squares.' },
          { san: 'e5', note: 'Black does the same.' },
          { san: 'd3', prompt: 'Now push the d-pawn just one square, to d3.', note: 'One square is always allowed too.' },
        ],
      },
      {
        title: 'Capturing',
        fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',
        intro: 'Pawns move straight, but they capture diagonally.',
        moves: [
          { san: 'exd5', prompt: 'Capture the black pawn on d5 with your e-pawn.', note: 'The pawn captured one square diagonally forward.' },
        ],
      },
      {
        title: 'Promotion',
        fen: '8/4P3/8/8/8/k7/8/4K3 w - - 0 1',
        intro: 'This pawn is one step away from the last rank.',
        moves: [
          { san: 'e8=Q', prompt: 'Push the pawn to e8 and make a new queen.', note: 'Promotion! The pawn became a queen. In this app, pawns always promote to a queen.' },
        ],
      },
    ],
  },
  {
    id: 'basics-castling',
    name: 'Castling',
    subtitle: 'The king’s safe house',
    side: 'w',
    summary: 'Castling is a special move that tucks your king into a corner and brings a rook towards the centre.',
    history:
      'Castling is the only move where two pieces move at once. It became part of the rules in the 1500s and is usually the best way to keep your king safe.',
    ideas: [
      'Move the king two squares towards a rook; the rook jumps to the other side of the king.',
      'You cannot castle if the king or that rook has already moved.',
      'You cannot castle out of check, through check, or into check.',
    ],
    exercises: [
      {
        title: 'Castling kingside',
        fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',
        intro: 'To castle, move your king two squares towards the rook.',
        moves: [
          { san: 'O-O', prompt: 'Castle kingside: move your king two squares to g1.', note: 'The king went to g1 and the rook jumped to f1. This is called short castling.' },
        ],
      },
      {
        title: 'Castling queenside',
        fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',
        intro: 'You can also castle towards the queen’s rook.',
        moves: [
          { san: 'O-O-O', prompt: 'Castle queenside: move your king two squares to c1.', note: 'The king went to c1 and the rook to d1. This is long castling.' },
        ],
      },
      {
        title: 'No castling through check',
        fen: '4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1',
        intro: 'Black’s rook on f8 attacks f1, the square your king would cross to castle kingside.',
        moves: [
          { san: 'O-O-O', prompt: 'Kingside castling is not allowed here. Castle on the other side.', note: 'Right. The king may not pass through an attacked square, so only queenside castling is allowed.' },
        ],
      },
    ],
  },
  {
    id: 'basics-en-passant',
    name: 'En passant',
    subtitle: 'The special pawn capture',
    side: 'w',
    summary: 'When an enemy pawn jumps two squares past your pawn, you may capture it as if it had moved only one.',
    history:
      'En passant is French for “in passing”. The rule was added when pawns got the right to move two squares, so that a pawn could not sneak past an enemy pawn.',
    ideas: [
      'It only works against a pawn that has just moved two squares.',
      'Your pawn must be on its fifth rank, right next to the enemy pawn.',
      'You must capture immediately, or the chance is gone.',
    ],
    exercises: [
      {
        title: 'Capturing in passing',
        fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1',
        intro: 'Your pawn is on e5. Watch what Black does.',
        moves: [
          { san: 'd5', note: 'Black’s pawn jumped two squares, landing right next to your pawn.' },
          { san: 'exd6', prompt: 'Capture en passant: move your pawn diagonally to d6.', note: 'En passant! Your pawn captured the d5 pawn as if it had stopped on d6.' },
        ],
      },
    ],
  },
  {
    id: 'basics-check-checkmate',
    name: 'Check and checkmate',
    subtitle: 'How a game of chess is won',
    side: 'w',
    summary: 'A king under attack is in check. If it cannot escape, it is checkmate and the game is over.',
    history:
      'The word checkmate comes from the Persian “shah mat”, meaning the king is helpless. You never capture the king; checkmate ends the game first.',
    ideas: [
      'Check means the king is attacked. It must get out of check at once.',
      'Escape by moving the king, blocking the attack, or capturing the attacker.',
      'If none of those is possible, it is checkmate.',
    ],
    exercises: [
      {
        title: 'Giving check',
        fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1',
        intro: 'Let’s attack the black king with the rook.',
        moves: [
          { san: 'Ra8+', prompt: 'Move the rook to a8 to give check.', note: 'Check! The rook attacks the king along the eighth rank.' },
          { san: 'Kd7', note: 'Black escapes by moving the king off the eighth rank.' },
        ],
      },
      {
        title: 'The fastest checkmate',
        side: 'b',
        intro: 'This time you play Black. White makes two weak pawn moves that open the way to the white king.',
        moves: [
          { san: 'f3', note: 'White weakens the diagonal to the king.' },
          { san: 'e5', prompt: 'Open a path for your queen by pushing your king’s pawn two squares.', note: 'Now your queen can move along the diagonal to h4.' },
          { san: 'g4', note: 'Oops! Now the diagonal to White’s king is wide open.' },
          { san: 'Qh4#', prompt: 'Move your queen to h4. It is checkmate!', note: 'Checkmate! This is the Fool’s Mate, the shortest possible game of chess.' },
        ],
      },
    ],
  },
]
