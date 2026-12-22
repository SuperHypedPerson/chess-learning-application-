import { useEffect, useRef } from 'react';
import { Chessground } from 'chessground';
import type { Api } from 'chessground/api';
import type { Config } from 'chessground/config';
import type { Key } from 'chessground/types';
import { Chess } from 'chess.js';

interface Props {
  fen: string;
  /** Player may move only when interactive. */
  interactive: boolean;
  orientation: 'white' | 'black';
  onMove?: (from: string, to: string) => void;
  /** Highlight a square pair (last move, or the answer). */
  lastMove?: [string, string];
}

/** Legal destinations for the side to move, keyed by from-square. */
export function destsFor(fen: string): Map<Key, Key[]> {
  const pos = new Chess(fen);
  const map = new Map<Key, Key[]>();
  for (const m of pos.moves({ verbose: true })) {
    const list = map.get(m.from as Key) ?? [];
    list.push(m.to as Key);
    map.set(m.from as Key, list);
  }
  return map;
}

export function Board({ fen, interactive, orientation, onMove, lastMove }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  useEffect(() => {
    if (!ref.current) return;
    const turn = new Chess(fen).turn() === 'w' ? 'white' : 'black';
    const config: Config = {
      fen,
      orientation,
      turnColor: turn,
      coordinates: true,
      animation: { enabled: true, duration: 180 },
      highlight: { lastMove: true, check: true },
      movable: {
        free: false,
        color: interactive ? turn : undefined,
        dests: interactive ? destsFor(fen) : new Map(),
        showDests: true,
        events: {
          after: (orig: Key, dest: Key) => onMoveRef.current?.(orig, dest),
        },
      },
      draggable: { showGhost: true },
      selectable: { enabled: true },
      drawable: { enabled: false },
      premovable: { enabled: false },
      predroppable: { enabled: false },
      lastMove: lastMove as [Key, Key] | undefined,
    };
    api.current = Chessground(ref.current, config);
    return () => {
      api.current?.destroy();
      api.current = null;
    };
    // The board is created once; later changes go through set() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!api.current) return;
    const turn = new Chess(fen).turn() === 'w' ? 'white' : 'black';
    api.current.set({
      fen,
      orientation,
      turnColor: turn,
      lastMove: lastMove as [Key, Key] | undefined,
      movable: {
        free: false,
        color: interactive ? turn : undefined,
        dests: interactive ? destsFor(fen) : new Map(),
      },
    });
  }, [fen, interactive, orientation, lastMove]);

  return <div className="board-wrap"><div ref={ref} className="cg-wrap" /></div>;
}
