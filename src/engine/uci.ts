import { Chess } from 'chess.js';

/** Stockfish 18 (lite, single-threaded WebAssembly), run in a Web Worker. GPL-3.0; see public/engine/NOTICE.md. */
export interface Analysis {
  uci: string; // best move, UCI notation, e.g. "b5d6"
  san: string | null; // same move in SAN for the position it was searched in
  cp: number | null; // centipawns from the side to move's view
  mate: number | null; // moves to mate, if the engine sees one
  pv: string[]; // principal variation, first few moves in UCI
}

export interface GoOptions {
  depth?: number;
  movetimeMs?: number;
}

export function uciToSan(fen: string, uci: string): string | null {
  if (!uci || uci === '(none)') return null;
  try {
    const pos = new Chess(fen);
    return pos.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci[4] : undefined }).san;
  } catch {
    return null;
  }
}

export class UciEngine {
  private worker: Worker;
  private listeners = new Set<(line: string) => void>();
  private ready: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();

  constructor() {
    this.worker = new Worker(new URL('engine/stockfish-18-lite-single.js', document.baseURI));
    this.worker.onmessage = (e: MessageEvent) => {
      const line = String(e.data);
      for (const l of [...this.listeners]) l(line);
    };
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd);
  }

  private waitFor(match: (line: string) => boolean, timeoutMs: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.listeners.delete(handler);
        reject(new Error('The engine did not answer in time.'));
      }, timeoutMs);
      const handler = (line: string) => {
        if (match(line)) {
          clearTimeout(timer);
          this.listeners.delete(handler);
          resolve(line);
        }
      };
      this.listeners.add(handler);
    });
  }

  private init(): Promise<void> {
    if (!this.ready) {
      this.ready = (async () => {
        const uciok = this.waitFor((l) => l === 'uciok', 15000);
        this.send('uci');
        await uciok;
        await this.sync();
      })();
    }
    return this.ready;
  }

  private async sync() {
    const ok = this.waitFor((l) => l === 'readyok', 15000);
    this.send('isready');
    await ok;
  }

  /** Run jobs one at a time, so answers never mix. */
  private serial<T>(job: () => Promise<T>): Promise<T> {
    const next = this.queue.then(job, job);
    this.queue = next.catch(() => undefined);
    return next;
  }

  /** Limit playing strength with the Skill Level option (0 weakest, 20 strongest). */
  setSkill(level: number): Promise<void> {
    return this.serial(async () => {
      await this.init();
      this.send(`setoption name Skill Level value ${Math.max(0, Math.min(20, Math.round(level)))}`);
      await this.sync();
    });
  }

  analyse(fen: string, opts: GoOptions): Promise<Analysis> {
    return this.serial(async () => {
      await this.init();
      this.send(`position fen ${fen}`);
      let cp: number | null = null;
      let mate: number | null = null;
      let pv: string[] = [];
      const info = (line: string) => {
        if (!line.startsWith('info ')) return;
        const score = /score (cp|mate) (-?\d+)/.exec(line);
        if (score) {
          if (score[1] === 'cp') {
            cp = Number(score[2]);
            mate = null;
          } else {
            mate = Number(score[2]);
            cp = null;
          }
        }
        const p = / pv (.+)$/.exec(line);
        if (p) pv = p[1].split(' ').slice(0, 6);
      };
      this.listeners.add(info);
      const done = this.waitFor((l) => l.startsWith('bestmove'), 120000);
      const go = opts.depth ? `go depth ${opts.depth}` : `go movetime ${opts.movetimeMs ?? 800}`;
      this.send(go);
      try {
        const best = await done;
        const uci = best.split(' ')[1] ?? '';
        return { uci, san: uciToSan(fen, uci), cp, mate, pv };
      } finally {
        this.listeners.delete(info);
      }
    });
  }

  dispose() {
    this.send('quit');
    this.worker.terminate();
  }
}

let shared: UciEngine | null = null;

/** One engine for the whole app, created on first use. */
export function getEngine(): UciEngine {
  if (!shared) shared = new UciEngine();
  return shared;
}
