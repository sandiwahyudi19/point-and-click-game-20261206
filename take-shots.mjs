// Play-test and screenshot driver for Mira Lights the Lighthouse.
// Serves game/ over localhost, drives the real game with mouse clicks,
// asserts the whole puzzle chain, and takes the 4 entry screenshots.
// Usage: node take-shots.mjs [port]
import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire('/home/hatch/workspace/mobile-diagnosis/node_modules/playwright/index.js');
const { chromium } = require('/home/hatch/workspace/mobile-diagnosis/node_modules/playwright/index.js');

const ENTRY = '/home/hatch/workspace/make-fun/point-and-click-entry';
const PORT = process.argv[2] || '8084';

const server = spawn('node', ['serve.ts', '--port', PORT], { cwd: ENTRY, stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = '';
server.stdout.on('data', (d) => { serverLog += d; });
server.stderr.on('data', (d) => { serverLog += d; });
await new Promise((r) => setTimeout(r, 1500));

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`);
  if (!ok) failures += 1;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  const requests = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('request', (req) => requests.push(req.url()));
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);

  const state = () => page.evaluate(() => {
    const s = window.__lighthouse.state;
    return {
      dialogue: s.dialogue, queue: s.dialogueQueue.length, inventory: [...s.inventory],
      hasKey: s.hasKey, chestOpen: s.chestOpen, metGus: s.metGus, gotWick: s.gotWick,
      lampFilled: s.lampFilled, lampLit: s.lampLit, won: s.won, walking: s.miraWalking,
    };
  });
  const advanceDialogue = async () => {
    for (let i = 0; i < 6; i++) {
      const s = await state();
      if (!s.dialogue) return;
      await page.mouse.click(640, 60);
      await page.waitForTimeout(150);
    }
  };
  const clickHotspot = async (id) => {
    const h = await page.evaluate((hotId) => {
      const found = window.__lighthouse.hotspots.find((x) => x.id === hotId);
      return { x: found.x, y: found.y };
    }, id);
    await page.mouse.click(h.x, h.y);
    await page.waitForFunction(
      () => !window.__lighthouse.state.miraWalking && !window.__lighthouse.state.pendingAction,
      null, { timeout: 8000 },
    );
    await page.waitForTimeout(200);
  };

  // Intro dialogue is showing; the scene is painted behind it.
  let s = await state();
  check('intro dialogue shows', s.dialogue?.speaker === 'Mira', s.dialogue?.text?.slice(0, 40) ?? '');

  // Hover over the lamp: the cursor answers with a verb.
  await page.mouse.move(700, 330);
  await page.waitForTimeout(150);
  const hover = await page.evaluate(() => window.__lighthouse.state.hover?.id);
  check('hover finds the lamp hotspot', hover === 'lamp', hover ?? 'none');

  await advanceDialogue();

  // 1. Take the brass key.
  await clickHotspot('key');
  s = await state();
  check('key picked up', s.inventory.includes('key') && s.hasKey, s.inventory.join(','));
  await advanceDialogue();

  // 2. Unlock the sea chest: oil and flint inside, key spent.
  await clickHotspot('chest');
  s = await state();
  check('chest opens, oil and flint gained', s.chestOpen && s.inventory.includes('oil') && s.inventory.includes('flint') && !s.inventory.includes('key'), s.inventory.join(','));
  await advanceDialogue();

  // 3. Talk to Gus: he remembers the chest is open and the lamp is dark.
  await clickHotspot('gus');
  s = await state();
  check('Gus met, first line showing', s.metGus && s.dialogue?.speaker === 'Gus', s.dialogue?.text?.slice(0, 50) ?? '');

  // COVER: oil + flint in the pocket, Gus talking, Mira beside him.
  await page.screenshot({ path: `${ENTRY}/screenshots/1-cover.jpg`, type: 'jpeg', quality: 82 });
  console.log('1-cover.jpg:', statSync(`${ENTRY}/screenshots/1-cover.jpg`).size, 'bytes');
  await advanceDialogue();

  // 4. Talk to Gus again: he gives Mira the fresh wick.
  await clickHotspot('gus');
  s = await state();
  check('Gus gives the wick', s.gotWick && s.inventory.includes('wick'), s.inventory.join(','));
  // Screenshot mid-dialogue, on the line where he hands it over.
  await page.mouse.click(640, 60);
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${ENTRY}/screenshots/3-dialogue.jpg`, type: 'jpeg', quality: 82 });
  console.log('3-dialogue.jpg:', statSync(`${ENTRY}/screenshots/3-dialogue.jpg`).size, 'bytes');
  await advanceDialogue();

  // 5. Fill the lamp with the oil.
  await clickHotspot('lamp');
  s = await state();
  check('lamp filled, oil spent', s.lampFilled && !s.inventory.includes('oil'), s.inventory.join(','));
  await page.screenshot({ path: `${ENTRY}/screenshots/2-puzzle.jpg`, type: 'jpeg', quality: 82 });
  console.log('2-puzzle.jpg:', statSync(`${ENTRY}/screenshots/2-puzzle.jpg`).size, 'bytes');
  await advanceDialogue();

  // 6. Set the wick, then strike the flint: the lamp burns, the game is won.
  await clickHotspot('lamp');
  s = await state();
  check('wick set, flint still held', !s.inventory.includes('wick') && s.inventory.includes('flint'), s.inventory.join(','));
  await advanceDialogue();
  await clickHotspot('lamp');
  s = await state();
  check('lamp lit, game won', s.lampLit && s.won, `lit=${s.lampLit} won=${s.won}`);
  // Shoot the lit lamp the moment it catches, before the win panel rises.
  await page.mouse.move(120, 690);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${ENTRY}/screenshots/4-win.jpg`, type: 'jpeg', quality: 82 });
  console.log('4-win.jpg:', statSync(`${ENTRY}/screenshots/4-win.jpg`).size, 'bytes');

  // Play again resets the game (the panel rises 1.2 s after the win).
  await page.waitForFunction(
    () => Date.now() - window.__lighthouse.state.winShownAt > 1300,
    null, { timeout: 5000 },
  );
  const again = await page.evaluate(() => window.__lighthouse.againButton);
  await page.mouse.click(again.x + 100, again.y + 26);
  await page.waitForTimeout(300);
  s = await state();
  check('play again resets', !s.won && !s.lampLit && s.inventory.length === 0, s.inventory.join(','));

  const external = requests.filter((u) => !u.startsWith(`http://localhost:${PORT}`));
  check('zero network requests outside localhost', external.length === 0, external.join(', ') || `${requests.length} local requests`);
  check('no page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
} finally {
  await browser.close();
  server.kill();
  console.log('server log:', serverLog.trim());
}
console.log(failures === 0 ? 'ALL PLAY-TESTS PASSED' : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
