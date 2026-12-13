// Berührungen wie auf dem iPad, über das Chrome-Protokoll mit echter Kontaktgröße.
// Safari meldet die doppelte, grob gestufte Größe von iOS: Fingerkuppe 42 px (Radius 21), fester Kinderfinger 62 px
// (Radius 31), flacher Finger oder Handkante 84 px (Radius 42), Handballen 120 px (Radius 60).
// Geprüft wird: fester Finger tippt, zieht und malt; die Hand daneben stört nicht (auch wenn sie so klein ist wie ein
// Finger); ein Finger, der schon während Fips' Ansage aufliegt, zählt danach; das gezogene Ding bleibt unter dem Finger.
// Aufruf: node tools/touchsize.cjs [url]   (Server: python3 tools/serve.py 8140)
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8140/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  // Sprechen dauert window.__speakMs (Standard 300 ms je Satz)
  await ctx.addInitScript(() => { window.__test = true; Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { setTimeout(() => u.onend && u.onend(), window.__speakMs || 300); }, cancel() {}, getVoices: () => [] }, configurable: true }); });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  // touchStart/touchMove nennen alle Berührungen auf dem Glas, touchEnd nur die, die gerade enden ([] = alle).
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const F = (x, y, r = 31, id = 1) => ({ x, y, radiusX: r, radiusY: r, id });
  await p.goto(base); await p.waitForSelector('.start');
  await p.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.resetProgress(); const st = s.getState(); st.figure = 'ritter'; st.introSeen = true; st.played = { 'wald-farben': 1, 'zahl-einpacken': 1, 'schreib-formen': 1 }; st.settings = { ...s.settings(), alter: 3, limitMin: 0 }; s.save(); });
  await p.click('.start', { force: true }); await p.waitForSelector('.screen-map');
  const idle = () => p.waitForFunction(() => !document.querySelector('.task-area.listening'), null, { timeout: 15000 });
  const listening = () => p.waitForFunction(() => !!document.querySelector('.task-area.listening'), null, { timeout: 15000 });
  const center = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  const centerAll = sel => p.evaluate(s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), sel);
  async function tap(pt, r) { await touch('touchStart', [F(pt.x, pt.y, r)]); await sleep(60); await touch('touchEnd', []); await sleep(250); }
  async function drag(a, z, r, extra = []) {
    await touch('touchStart', [...extra, F(a.x, a.y, r)]);
    for (let k = 1; k <= 12; k++) await touch('touchMove', [...extra.map((h, j) => ({ ...h, x: h.x + ((k + j) % 3) - 1 })), F(a.x + (z.x - a.x) * k / 12, a.y + (z.y - a.y) * k / 12, r)]);
    // Achtung: touchEnd nennt die Berührungen, die enden (hier der Finger); die Hand bleibt liegen.
    await touch('touchEnd', [F(z.x, z.y, r)]);
    await sleep(300);
  }
  const startRound = (station, place, idx, step = 0) => p.evaluate(([st, pl, i, s0]) => import('./js/engine/storage.js').then(s => { s.getState().step[st] = s0; s.save(); window.__go('round', { place: pl, idx: i }); }), [station, place, idx, step]);
  const binSel = () => p.evaluate(() => { const g = document.querySelector('.gem:not(.placed)'); return `.color-chest[data-c="${g.dataset.c}"][data-r="${g.dataset.r}"]`; });
  const placedGems = () => p.$$eval('.gem.placed', l => l.length);

  // ---------- Farben sortieren ----------
  await startRound('wald-farben', 'wald', 0); await idle();
  if (await p.$('.gem')) {
    let n0 = await placedGems();
    await drag(await center('.gem:not(.placed)'), await center(await binSel()), 31);
    ok((await placedGems()) === n0 + 1, 'Farben: Stein mit festem Finger (62 px) in die Kiste ziehen');
    n0 = await placedGems();
    const bin = await binSel();
    await tap(await center('.gem:not(.placed)'), 31); await tap(await center(bin), 31);
    ok((await placedGems()) === n0 + 1, 'Farben: Stein und Kiste mit festem Finger antippen');
    // Die Handkante (84 px) liegt auf einem anderen Stein, der Finger zieht
    const gems = await centerAll('.gem:not(.placed)');
    if (gems.length >= 2) {
      n0 = await placedGems();
      const handOn = { ...F(gems[gems.length - 1].x, gems[gems.length - 1].y, 42, 7) };
      await touch('touchStart', [handOn]); await sleep(150);
      await drag(gems[0], await center(await binSel()), 31, [handOn]);
      await touch('touchEnd', []); await sleep(300);
      ok((await placedGems()) === n0 + 1, 'Farben: Handkante (84 px) liegt auf einem Stein, der Finger zieht einen anderen – gilt');
    }
  } else console.log('- Farben: andere Aufgabenart, übersprungen');

  // ---------- In die Kiste ----------
  await startRound('zahl-einpacken', 'zahl', 1); await idle();
  const filled = () => p.$$eval('.slot.filled', l => l.length);
  await tap(await center('.pile .item:not(.placed)'), 31);
  ok((await filled()) === 1, 'In die Kiste: Ding mit festem Finger antippen');
  // Das gezogene Ding bleibt unter dem Finger
  {
    const a = await center('.pile .item:not(.placed)');
    await touch('touchStart', [F(a.x, a.y, 31)]);
    for (let k = 1; k <= 6; k++) await touch('touchMove', [F(a.x + k * 10, a.y - k * 8, 31)]);
    await sleep(80);
    const c = await center('.pile .item.dragging');
    const off = c ? Math.hypot(c.x - (a.x + 60), c.y - (a.y - 48)) : 999;
    await touch('touchEnd', []); await sleep(400);
    ok(off < 6, `In die Kiste: gezogenes Ding bleibt unter dem Finger (Abstand ${off.toFixed(0)} px)`);
  }
  // Die Hand liegt auf dem letzten Ding, der Finger tippt das erste an
  {
    const items = await centerAll('.pile .item:not(.placed)');
    const before = await filled();
    const handOn = F(items[items.length - 1].x, items[items.length - 1].y, 42, 7);
    await touch('touchStart', [handOn]); await sleep(200);
    await touch('touchStart', [handOn, F(items[0].x, items[0].y, 31)]); await sleep(80);
    await touch('touchEnd', [F(items[0].x, items[0].y, 31)]); await sleep(1300);
    await touch('touchEnd', []); await sleep(400);
    ok((await filled()) === before + 1, 'In die Kiste: Hand liegt auf einem Ding, Finger tippt ein anderes – genau eins kommt hinein');
  }

  // ---------- Formen malen ----------
  const templ = () => p.evaluate(() => { const svg = document.querySelector('.trace-svg'); const m = svg.getScreenCTM(); return [...svg.querySelectorAll('.guide path')].map(path => { const L = path.getTotalLength(), pts = []; for (let l = 0; l <= L; l += 6) { const q = path.getPointAtLength(l); pts.push({ x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f }); } return pts; }); });
  const solved = async before => (await p.evaluate(() => window.__tn)) !== before || !!(await p.$('.drawn-own'));
  async function drawShape(r, hand) {
    const before = await p.evaluate(() => window.__tn);
    let j = 0;
    const jit = h => ({ ...h, x: h.x + ((j++ % 5) - 2), y: h.y + ((j % 3) - 1) });
    for (const pts of await templ()) {
      if (hand) { await touch('touchStart', [hand]); for (let k = 0; k < 6; k++) { await touch('touchMove', [jit(hand)]); await sleep(40); } }
      const extra = hand ? [hand] : [];
      await touch('touchStart', [...extra, F(pts[0].x, pts[0].y, r)]);
      for (const q of pts) await touch('touchMove', [...extra.map(jit), F(q.x, q.y, r)]);
      const last = pts[pts.length - 1];
      if (hand) await touch('touchEnd', [F(last.x, last.y, r)]);   // erst der Finger, dann die Hand
      await touch('touchEnd', []); await sleep(250);
    }
    await sleep(1200);
    return solved(before);
  }
  const nextShape = async () => { await p.waitForFunction(() => !document.querySelector('.drawn-own'), null, { timeout: 10000 }).catch(() => {}); await idle(); };
  await startRound('schreib-formen', 'schreib', 2, 1); await idle();
  ok(await drawShape(31), 'Formen malen: fester Finger (62 px) malt die Form');
  await nextShape();
  const r0 = await p.evaluate(() => document.querySelector('.trace-svg').getBoundingClientRect().toJSON());
  ok(await drawShape(42, { x: r0.right - 60, y: r0.bottom - 40, radiusX: 60, radiusY: 60, id: 2 }), 'Formen malen: flacher Finger (84 px), Handballen (120 px) liegt auf');
  await nextShape();
  ok(await drawShape(21, { x: r0.right - 60, y: r0.bottom - 40, radiusX: 42, radiusY: 42, id: 2 }), 'Formen malen: Handkante (84 px) liegt zuerst und zittert, Fingerkuppe (42 px) malt');
  await nextShape();
  ok(await drawShape(42, { x: r0.right - 60, y: r0.bottom - 40, radiusX: 31, radiusY: 31, id: 2 }), 'Formen malen: Handkante kleiner als der Finger (62 gegen 84 px) – der bewegte Finger malt');
  await nextShape();
  {
    const strokes0 = await p.$$eval('.userink path', l => l.length);
    const hand = { x: r0.right - 60, y: r0.bottom - 40, radiusX: 60, radiusY: 60, id: 2 };
    await touch('touchStart', [hand]); for (let k = 0; k < 8; k++) await touch('touchMove', [{ ...hand, x: hand.x - k * 6 }]); await touch('touchEnd', []); await sleep(400);
    ok((await p.$$eval('.userink path', l => l.length)) === strokes0, 'Formen malen: der Handballen allein malt nichts');
  }

  // ---------- Antippen (Edelsteine zählen: jedes angetippte Ding wird gezählt) ----------
  // Der Browser klickt nur, wenn der Finger stillhält und sonst nichts auf dem Glas liegt; engine/tap.js entscheidet selbst.
  {
    const counted = () => p.$$eval('.field .item.counted', l => l.length);
    const items = () => centerAll('.field .item:not(.counted)');
    const fresh = async () => {
      await startRound('zahl-zaehlen', 'zahl', 0, 2); await idle();
      await p.evaluate(() => { window.__clicks = 0; if (!window.__cc) { window.__cc = 1; addEventListener('click', () => { window.__clicks++; }); } });
    };
    const clicks = () => p.evaluate(() => window.__clicks);
    await fresh();
    if (await p.$('.field .item')) {
      let [a] = await items();
      await tap(a, 21);
      ok((await counted()) === 1 && (await clicks()) === 1, `Antippen: Fingerkuppe tippt – zählt genau einmal (${await clicks()} Klick)`);

      await idle(); [a] = await items();
      await touch('touchStart', [F(a.x, a.y, 21)]);
      for (let k = 1; k <= 5; k++) { await touch('touchMove', [F(a.x + k * 4, a.y + k * 3, 21)]); await sleep(30); }
      await touch('touchEnd', []); await sleep(250);
      ok((await counted()) === 2, 'Antippen: der Finger rutscht beim Tippen 25 px – zählt');

      await idle(); [a] = await items();
      const thumb = F(1014, 420, 21, 7);   // rechter Rand, wo die Hand das iPad hält
      await touch('touchStart', [thumb]); await sleep(300);
      await touch('touchStart', [thumb, F(a.x, a.y, 21)]); await sleep(90);
      await touch('touchEnd', [F(a.x, a.y, 21)]); await sleep(250);
      ok((await counted()) === 3, 'Antippen: der Daumen hält das iPad am Rand fest, ein Finger tippt – zählt');
      await sleep(2000); await touch('touchEnd', []); await sleep(250);
      ok((await counted()) === 3, 'Antippen: der Daumen am Rand zählt selbst nicht');

      await idle(); let list = await items();
      const hand = F(list[list.length - 1].x, list[list.length - 1].y, 42, 8);
      await touch('touchStart', [hand]); await sleep(300);
      await touch('touchStart', [hand, F(list[0].x, list[0].y, 31)]); await sleep(90);
      await touch('touchEnd', [F(list[0].x, list[0].y, 31)]); await sleep(1400);
      await touch('touchEnd', []); await sleep(250);
      ok((await counted()) === 4, 'Antippen: die Handkante liegt auf einem Ding, der Finger tippt ein anderes – genau eins zählt');

      await idle(); [a] = await items();
      await touch('touchStart', [F(a.x, a.y, 31)]); await sleep(1600); await touch('touchEnd', []); await sleep(250);
      ok((await counted()) === 5, 'Antippen: ein Kind drückt allein lange (1,6 s) – zählt');
    } else console.log('- Antippen: keine Dinge zum Zählen, übersprungen');

    await fresh();
    if ((await items()).length >= 3) {
      const [a, b2, c] = await items();
      await touch('touchStart', [F(a.x, a.y, 31, 1)]); await sleep(30);
      await touch('touchStart', [F(a.x, a.y, 31, 1), F(b2.x, b2.y, 31, 2)]); await sleep(30);
      await touch('touchStart', [F(a.x, a.y, 31, 1), F(b2.x, b2.y, 31, 2), F(c.x, c.y, 31, 3)]); await sleep(120);
      await touch('touchEnd', []); await sleep(300);
      ok((await counted()) === 0, 'Antippen: die ganze Hand patscht auf drei Dinge – nichts zählt');

      await idle(); const [d] = await items();
      await touch('touchStart', [F(d.x - 8, d.y, 21, 1), F(d.x + 8, d.y, 21, 2)]); await sleep(90);
      await touch('touchEnd', []); await sleep(300);
      ok((await counted()) === 1, 'Antippen: zwei Finger zugleich auf demselben Ding – zählt einmal');

      await idle(); const [e1, , e3] = await items();
      await touch('touchStart', [F(e1.x, e1.y, 21)]);
      for (let k = 1; k <= 8; k++) await touch('touchMove', [F(e1.x + (e3.x - e1.x) * k / 8, e1.y + (e3.y - e1.y) * k / 8, 21)]);
      await touch('touchEnd', []); await sleep(300);
      ok((await counted()) === 1, 'Antippen: der Finger wischt von einem Ding zum anderen – nichts zählt');

      await idle(); const quick = await items();
      for (const q of quick.slice(0, 3)) { await touch('touchStart', [F(q.x, q.y, 21)]); await sleep(20); await touch('touchEnd', []); await sleep(40); }
      await sleep(300);
      ok((await counted()) === 4, 'Antippen: drei schnelle Tipper nacheinander (60 ms Abstand) – alle zählen');
    } else console.log('- Antippen (Hand): zu wenig Dinge, übersprungen');
  }

  // ---------- Finger liegt schon während der Ansage ----------
  await p.evaluate(() => { window.__speakMs = 1500; });
  await startRound('zahl-einpacken', 'zahl', 1); await listening();
  {
    const a = await center('.pile .item:not(.placed)');
    const z = await center('.crate');
    await touch('touchStart', [F(a.x, a.y, 31)]);
    await idle(); await sleep(100);
    for (let k = 1; k <= 12; k++) await touch('touchMove', [F(a.x + (z.x - a.x) * k / 12, a.y + (z.y - a.y) * k / 12, 31)]);
    await touch('touchEnd', []); await sleep(400);
    ok((await filled()) === 1, 'In die Kiste: Finger liegt schon während der Ansage auf einem Ding und zieht danach – gilt');
  }
  await startRound('schreib-formen', 'schreib', 2, 1); await listening();
  {
    const [pts] = await templ();
    await touch('touchStart', [F(pts[0].x, pts[0].y, 31)]);
    await idle(); await sleep(100);
    for (const q of pts.slice(1)) await touch('touchMove', [F(q.x, q.y, 31)]);
    await sleep(50);
    const inked = await p.$$eval('.userink path', l => l.length);
    await touch('touchEnd', []); await sleep(400);
    ok(inked >= 1, 'Formen malen: Finger liegt schon während der Ansage auf und malt danach – die Linie erscheint');
  }
  {
    // Kurz während der Ansage angetippt und losgelassen: zählt nicht (nur Wackeln)
    await startRound('zahl-einpacken', 'zahl', 1); await listening();
    await tap(await center('.pile .item:not(.placed)'), 31);
    await idle(); await sleep(300);
    ok((await filled()) === 0, 'In die Kiste: während der Ansage angetippt und losgelassen – zählt nicht');
  }
  await p.evaluate(() => { window.__speakMs = 300; });

  // ---------- Knapp daneben (der Browser hilft dabei bis etwa 15 px; tap.js muss das auch) ----------
  // Zwei Karten mit 12 px Lücke, auf einer leeren Seite (die App-Listener aus tap.js bleiben aktiv).
  await p.evaluate(() => {
    document.body.innerHTML = '<div id="c" style="position:fixed;inset:0;background:#fff"><div class="card" id="ka" style="position:absolute;left:300px;top:300px;width:160px;height:160px"></div>'
      + '<div class="card" id="kb" style="position:absolute;left:472px;top:300px;width:160px;height:160px"></div></div>';
    window.hitA = 0; window.hitB = 0;
    document.getElementById('c').addEventListener('click', e => { if (e.target.closest('#ka')) window.hitA++; if (e.target.closest('#kb')) window.hitB++; });
  });
  const hits = () => p.evaluate(() => [window.hitA, window.hitB]);
  await tap({ x: 288, y: 380 }, 21);
  ok(String(await hits()) === '1,0', 'Knapp daneben: 12 px links neben der Karte – zählt für die Karte');
  await tap({ x: 380, y: 284 }, 31);
  ok(String(await hits()) === '2,0', 'Knapp daneben: 16 px über der Karte (fester Finger) – zählt');
  await tap({ x: 255, y: 380 }, 21);
  ok(String(await hits()) === '2,0', 'Weit daneben: 45 px neben der Karte – zählt nicht');
  await tap({ x: 466, y: 380 }, 31);
  ok(String(await hits()) === '2,0', 'Genau in die Lücke zwischen zwei Karten – es wird nicht geraten');

  // ---------- Antwortkarte mit Fächern, während sie aufspringt (Auf einen Blick, Zählen) ----------
  // Das Fach unter dem Finger rückt beim Aufspringen weg – gemeint ist die Karte, nicht das Fach.
  for (const [dx, dy] of [[20, 12], [-20, -12], [22, 14]]) {
    await p.evaluate(() => {
      document.body.innerHTML = '<style>@keyframes grow { from { scale: .4 } to { scale: 1 } } .slot { display: block; width: 44px; height: 44px; background: #ccc; }</style>'
        + '<div id="c" style="position:fixed;inset:0;background:#fff"><button class="choice card" id="kc" style="position:absolute;left:400px;top:300px;width:200px;height:150px;'
        + 'display:grid;grid-template-columns:repeat(3,44px);gap:14px;place-content:center;animation:grow .4s linear both">'
        + '<span class="slot"></span>'.repeat(6) + '</button></div>';
      window.hitC = 0;
      document.getElementById('c').addEventListener('click', e => { if (e.target.closest('#kc')) window.hitC++; });
    });
    await sleep(40);
    await tap({ x: 500 + dx, y: 375 + dy }, 21);
    ok((await p.evaluate(() => window.hitC)) === 1, `Karte mit Fächern antippen, während sie aufspringt (${dx}/${dy}) – zählt`);
  }

  console.log(errs.length ? 'Seitenfehler: ' + errs.join(' | ') : 'keine Seitenfehler');
  console.log(fails ? `${fails} fehlgeschlagen` : 'alle bestanden');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
