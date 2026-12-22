# Progression: how the app gets harder as you improve

Teo starts at about 230 Elo. Every training part should get harder as he improves: drills, mate drills, lessons, the middlegame lab, and the bots.

## Levels

| Level | Puzzle rating (Lichess) | Drills and lessons | Lab lines | Bot |
|---|---|---|---|---|
| 1 | under 1100 | hanging pieces, forks, pins, back-rank and smothered mates in one, mate in two | Giuoco Pianissimo | Beginner, Casual |
| 2 | 1100 to 1399 | knight forks, pins, smothered mate in one, the pin lesson | London System | Club |
| 3 | 1400 to 1699 | mate in two, forks, back-rank mates, queen-and-king mate lesson | Queen's Gambit Declined | Strong club, Advanced |
| 4 | 1700 and up | forks, pins, hanging pieces, mates, trade-when-ahead lesson | (more lines to come) | Expert |

Drills and mates come from the Lichess puzzle database (CC0). Each puzzle is placed in a level by its rating. Rating bands are a starting ladder; tune them from results after 30 days.

Each item has a `level`. Levels are a starting ladder. Tune them from results after 30 days.

## How the player moves up

- The player is at level L until they have at least 10 attempts at level L, with at least 80% correct over their last 10.
- Then level L+1 opens. Items at or below the current level are the ones offered.
- Code: `src/domain/progression.ts`, tested in `src/domain/progression.test.ts`.

## Bots

- Start at the Beginner level. After each game: a win moves the bot one step up, a loss one step down, a draw holds (`nextBotIndex` in `src/content/botLevels.ts`).
- The bot steps are estimates until checked against test games (spec Phase 5 gate: 20 games in the target band).

## Known gaps

- Puzzle set: 683 puzzles, capped at 30 per motif and level. Level 4 back-rank mates have only 4 puzzles, and level 4 smothered mates have 19. Some motif-and-level pairs have no puzzles at all. These are the first things to fill.
- The shipped set is built by `scripts/build-puzzles.ts` from the Lichess database. Each puzzle passes chess.js and the mate solver before it ships; `src/content/drills.test.ts` checks them again.
- Each puzzle's line is shown after the answer, but the app checks only the first move. Multi-move follow-ups are not graded yet.
- Lessons: five in total, one per level 1 to 4 plus an extra at level 2 and 3. Lessons need more levels.
- Lab: three lines, one per level 1 to 3. Level 4 has no line yet.
- The bot step rule is simple. Teo's real results should decide whether it needs changing.
