# Chess Drills

A chess training app for club players who want to win more games. It trains pattern recognition with themed drills and spaced review, uses a fixed routine at the board, and (in a later phase) turns known opening lines into a middlegame plan.

Status: **Phase 1, web build.** Drills, mate drills, the review schedule, the daily plan, and the Today, Drill, Review, Progress and Settings screens. See the spec for the full plan.

## Run it

```sh
npm install
npm run dev      # local dev server
npm test         # content checks and scheduling tests
npm run build    # typecheck and production build into dist/
```

The build uses relative paths, so `dist/` can be served from any static host (GitHub Pages, Cloudflare Pages).

## How it is built

- TypeScript, React and Vite. Pinned versions in `package-lock.json`.
- `chess.js` for move legality, FEN and SAN. Mate checks use a small search in `src/domain/mate.ts`.
- `chessground` for the board.
- Content is data: `src/content/drills.ts`. Adding a position does not change the code. `drills.test.ts` checks every position is legal and every mate drill has a mating move.
- Progress is stored behind `ProgressStore` (`src/storage/store.ts`). Phase 1 uses `localStorage` (`localStore.ts`). Every record has a UUID `id`, an `updatedAt` time, and a `deleted` flag, so sync can merge later without a rewrite.
- Spaced review: a correct answer multiplies the gap by 2.5 (gaps 1, 3, 8, 20 days); a miss returns the item tomorrow with the gap reset to 1 day. Starting values, to be tuned from the player's results after 30 days (`src/domain/srs.ts`).

## Licence

GPL-3.0-only (see `LICENSE`). The app includes `chessground` (GPL-3.0-or-later), so the whole app is GPL-3.0. Other dependencies: `chess.js` (BSD-2-Clause), `react` (MIT), `react-dom` (MIT).
