import type { MotifId } from '../domain/motifs';

/**
 * A lesson is one idea, one diagram, and one question the player must answer correctly.
 * Counts as done when the question is answered correctly.
 */
export interface Lesson {
  level: number;
  id: string; // prefixed "lesson-" so it can share the review schedule with drills
  motif: MotifId | 'routine';
  title: string;
  body: string[];
  fen: string;
  question: string;
  choices: string[];
  answer: number; // index into choices
  hint: string;
}

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-fork-01',
    level: 2,
    motif: 'fork',
    title: 'The knight fork',
    body: [
      'A knight attacks in an L-shape, so it can reach squares that other pieces cannot. When a knight lands on a square that attacks two pieces at once, it forks them.',
      'Look for knight jumps that also give check. The king must answer the check, so the other target is lost.',
    ],
    fen: 'r3k3/8/8/1N6/8/8/8/6K1 w - - 0 1',
    question: 'The knight on b5 can fork the king and the rook. Which square should it jump to?',
    choices: ['c7', 'd6', 'a3', 'c3'],
    answer: 0,
    hint: 'Count the knight squares from b5. Which one also checks the king on e8?',
  },
  {
    id: 'lesson-backrank-01',
    level: 1,
    motif: 'backRank',
    title: 'The back-rank mate',
    body: [
      'A king with its own pawns on the second or seventh rank has nowhere to step. A single rook on the back rank can then give mate.',
      'Before you assume a back-rank mate is there, check that the rook can reach the rank and that no piece can block or capture it.',
    ],
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    question: 'White to move. Which move is checkmate?',
    choices: ['Ra8#', 'Ra7', 'Kf1', 'Rg1'],
    answer: 0,
    hint: 'Where can the king on g8 go? Which squares does the rook on the eighth rank cover?',
  },
  {
    id: 'lesson-hanging-01',
    level: 1,
    motif: 'hangingPiece',
    title: 'The undefended queen',
    body: [
      'A piece is hanging when nothing defends it. The first thing to check on every move is whether your opponent has a piece that is not protected.',
      'Scan both sides: your own loose pieces, and the opponent pieces you can take for free.',
    ],
    fen: '4k3/8/8/8/3q4/8/8/3RK3 w - - 0 1',
    question: 'The black queen on d4 has no defender. Which move wins it?',
    choices: ['Rxd4', 'Rd3', 'Kf2', 'Kd2'],
    answer: 0,
    hint: 'The rook on d1 looks straight up the d-file. What is the first piece it meets?',
  },
  {
    id: 'lesson-routine-01',
    level: 1,
    motif: 'routine',
    title: 'Ask before you move',
    body: [
      'The board routine is four questions, asked in the same order every time: what did my opponent just threaten, which of my pieces is worst placed, which move improves it, and does my move hang anything?',
      'The routine works because it is the same each time. Fixed habits beat remembering the right idea in the middle of a game.',
    ],
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    question: 'Which question should you ask first, before choosing a move?',
    choices: [
      'What did my opponent just threaten?',
      'Which move gives me the most material?',
      'Where can I castle?',
      'What is my favourite opening?',
    ],
    answer: 0,
    hint: 'Before you improve your own position, you have to know what the opponent is doing.',
  },
  {
    id: 'lesson-pin-01',
    level: 2,
    motif: 'pin',
    title: 'The pin',
    body: [
      'A pin happens when a piece cannot move without exposing a more valuable piece behind it. Here the rook on e1 looks down the e-file at the knight, and the king stands behind the knight.',
      'A pinned piece can still defend, but it cannot leave its line. Look for pins before you plan a move, because the pinned piece is often the one you can win.',
    ],
    fen: 'r3k3/4n3/8/8/8/8/8/4R1K1 w - - 0 1',
    question: 'Which black piece is pinned?',
    choices: ['The knight on e7', 'The rook on a8', 'The king on e8', 'No piece is pinned'],
    answer: 0,
    hint: 'Follow the e-file from the white rook. What stands in front of the black king?',
  },
  {
    id: 'lesson-queenmate-01',
    level: 3,
    motif: 'mateTwo',
    title: 'Queen and king mate',
    body: [
      'With a king and a queen against a lone king, mate is forced once your king covers the squares next to the enemy king. The queen then gives check on the last open line.',
      'Bring your king up first. The queen alone cannot mate a king that has room to run.',
    ],
    fen: 'k7/8/1K6/8/8/8/8/7Q w - - 0 1',
    question: 'White to move. Which move is checkmate?',
    choices: ['Qh8#', 'Qa1+', 'Qb1', 'Qg1'],
    answer: 0,
    hint: 'The white king on b6 already covers a7 and b7. Which queen check leaves the king nowhere to go on the eighth rank?',
  },
  {
    id: 'lesson-convert-01',
    level: 4,
    motif: 'routine',
    title: 'Trade when you are ahead',
    body: [
      'When you have more material, trading pieces makes the win simpler. Each trade removes the opponent’s counterplay and leaves fewer ways for them to create threats.',
      'Keep your own worst pieces in the trade if you can, and avoid trades that let the opponent free a cramped piece.',
    ],
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    question: 'You are a rook up. What is the best approach?',
    choices: ['Trade pieces to simplify', 'Keep every piece on the board', 'Push the rook pawn first', 'Offer the queen for a rook'],
    answer: 0,
    hint: 'With extra material, fewer pieces on the board leave the opponent fewer ways to fight back.',
  },
  {
    id: 'lesson-skewer-01',
    level: 2,
    motif: 'pin',
    title: 'The skewer',
    body: [
      'A skewer is a pin in reverse. A valuable piece stands in front on the line of attack, and the less valuable piece is behind it.',
      'The piece in front must move, and then the piece behind it is lost. Check for skewers when a rook, bishop or queen lines up with two enemy pieces on the same rank, file or diagonal.',
    ],
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    question: 'In a skewer, which piece has to move first?',
    choices: ['The more valuable piece in front', 'The piece behind', 'The pawn', 'Neither'],
    answer: 0,
    hint: 'The king or queen in front is the one that is forced to step out of the line.',
  },
  {
    id: 'lesson-doubled-rooks-01',
    level: 3,
    motif: 'backRank',
    title: 'Doubled rooks',
    body: [
      'Two rooks on the same open file work together. The front rook can be traded or defended, and the rear rook takes its place with the same threat.',
      'One rook alone is easy to block. Two rooks often break through, especially on the back rank.',
    ],
    fen: '6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1',
    question: 'What is the main gain from doubling rooks on an open file?',
    choices: ['Pressure that one rook alone cannot make', 'A free pawn at once', 'Castling', 'Losing a tempo'],
    answer: 0,
    hint: 'Think about what happens when the front rook is traded: does the file still belong to you?',
  },
  {
    id: 'lesson-smothered-01',
    level: 3,
    motif: 'smotheredMate',
    title: 'The smothered mate',
    body: [
      'In a smothered mate the king is hemmed in by its own pieces. A knight check then cannot be escaped, because there is no square to step to.',
      'Look for it when the enemy king sits on the edge with its own rook and pawns around it.',
    ],
    fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
    question: 'Why can the king not escape a smothered mate?',
    choices: ['Its own pieces block every square', 'A pawn protects it', 'The rook is pinned', 'It is stalemate'],
    answer: 0,
    hint: 'Count the squares next to the king on h8. Which of them are free?',
  },
  {
    id: 'lesson-opposition-01',
    level: 4,
    motif: 'routine',
    title: 'The opposition',
    body: [
      'In king and pawn endings the kings can face each other with one square between them. Whoever has to move is the one who must give way.',
      'Knowing this decides many endings: the side to move must step aside, and the other side keeps the advantage.',
    ],
    fen: '8/8/8/3k4/8/3K4/8/8 w - - 0 1',
    question: 'The kings face each other with one square between them. Who must give way?',
    choices: ['The side to move', 'The side not to move', 'Neither side', 'The side with the extra pawn always'],
    answer: 0,
    hint: 'If it is your move and you must step aside, who is forced to give ground?',
  },
  {
    id: 'lesson-zugzwang-01',
    level: 4,
    motif: 'routine',
    title: 'Zugzwang',
    body: [
      'Zugzwang is when every legal move a side has makes its position worse. Sides are not allowed to pass, so being forced to move can lose.',
      'In endings with few pieces, count the safe moves. The side with fewer safe moves is the one under pressure.',
    ],
    fen: '8/8/8/3k4/8/3K4/8/8 w - - 0 1',
    question: 'What does zugzwang mean?',
    choices: ['Every legal move makes the position worse', 'Trading all the pieces', 'Giving up material on purpose', 'A draw by repetition'],
    answer: 0,
    hint: 'The word describes being forced to move when you do not want to.',
  },
  {
    id: 'lesson-endgame-01',
    level: 4,
    motif: 'endgame',
    title: 'Win the pawn ending',
    body: [
      'With a king and a pawn each, the side with the more active king often wins. Here the king steps aside so it still guards the pawn, and the pawn walks through.',
      'Before you count on a pawn ending, check whether the king can keep the pawn protected while it advances.',
    ],
    fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    question: 'Can White win this pawn ending?',
    choices: ['Yes, White wins by promoting', 'No, it is a draw', 'Black wins', 'It is stalemate'],
    answer: 0,
    hint: 'Step the king aside so it still guards the pawn, then push the pawn.',
  },
  {
    id: 'principle-develop-01',
    level: 1,
    motif: 'development',
    title: 'Develop before the queen',
    body: [
      'Knights and bishops come out first. The queen comes out later, when it can join in safely.',
      'Test: does the move bring a minor piece into play, or does it move the queen early and invite an attack?',
    ],
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    question: 'Which move develops better here?',
    choices: ['Qh5, the queen comes out early', 'Nf3, a knight comes into play'],
    answer: 1,
    hint: 'Count the pieces that have left their starting squares after each move.',
  },
  {
    id: 'principle-castle-01',
    level: 2,
    motif: 'development',
    title: 'Castle early',
    body: [
      'Once the pieces are out, move the king to safety. Castling does it in one move and brings a rook toward the centre.',
      'Test: after your move, is your king still in the centre with pieces that can reach it?',
    ],
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    question: 'Which move makes the king safe?',
    choices: ['Qh5, attacks f7', 'O-O, the king reaches safety', 'h3, a quiet pawn move', 'Bxf7+, a sacrifice'],
    answer: 1,
    hint: 'Castling is the one move that moves the king to safety and brings a rook out in the same turn.',
  },
  {
    id: 'principle-centre-01',
    level: 1,
    motif: 'development',
    title: 'Take the centre',
    body: [
      'The centre squares d4, d5, e4 and e5 decide where the pieces can go. A pawn that takes space there gives your pieces room.',
      'Test: does the pawn move fight for the centre, or does it only move on the edge?',
    ],
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
    question: 'Which pawn move fights for the centre?',
    choices: ['c4, takes more of the centre', 'a4, a flank pawn', 'h4, a flank pawn', 'g4, a flank pawn'],
    answer: 0,
    hint: 'Which pawn can put pressure on the d5 pawn and open lines for your pieces?',
  },
  {
    id: 'principle-knight-01',
    level: 2,
    motif: 'development',
    title: 'Knights to the centre',
    body: [
      'A knight on the rim has few squares. A knight in the centre reaches many of them.',
      'Test: after the move, does the knight control more squares than before?',
    ],
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    question: 'Which knight move is more useful?',
    choices: ['Na3, a knight on the rim', 'Nc3, a knight to the centre'],
    answer: 1,
    hint: 'The knight on c3 reaches the centre. The knight on a3 is stuck on the edge.',
  },
];

export const LESSON_IDS = LESSONS.map((l) => l.id);
