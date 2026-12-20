// Opening principles: why the openings work. See src/data/lessons/index.js for the format.

export default [
  {
    id: 'principle-centre',
    name: 'Control the centre',
    subtitle: 'The middle of the board matters most',
    side: 'w',
    summary: 'Pieces in the centre control more squares and can reach either side of the board quickly.',
    history:
      'Almost every opening starts with a fight for the four central squares: d4, e4, d5 and e5. In this lesson, Black ignores the centre, and you will see how much space White gets.',
    ideas: [
      'Put pawns on e4 and d4 (or e5 and d5) early.',
      'A knight in the centre attacks eight squares; in the corner, only two.',
      'Moves on the edge of the board early on usually waste time.',
    ],
    exercises: [
      {
        moves: [
          { san: 'e4', prompt: 'Start by putting a pawn in the centre.', note: 'The e4 pawn controls d5 and f5.' },
          { san: 'a6', note: 'Black plays on the edge instead of the centre.' },
          { san: 'd4', prompt: 'Place a second pawn in the centre.', note: 'Two pawns side by side in the centre: an ideal pawn centre.' },
          { san: 'h6', note: 'Black again ignores the centre.' },
          { san: 'Nf3', prompt: 'Develop a knight towards the centre.', note: 'The knight supports d4 and eyes e5.' },
          { san: 'g6', note: 'Black finally prepares to bring out a bishop.' },
          { san: 'Bc4', prompt: 'Bring out your light-squared bishop to an active square.', note: 'The bishop aims at f7.' },
          { san: 'Bg7', note: 'Black develops the bishop.' },
          { san: 'O-O', prompt: 'Castle to make your king safe.', note: 'White has a big centre, two active pieces and a safe king. Black has spent two moves on the edge of the board.' },
        ],
      },
    ],
  },
  {
    id: 'principle-develop',
    name: 'Develop your pieces',
    subtitle: 'Knights and bishops first',
    side: 'w',
    summary: 'In the opening, bring each knight and bishop out once, then castle. Don’t move the same piece twice without a good reason.',
    history:
      'Development means moving your pieces off their starting squares so they can join the game. The side with more pieces in play usually wins the fight that follows.',
    ideas: [
      'Knights before bishops: you usually know where knights belong first.',
      'Move each piece once before moving any piece twice.',
      'Don’t bring your queen out too early, or it will be chased around.',
    ],
    exercises: [
      {
        moves: [
          { san: 'd4', prompt: 'Take the centre with your queen’s pawn.', note: 'A central pawn that also opens the path for your dark-squared bishop.' },
          { san: 'd5', note: 'Black does the same.' },
          { san: 'Nf3', prompt: 'Develop a knight.', note: 'Knights first.' },
          { san: 'Nf6', note: 'Black develops.' },
          { san: 'e3', prompt: 'Open a path for your light-squared bishop.', note: 'Now the f1 bishop can come out.' },
          { san: 'e6', note: 'Black does the same.' },
          { san: 'Bd3', prompt: 'Develop the bishop to a good diagonal.', note: 'The bishop aims at h7, near Black’s king.' },
          { san: 'c5', note: 'Black challenges the centre.' },
          { san: 'O-O', prompt: 'You are ready to castle.', note: 'King safety, after only five moves.' },
          { san: 'Nc6', note: 'Black develops.' },
          { san: 'c3', prompt: 'Support d4 with a pawn.', note: 'Solid support for the centre.' },
          { san: 'Bd6', note: 'Black develops the bishop.' },
          { san: 'Nbd2', prompt: 'Develop your last knight.', note: 'Both knights and one bishop are out, and the king is safe. Next, the c1 bishop and the rooks join in.' },
        ],
      },
    ],
  },
  {
    id: 'principle-castle',
    name: 'Castle early',
    subtitle: 'Don’t leave your king in the centre',
    side: 'w',
    summary: 'A king left in the middle is in danger as soon as the centre opens. Castle first, then attack along the open lines.',
    history:
      'This line is a classic. White castles and brings a rook to the open e-file while Black’s king is still in the centre, and White’s pieces become very active.',
    ideas: [
      'Castle early, usually within the first ten moves.',
      'Once your king is safe, open the centre against an uncastled king.',
      'Rooks love open files that point at the enemy king.',
    ],
    exercises: [
      {
        moves: [
          { san: 'e4', prompt: 'Start with the king’s pawn.', note: 'A central start.' },
          { san: 'e5', note: 'Black replies.' },
          { san: 'Nf3', prompt: 'Develop and attack e5.', note: 'Development with a threat.' },
          { san: 'Nc6', note: 'Black defends.' },
          { san: 'Bc4', prompt: 'Develop your bishop towards f7.', note: 'The bishop aims at Black’s weak point.' },
          { san: 'Nf6', note: 'Black develops and attacks e4.' },
          { san: 'd4', prompt: 'Open the centre while Black’s king is still at home.', note: 'White wants open lines.' },
          { san: 'exd4', note: 'Black takes.' },
          { san: 'O-O', prompt: 'Don’t worry about e4. Castle first.', note: 'King safety first. The e-file is about to open.' },
          { san: 'Nxe4', note: 'Black grabs the pawn, but the black king is still in the centre.' },
          { san: 'Re1', prompt: 'Put your rook on the open e-file, facing Black’s king.', note: 'The rook pins the knight to the king.' },
          { san: 'd5', note: 'Black defends the knight.' },
          { san: 'Bxd5', prompt: 'Strike at the centre with your bishop.', note: 'White gives the bishop to keep the e-file open and keep attacking.' },
          { san: 'Qxd5', note: 'Black takes the bishop.' },
          { san: 'Nc3', prompt: 'Develop with an attack on the queen.', note: 'Every white piece is joining the attack, while Black’s king is still stuck in the centre.' },
        ],
      },
    ],
  },
]
