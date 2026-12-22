const { chromium } = require('playwright');
const { Chess } = require('chess.js');
const D = require('/tmp/scratch/drills.json');
const BASE = 'http://localhost:4173/';
const SHOTS = '/tmp/scratch/shots/';
const MOTIF_NAME = { fork: 'Fork', backRank: 'Back-rank mate', smotheredMate: 'Smothered mate', mateTwo: 'Mate in two', pin: 'Pin', hangingPiece: 'Hanging piece', conversion: 'Converting a lead', endgame: 'Endgame', development: 'Development' };
const PGN = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 9. exd5 Nxd5 10. Qb3 Nce7 11. O-O O-O 12. Rfe1 c6';

function mateMove(fen, n) {
  const pos = new Chess(fen);
  for (const san of pos.moves()) {
    const p2 = new Chess(fen); p2.move(san);
    if (p2.isCheckmate()) return san;
  }
  if (n < 2) return null;
  for (const san of pos.moves()) {
    const p2 = new Chess(fen); p2.move(san);
    const replies = p2.moves();
    if (replies.length === 0) continue;
    const ok = replies.every((r) => { const p3 = new Chess(p2.fen()); p3.move(r); return p3.moves().some((m2) => { const p4 = new Chess(p3.fen()); p4.move(m2); return p4.isCheckmate(); }); });
    if (ok) return san;
  }
  return null;
}
const log = (...a) => console.log(a.join(' '));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function clickMove(page, fen, san) {
  const pos = new Chess(fen);
  const m = pos.move(san);
  const flipped = new Chess(fen).turn() === 'b';
  await page.locator('.cg-wrap').first().scrollIntoViewIfNeeded();
  await sleep(200);
  const box = await page.locator('.cg-wrap').first().boundingBox();
  const sq = (s) => {
    const f = s.charCodeAt(0) - 97, r = Number(s[1]) - 1;
    const x = flipped ? 7 - f : f, y = flipped ? r : 7 - r;
    return { x: box.x + (x + 0.5) * box.width / 8, y: box.y + (y + 0.5) * box.height / 8 };
  };
  const a = sq(m.from), b = sq(m.to);
  await page.mouse.click(a.x, a.y);
  await sleep(150);
  await page.mouse.click(b.x, b.y);
}

async function doLesson(page, h1, info, shot) {
  const n = await page.locator('.choices button').count();
  const order = [...Array(n).keys()].filter((i) => i !== info.answer).concat([info.answer]);
  for (const i of order) {
    await page.locator('.choices button').nth(i).evaluate((e) => e.click());
    await sleep(300);
    if (await page.getByRole('button', { name: /^(Next|Finish session)$/ }).count()) break;
  }
  log('lesson', JSON.stringify(h1), 'wrong first, then right; next visible:', await page.getByRole('button', { name: /^(Next|Finish session)$/ }).count() > 0);
  await page.getByRole('button', { name: /^(Next|Finish session)$/ }).evaluate((e) => e.click());
  await sleep(500);
}

async function doDrill(page, h1, info, policy) {
  if (await page.getByText('What motif is this?').count()) {
    const correct = MOTIF_NAME[info.motif];
    const btns = page.locator('.answer-bar .choice');
    const names = await btns.allInnerTexts();
    const pick = policy === 'wrongMotif' ? names.findIndex((t) => t.trim() !== correct) : names.findIndex((t) => t.trim() === correct);
    await btns.nth(pick).evaluate((e) => e.click());
    await sleep(300);
  }
  await page.getByText('Play the move').waitFor({ timeout: 5000 });
  if (policy === 'show') {
    await page.getByRole('button', { name: 'Show answer' }).evaluate((e) => e.click());
  } else if (policy === 'wrongMove') {
    const pos = new Chess(info.fen);
    const sol = info.kind === 'tactic' ? info.solution : null;
    const legal = pos.moves();
    const wrong = legal.find((s) => s !== sol) ?? legal[0];
    await clickMove(page, info.fen, wrong);
  } else {
    if (info.kind === 'tactic' && info.line) {
      const pos = new Chess(info.fen);
      for (let i = 0; i < info.line.length; i += 2) {
        await clickMove(page, pos.fen(), info.line[i]);
        pos.move(info.line[i]);
        if (i + 1 < info.line.length) { await sleep(1300); pos.move(info.line[i + 1]); }
        await sleep(400);
      }
    } else {
      await clickMove(page, info.fen, info.solution);
    }
  }
  await page.getByText(/^(Correct\.|Not this time\.)$/).waitFor({ timeout: 8000 });
  const res = await page.getByText(/^(Correct\.|Not this time\.)$/).innerText();
  log('drill', JSON.stringify(h1), 'policy', policy, '->', res);
  await page.getByRole('button', { name: /^(Next|Finish session)$/ }).evaluate((e) => e.click());
  await sleep(500);
}

let PAGE = null;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); PAGE = page;
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

  // 1. A new player opens Today
  await page.goto(BASE + '#/today', { waitUntil: 'networkidle' });
  await page.screenshot({ path: SHOTS + 'w1-today.png', fullPage: true });
  log('today plan text:', (await page.locator('.hero').innerText()).split('\n').join(' | '));
  await page.getByRole('button', { name: /Start today/ }).evaluate((e) => e.click());
  await sleep(600);

  // 2. Daily session
  let drillCount = 0;
  for (let step = 0; step < 40; step++) {
    const body = await page.locator('body').innerText();
    if (body.includes('Session done')) break;
    const h1 = (await page.locator('h1').first().innerText()).trim(); log('step', step, 'heading', JSON.stringify(h1));
    if (D.lessons[h1]) { await doLesson(page, h1, D.lessons[h1]); continue; }
    if (D.drills[h1]) {
      const info = D.drills[h1];
      const policy = ['wrongMotif', 'wrongMove', 'show'][drillCount] ?? 'right';
      if (policy === 'show' && info.kind === 'mate') info.mateMove = info.solution ?? null;
      if (info.kind === 'mate') { info.solution = info.solution ?? null; }
      if (info.kind === 'mate' && !info.solution) { info.solution = mateMove(info.fen, info.mateIn); if (!info.solution) log('no mate found by walker for', h1); }
      drillCount++;
      await doDrill(page, h1, info, policy);
      continue;
    }
    log('unknown screen heading:', JSON.stringify(h1));
    break;
  }
  await sleep(300);
  log('session end text:', ((await page.locator('body').innerText()).match(/Session done[^\n]*/) || ['(not found)'])[0]);
  await page.screenshot({ path: SHOTS + 'w2-session-done.png', fullPage: true });

  // 3. Reopen the app: progress kept?
  await page.reload({ waitUntil: 'networkidle' });
  await page.goto(BASE + '#/today', { waitUntil: 'networkidle' });
  await sleep(400);
  log('after reopen, today text:', (await page.locator('.screen').first().innerText()).split('\n').slice(0, 4).join(' | '));
  await page.screenshot({ path: SHOTS + 'w3-reopen.png', fullPage: true });

  // 4. Level-up: seed 10 correct level 1 attempts (test setup), then reopen
  await page.evaluate(() => {
    const raw = localStorage.getItem('chess-drills:v1');
    const shape = raw ? JSON.parse(raw) : { schedules: [], attempts: [], settings: null, labRuns: [], gameReviews: [], botGames: [] };
    const d = new Date(); const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    for (let i = 0; i < 10; i++) {
      const iso = new Date(Date.now() + i).toISOString();
      shape.attempts.push({ id: crypto.randomUUID(), itemId: i % 2 ? 'backrank-queen-01' : 'backrank-rook-01', motif: 'backRank', correct: true, elapsedMs: 3000, date: ymd, at: iso, updatedAt: iso, deleted: false });
    }
    localStorage.setItem('chess-drills:v1', JSON.stringify(shape));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.goto(BASE + '#/progress', { waitUntil: 'networkidle' });
  await sleep(400);
  log('level after seeding 10 correct level 1 attempts:', (await page.locator('h2').first().innerText()));
  await page.screenshot({ path: SHOTS + 'w4-levelup.png', fullPage: true });
  await page.goto(BASE + '#/today', { waitUntil: 'networkidle' });
  await sleep(400);
  await page.screenshot({ path: SHOTS + 'w5-today-strength.png', fullPage: true });
  log('today has strength card:', (await page.getByText('Motif strength').count()) > 0);

  // 5. Bot game to the end
  await page.goto(BASE + '#/play', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Start a game' }).evaluate((e) => e.click());
  await sleep(800);
  await clickMove(page, new Chess().fen(), 'e4');
  await sleep(6000);
  log('bot moved, move count on board:', await page.locator('.cg-wrap piece, .cg-wrap .piece').count());
  await page.screenshot({ path: SHOTS + 'w6-bot-playing.png', fullPage: true });
  await page.getByRole('button', { name: 'Resign' }).evaluate((e) => e.click());
  await sleep(800);
  log('bot game result text:', ((await page.locator('body').innerText()).match(/Result: [^\n]*/) || ['(no result)'])[0]);
  await page.screenshot({ path: SHOTS + 'w7-bot-result.png', fullPage: true });

  // 6. Paste a game into review
  await page.goto(BASE + '#/games', { waitUntil: 'networkidle' });
  await page.locator('textarea').first().fill(PGN);
  await page.getByRole('button', { name: 'Load game' }).evaluate((e) => e.click());
  await sleep(400);
  await page.getByRole('button', { name: 'I was White' }).evaluate((e) => e.click());
  await page.locator('.move-grid .choice').nth(4).evaluate((e) => e.click());
  await sleep(400);
  await page.screenshot({ path: SHOTS + 'w8-review-pick.png', fullPage: true });
  await page.getByRole('button', { name: /Next: find the better move/ }).evaluate((e) => e.click());
  await sleep(400);
  await page.screenshot({ path: SHOTS + 'w9-review-better.png', fullPage: true });
  await page.getByRole('button', { name: 'Save review' }).evaluate((e) => e.click());
  await sleep(600);
  log('review after save:', ((await page.locator('body').innerText()).split('\n').filter((l) => /saved|Saved|review/i.test(l)).slice(0, 3).join(' | ')));
  await page.screenshot({ path: SHOTS + 'w10-review-saved.png', fullPage: true });

  log('page errors:', JSON.stringify(errs.slice(0, 10)));
  await b.close();
})().catch(async (e) => { console.log('WALK FAILED:', e.message.split('\n')[0]); try { if (PAGE) { console.log('at heading:', await PAGE.locator('h1').first().innerText()); await PAGE.screenshot({ path: SHOTS + 'fail.png', fullPage: true }); } } catch (x) {} process.exit(1); });
