import { describe, expect, it } from 'vitest';
import { explainMove, explainPosition } from './explain';

// White bishop on c4 is undefended, and the black pawn on d5 attacks it.
const LOOSE = '4k3/8/8/3p4/2B5/8/8/4K3 w - - 0 1';

describe('explainPosition', () => {
  it('names the loose piece and its attacker for the side to move', () => {
    const lines = explainPosition(LOOSE);
    expect(lines).toContain('Your bishop on c4 is not protected, and the pawn on d5 attacks it.');
  });
});

describe('explainMove', () => {
  it('says what was won', () => {
    const r = explainMove(LOOSE, 'Bxd5');
    expect(r.lines[0]).toBe('You won a pawn on d5.');
    expect(r.leftHanging).toBe(0);
  });

  it('keeps a loose piece loose when the move does not address it', () => {
    const r = explainMove(LOOSE, 'Ke2');
    expect(r.lines).toContain('The bishop on c4 was already attacked by the pawn on d5 and still is.');
    expect(r.leftHanging).toBe(0);
  });

  it('reports a piece the move leaves unprotected', () => {
    // Knight on f3 is defended by the g2 pawn. After g3 the knight is undefended, and the rook on f8 attacks it.
    const r2 = explainMove('5r1k/8/8/8/8/5N2/6P1/4K3 w - - 0 1', 'g3');
    expect(r2.leftHanging).toBe(1);
    expect(r2.lines).toContain('Your move left the knight on f3 not protected; the rook on f8 attacks it.');
  });

  it('reports a free piece that was not taken', () => {
    const r = explainMove(LOOSE, 'Kd2');
    expect(r.missedFree).toBe(1);
    expect(r.lines).toContain('The pawn on d5 was not protected, and you could have won it.');
    expect(r.lines).toContain('Your move creates no new danger, but it misses the free piece.');
  });

  it('returns nothing for an illegal move', () => {
    expect(explainMove(LOOSE, 'Qh8').lines).toEqual([]);
  });

  it('says when the piece that moved can be retaken but is protected', () => {
    // Black knight takes the white knight on f4. The bishop on d2 can retake, and the queen on h4 defends the knight.
    const r = explainMove('4k3/8/8/7n/5N1q/8/3B4/4K3 b - - 0 1', 'Nxf4');
    expect(r.lines).toContain('Your knight on f4 can be taken by the bishop on d2, but your queen on h4 protects it.');
    expect(r.leftHanging).toBe(0);
  });
});
