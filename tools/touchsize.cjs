// Echte Kontaktgrößen wie auf dem iPad: Fingerkuppe Radius 21 (42 px), fester Kinderfinger Radius 31 (62 px), Hand Radius 60 (120 px)
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8140/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__test = true; Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { setTimeout(() => u.onend && u.onend(), 300); }, cancel() {}, getVoices: () => [] }, configurable: true }); });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const F = (x, y, r = 31, id = 1) => ({ x, y, radiusX: r, radiusY: r, id });
  await p.goto(base); await p.waitForSelector('.start');
  await p.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.resetProgress(); const st = s.getState(); st.figure = 'ritter'; st.introSeen = true; st.played = { 'wald-farben': 1, 'zahl-einpacken': 1, 'schreib-formen': 1 }; st.settings = { ...s.settings(), alter: 3, limitMin: 0 }; s.save(); });
  await p.click('.start', { force: true }); await p.waitForSelector('.screen-map');
  const idle = () => p.waitForFunction(() => !document.querySelector('.task-area.listening'), null, { timeout: 15000 });
  const center = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  async function tap(pt, r) { await touch('touchStart', [F(pt.x, pt.y, r)]); await sleep(60); await touch('touchEnd', []); await sleep(250); }
  async function drag(a, z, r, extra = []) {
    await touch('touchStart', [...extra, F(a.x, a.y, r)]);
    for (let k = 1; k <= 12; k++) await touch('touchMove', [...extra, F(a.x + (z.x - a.x) * k / 12, a.y + (z.y - a.y) * k / 12, r)]);
    if (extra.length) await touch('touchEnd', extra); await touch('touchEnd', []); await sleep(300);
  }
  // 1. Farben sortieren: Stein ziehen und Stein antippen + Kiste antippen, fester Finger
  await p.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.getState().step['wald-farben'] = 0; s.save(); window.__go('round', { place: 'wald', idx: 0 }); });
  await idle();
  if (await p.$('.gem')) {
    const binSel = () => p.evaluate(() => { const g = document.querySelector('.gem:not(.placed)'); return `.color-chest[data-c="${g.dataset.c}"][data-r="${g.dataset.r}"]`; });
    let n0 = await p.$$eval('.gem.placed', l => l.length);
    await drag(await center('.gem:not(.placed)'), await center(await binSel()), 31);
    ok((await p.$$eval('.gem.placed', l => l.length)) === n0 + 1, 'Farben: Stein mit festem Finger (62 px) in die Kiste ziehen');
    n0 = await p.$$eval('.gem.placed', l => l.length);
    const bin = await binSel();
    await tap(await center('.gem:not(.placed)'), 31); await tap(await center(bin), 31);
    ok((await p.$$eval('.gem.placed', l => l.length)) === n0 + 1, 'Farben: Stein und Kiste mit festem Finger antippen');
  } else console.log('- Farben: andere Aufgabenart, übersprungen');
  // 2. In die Kiste: ein Ding antippen
  await p.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.getState().step['zahl-einpacken'] = 0; s.save(); window.__go('round', { place: 'zahl', idx: 1 }); });
  await idle();
  await tap(await center('.pile .item:not(.placed)'), 31);
  ok((await p.$$eval('.slot.filled', l => l.length)) === 1, 'In die Kiste: Ding mit festem Finger antippen');
  // 3. Formen malen (Stufe 2): fester Finger, dann mit aufgelegter Hand
  const templ = () => p.evaluate(() => { const svg = document.querySelector('.trace-svg'); const m = svg.getScreenCTM(); return [...svg.querySelectorAll('.guide path')].map(path => { const L = path.getTotalLength(), pts = []; for (let l = 0; l <= L; l += 6) { const q = path.getPointAtLength(l); pts.push({ x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f }); } return pts; }); });
  async function drawShape(r, palm) {
    const before = await p.evaluate(() => window.__tn);
    for (const pts of await templ()) {
      const extra = palm ? [palm] : [];
      if (palm) { await touch('touchStart', [palm]); await sleep(40); }
      await touch('touchStart', [...extra, F(pts[0].x, pts[0].y, r)]);
      for (const q of pts) await touch('touchMove', [...extra, F(q.x, q.y, r)]);
      if (extra.length) await touch('touchEnd', extra); await touch('touchEnd', []); await sleep(250);
    }
    await sleep(1200);
    return (await p.evaluate(() => window.__tn)) !== before || !!(await p.$('.drawn-own'));
  }
  await p.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.getState().step['schreib-formen'] = 1; s.save(); window.__go('round', { place: 'schreib', idx: 2 }); });
  await idle();
  ok(await drawShape(31), 'Formen malen: fester Finger (62 px) malt die Form');
  await p.waitForFunction(() => !document.querySelector('.drawn-own'), null, { timeout: 10000 }).catch(() => {}); await idle();
  const r0 = await p.evaluate(() => document.querySelector('.trace-svg').getBoundingClientRect().toJSON());
  const palm = { x: r0.right - 60, y: r0.bottom - 40, radiusX: 60, radiusY: 60, id: 2 };
  ok(await drawShape(42, palm), 'Formen malen: flacher Finger (84 px), Hand (120 px) liegt auf');
  await p.waitForFunction(() => !document.querySelector('.drawn-own'), null, { timeout: 10000 }).catch(() => {}); await idle();
  const strokes0 = await p.$$eval('.userink path', l => l.length);
  await touch('touchStart', [palm]); for (let k = 0; k < 8; k++) await touch('touchMove', [{ ...palm, x: palm.x - k * 6 }]); await touch('touchEnd', []); await sleep(400);
  ok((await p.$$eval('.userink path', l => l.length)) === strokes0, 'Formen malen: die Hand allein malt nichts');
  console.log(errs.length ? 'Seitenfehler: ' + errs.join(' | ') : 'keine Seitenfehler');
  console.log(fails ? `${fails} fehlgeschlagen` : 'alle bestanden');
  await b.close();
})();
