/**
 * Opening-to-middlegame lab content. Starter set: one line, and questions for the moves of White.
 * Teo and the coach-facing copy should review these before the lab is relied on.
 */
export interface BookQuestion {
  ply: number; // index into `moves` where White is to play
  question: string;
  choices: string[];
  answer: number;
  hint: string;
}

export interface OpeningLine {
  id: string;
  level: number; // the lowest player level that unlocks this line
  name: string;
  playerColor: 'white';
  moves: string[]; // SAN, starting from the first move
  questions: BookQuestion[];
}

export const OPENING_LINES: OpeningLine[] = [
  {
    id: 'giuoco-pianissimo',
    level: 1,
    name: 'Italian: Giuoco Pianissimo',
    playerColor: 'white',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O', 'O-O'],
    questions: [
      {
        ply: 0,
        question: 'What does 1.e4 improve?',
        choices: ['The centre', 'King safety', 'Pawn structure', 'Piece activity'],
        answer: 0,
        hint: 'It takes space in the centre and opens lines for the bishop and queen.',
      },
      {
        ply: 2,
        question: 'What does 2.Nf3 improve?',
        choices: ['Attacks the centre', 'Develops a piece', 'Prepares castling', 'Wins material'],
        answer: 1,
        hint: 'The knight comes out from g1 and attacks the pawn on e5.',
      },
      {
        ply: 4,
        question: 'What does 3.Bc4 improve?',
        choices: ['Develops a piece', 'Prepares castling', 'Attacks the centre', 'Trades pieces'],
        answer: 0,
        hint: 'The bishop goes to an active diagonal aimed at f7.',
      },
      {
        ply: 6,
        question: 'What does 4.c3 improve?',
        choices: ['Controls the centre', 'Improves king safety', 'Attacks a piece', 'Trades pieces'],
        answer: 0,
        hint: 'c3 prepares d4, a pawn that challenges the centre.',
      },
      {
        ply: 8,
        question: 'What does 5.d3 improve?',
        choices: ['Controls the centre', 'Opens the bishop on c1', 'Attacks the knight', 'Improves king safety'],
        answer: 1,
        hint: 'The pawn leaves d2, so the bishop on c1 can come out.',
      },
      {
        ply: 10,
        question: 'What does 6.O-O improve?',
        choices: ['Attacks the centre', 'King safety', 'Wins a pawn', 'Trades pieces'],
        answer: 1,
        hint: 'The king moves to safety and the rook joins the centre.',
      },
    ],
  },
  {
    id: 'london-system',
    level: 2,
    name: 'London System',
    playerColor: 'white',
    moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nf3', 'c5', 'c3', 'Nc6', 'Nbd2', 'Bd6'],
    questions: [
      { ply: 0, question: 'What does 1.d4 improve?', choices: ['The centre', 'King safety', 'Piece activity', 'Pawn structure'], answer: 0, hint: 'The pawn takes the centre and opens a diagonal for the bishop on c1.' },
      { ply: 2, question: 'What does 2.Bf4 improve?', choices: ['Attacks the centre', 'Develops a piece', 'Prepares castling', 'Wins material'], answer: 1, hint: 'The bishop leaves c1 before the pawn chain blocks it, so it develops outside the chain.' },
      { ply: 4, question: 'What does 3.e3 improve?', choices: ['Opens the bishop on f1', 'Improves king safety', 'Attacks a piece', 'Trades pieces'], answer: 0, hint: 'The e-pawn leaves e2, so the bishop on f1 has a diagonal.' },
      { ply: 6, question: 'What does 4.Nf3 improve?', choices: ['Attacks the centre', 'Develops a piece', 'Prepares castling', 'Wins material'], answer: 1, hint: 'The knight comes out from g1 and attacks the centre.' },
      { ply: 8, question: 'What does 5.c3 improve?', choices: ['Controls the centre', 'Opens the bishop on c1', 'Attacks the knight', 'Improves king safety'], answer: 0, hint: 'c3 supports the centre and prepares a knight on d2.' },
      { ply: 10, question: 'What does 6.Nbd2 improve?', choices: ['Develops a piece', 'King safety', 'Wins a pawn', 'Trades pieces'], answer: 0, hint: 'The b1 knight comes out to d2, where it supports the centre.' },
    ],
  },
];

OPENING_LINES.push({
  id: 'queens-gambit-declined',
  level: 3,
  name: "Queen's Gambit Declined",
  playerColor: 'white',
  moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'h6', 'Bh4', 'b6', 'cxd5', 'exd5', 'Bd3', 'Bb7'],
  questions: [
    { ply: 0, question: 'What does 1.d4 improve?', choices: ['The centre', 'King safety', 'Piece activity', 'Pawn structure'], answer: 0, hint: 'The pawn takes the centre and opens lines for the bishop on c1.' },
    { ply: 2, question: 'What does 2.c4 improve?', choices: ['Attacks the centre', 'Develops a piece', 'Prepares castling', 'Wins material'], answer: 0, hint: 'c4 challenges the d5 pawn and fights for the centre.' },
    { ply: 4, question: 'What does 3.Nc3 improve?', choices: ['Develops a piece', 'Prepares castling', 'Attacks the centre', 'Trades pieces'], answer: 0, hint: 'The knight comes out to c3 and supports the centre.' },
    { ply: 6, question: 'What does 4.Bg5 improve?', choices: ['Develops a piece', 'Wins material', 'King safety', 'Pawn structure'], answer: 0, hint: 'The bishop leaves c1 for an active diagonal that pins the knight on f6 to the queen.' },
    { ply: 8, question: 'What does 5.e3 improve?', choices: ['Opens the bishop on f1', 'Improves king safety', 'Attacks a piece', 'Trades pieces'], answer: 0, hint: 'The e-pawn leaves e2, so the bishop on f1 can come out.' },
    { ply: 10, question: 'What does 6.Nf3 improve?', choices: ['Develops a piece', 'King safety', 'Wins a pawn', 'Trades pieces'], answer: 0, hint: 'The knight on g1 comes out and attacks the centre.' },
    { ply: 12, question: 'What does 7.Bh4 improve?', choices: ['Keeps the bishop active', 'King safety', 'Wins a pawn', 'Trades pieces'], answer: 0, hint: 'The bishop keeps its diagonal toward the black king side before the pawns lock.' },
    { ply: 14, question: 'What does 8.cxd5 improve?', choices: ['Changes the pawn structure', 'King safety', 'Develops a piece', 'Trades a bishop'], answer: 0, hint: 'Taking on d5 decides the pawn structure of the middlegame.' },
  ],
});

OPENING_LINES.push({
  id: 'najdorf-english-attack',
  level: 4,
  name: 'Sicilian Najdorf: English Attack',
  playerColor: 'white',
  moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e6', 'f3', 'b5', 'Qd2', 'Nbd7', 'O-O-O', 'Bb7', 'g4'],
  questions: [
    { ply: 0, question: 'What does 1.e4 improve?', choices: ['The centre', 'King safety', 'Pawn structure', 'Piece activity'], answer: 0, hint: 'It takes the centre and opens lines for the bishop and queen.' },
    { ply: 2, question: 'What does 2.Nf3 improve?', choices: ['Develops a piece', 'Prepares castling', 'Attacks the centre', 'Wins material'], answer: 0, hint: 'The knight comes out to f3, where it attacks e5 and the centre and helps prepare castling.' },
    { ply: 4, question: 'What does 3.d4 improve?', choices: ['Challenges the centre', 'King safety', 'Wins a pawn', 'Trades pieces'], answer: 0, hint: 'The pawn strikes at the centre and opens the position.' },
    { ply: 6, question: 'What does 4.Nxd4 improve?', choices: ['Recaptures and centralises', 'Attacks a pawn', 'King safety', 'Trades pieces'], answer: 0, hint: 'The knight returns to the centre with a strong square on d4.' },
    { ply: 8, question: 'What does 5.Nc3 improve?', choices: ['Develops a piece', 'Wins material', 'King safety', 'Pawn structure'], answer: 0, hint: 'The knight joins the attack from c3.' },
    { ply: 10, question: 'What does 6.Be3 improve?', choices: ['Develops a piece', 'King safety', 'Wins a pawn', 'Trades pieces'], answer: 0, hint: 'The bishop defends d4 and clears the way to castle long.' },
    { ply: 12, question: 'What does 7.f3 improve?', choices: ['Supports e4 and prepares g4', 'King safety', 'Attacks a piece', 'Trades pieces'], answer: 0, hint: 'The pawn guards e4 and prepares a pawn storm on the king side.' },
    { ply: 14, question: 'What does 8.Qd2 improve?', choices: ['Prepares long castling', 'King safety', 'Wins a pawn', 'Trades pieces'], answer: 0, hint: 'The queen links with the rook after castling long.' },
    { ply: 16, question: 'What does 9.O-O-O improve?', choices: ['King safety', 'Develops a piece', 'Attacks the centre', 'Wins material'], answer: 0, hint: 'The king is safe on the queen side and the rook comes to the centre.' },
    { ply: 18, question: 'What does 10.g4 improve?', choices: ['Starts a pawn storm on the king side', 'King safety', 'Pawn structure', 'Trades pieces'], answer: 0, hint: 'The pawn advances to attack the black king side, the heart of this plan.' },
  ],
});

export const EXIT_QUESTIONS: string[] = [
  'Have most of my pieces left their starting squares?',
  'Is the centre stable, with no pawn that can be won or traded badly?',
  'Is my king safety settled, with no open lines toward it?',
];

export interface PlanOption {
  id: string;
  name: string;
  /** The idea behind the plan, shown after the player picks one. */
  idea: string;
}

export const PLANS: PlanOption[] = [
  { id: 'open-file', name: 'Open a file for a rook', idea: 'Trade the pawns on one file so a rook can use it.' },
  { id: 'trade-ahead', name: 'Trade active pieces when ahead', idea: 'With more material, simplify by trading the pieces that give the opponent counterplay.' },
  { id: 'attack-weak-pawn', name: 'Attack a weak pawn', idea: 'Bring pieces to a pawn that cannot be defended easily.' },
  { id: 'kingside-attack', name: 'Build an attack on the kingside', idea: 'Gather pieces near the enemy king, using pawn storms and open files.' },
  { id: 'pawn-break', name: 'Prepare a pawn break', idea: 'Add a supporting piece, then push a pawn to open lines.' },
  { id: 'improve-worst', name: 'Improve the worst-placed piece', idea: 'Find the piece with the least to do and move it to a square where it works.' },
  { id: 'best-square', name: 'Put a piece on its best square', idea: 'A knight on an outpost or a bishop on a long diagonal is worth a tempo.' },
  { id: 'centre-control', name: 'Control the centre with pieces', idea: 'Place pieces so the central squares are covered before pawns move.' },
];

export const FEATURE_PROMPT =
  'Before each move, write down the threats against you and the squares and pieces that matter. Looking for these features is the habit this step trains.';
