# Progression: how the app gets harder as you improve

Teo starts at about 230 Elo. Every training part should get harder as he improves: drills, mate drills, lessons, the middlegame lab, and the bots.

## Levels

| Level | Rough strength | Drills and lessons | Lab lines | Bot |
|---|---|---|---|---|
| 1 | 230 to 400 Elo | hanging pieces, mate in one (back rank) | Giuoco Pianissimo | Beginner, Casual |
| 2 | 400 to 600 Elo | knight forks, smothered mate in one | London System | Club |
| 3 | 600 to 900 Elo | mate in two | (more lines to come) | Strong club |
| 4 and up | to be written | pins, skewers, conversion, endgames | to be written | to be checked |

Each item has a `level`. Levels are a starting ladder. Tune them from results after 30 days.

## How the player moves up

- The player is at level L until they have at least 10 attempts at level L, with at least 80% correct over their last 10.
- Then level L+1 opens. Items at or below the current level are the ones offered.
- Code: `src/domain/progression.ts`, tested in `src/domain/progression.test.ts`.

## Bots

- Start at the Beginner level. After each game: a win moves the bot one step up, a loss one step down, a draw holds (`nextBotIndex` in `src/content/botLevels.ts`).
- The bot steps are estimates until checked against test games (spec Phase 5 gate: 20 games in the target band).

## Known gaps

- Level 3 has only six mate-in-two positions, found by a solver search (`scripts/find-mate-in-two.ts`). They are verified, but they are all king-and-queen endings. Level 3 needs real tactical positions.
- Level 4 and up have no content yet. The top level shown today is 3, and the app says so.
- Lab: two lines so far, one per level 1 and 2.
- The bot step rule is simple. Teo's real results should decide whether it needs changing.
