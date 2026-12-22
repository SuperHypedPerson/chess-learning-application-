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
];

export const LESSON_IDS = LESSONS.map((l) => l.id);
