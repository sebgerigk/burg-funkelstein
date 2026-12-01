// Wellen und Zinnen ab Stufe 3 im echten Spiel: Muster-Bewertung (js/games/rhythm.js), Richtung, „weiter", falsches Muster.
// Braucht Playwright und den Testserver (python3 tools/serve.py 8140).  Aufruf:  node tools/wellen-test.cjs [Ordner für Bilder]
const { chromium } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2];
const results = [];
const check = (name, ok, extra = '') => { results.push(ok); console.log(`${ok ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
  await ctx.route('**/assets/audio/*.m4a', r => r.abort());
  await ctx.addInitScript(() => {
    window.__test = true; window.__spoken = [];
    Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { window.__spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 250); }, cancel() {}, getVoices: () => [] }, configurable: true });
  });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:8140/'); await page.waitForSelector('.start');
  const idle = () => page.waitForFunction(() => { const a = document.querySelector('.task-area'); return a && !a.classList.contains('listening'); }, null, { timeout: 20000 }).catch(() => {});
  const tn = () => page.evaluate(() => window.__tn || 0);
  const nextTask = async n0 => { await page.waitForFunction(n => (window.__tn || 0) > n, n0, { timeout: 15000 }); await idle(); await sleep(300); };
  const spokenSince = k => page.evaluate(k => window.__spoken.slice(k), k);
  const spokenN = () => page.evaluate(() => window.__spoken.length);
  const inkCount = () => page.evaluate(() => document.querySelectorAll('.userink path:not(.fade)').length);
  const tried = () => page.evaluate(() => !!document.querySelector('.trace-wrap.tried'));

  async function drawSvg(pts) {
    const scr = await page.evaluate(pts => { const svg = document.querySelector('.trace-svg'); const m = svg.getScreenCTM(); return pts.map(p => ({ x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f })); }, pts);
    await page.mouse.move(scr[0].x, scr[0].y); await page.mouse.down();
    for (const p of scr) await page.mouse.move(p.x, p.y);
    await page.mouse.up();
  }
  // Punkte im Browser erzeugen: Vorlage, Abwandlung (ein Berg mehr, tiefer gemalt), gerade Linie
  const points = kind => page.evaluate(async kind => {
    const { PATTERN_GEN } = await import('./js/content/paths.js');
    const { samplePath } = await import('./js/games/drawing.js');
    const t = window.__t, d = t.strokes[0];
    const base = samplePath(d, 5);
    const ys = base.map(p => p.y), amp = Math.max(...ys) - Math.min(...ys), mid = (Math.max(...ys) + Math.min(...ys)) / 2;
    if (kind === 'exact') return base;
    if (kind === 'reversed') return [...base].reverse();
    if (kind === 'half') return base.slice(0, Math.floor(base.length * 0.5));
    if (kind === 'rest') return base.slice(Math.floor(base.length * 0.5) - 1);
    if (kind === 'flat') return Array.from({ length: 60 }, (_, k) => ({ x: base[0].x + (base[base.length - 1].x - base[0].x) * k / 59, y: mid + Math.sin(k) * 2 }));
    // ein Berg mehr, etwas tiefer, leicht zittrig
    const { gen, args } = t.pattern;
    const a = [...args];
    if (gen === 'loops') { const w = a[3] || 100; a[3] = w * a[1] / (a[1] + 1); a[2] = a[2] ?? 170; a[1] += 1; } else a[4] += 1;
    let s = 5;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
    return samplePath(PATTERN_GEN[gen](...a), 5).map(p => ({ x: p.x + rnd() * 3, y: p.y + amp * 0.15 + rnd() * 3 }));
  }, kind);
  // Wie hätte die alte Bewertung (Spitze für Spitze am Schatten) die Abwandlung beurteilt?
  const oldScore = pts => page.evaluate(async pts => {
    const { scoreDrawing, ruleFor, passes } = await import('./js/games/drawing.js');
    const t = window.__t, rule = ruleFor(t.step, false);
    return passes(scoreDrawing(t.strokes, [pts], rule), rule);
  }, pts);

  for (const step of [2, 3]) {
    console.log(`--- Stufe ${step + 1}`);
    await page.evaluate(async step => {
      const s = await import('./js/engine/storage.js'); s.resetProgress();
      const st = s.getState();
      Object.assign(st, { figure: 'ritterin', introSeen: true, played: { 'schreib-wellen': 3 }, step: { 'schreib-wellen': step }, recent: {}, seen: {} });
      st.settings = { ...s.settings(), alter: 5, name: 'Lena', limitMin: 0 }; s.save();
    }, step);
    let n0 = await tn();
    await page.evaluate(() => window.__go('round', { place: 'schreib', idx: 1 }));
    await nextTask(n0);

    // 1) Ein Berg mehr, gegen den Schatten verschoben: gilt (früher nicht)
    let t = await page.evaluate(() => ({ type: window.__t.pattern.type, step: window.__t.step, guide: window.__t.guide }));
    const variant = await points('variant');
    const before = await oldScore(variant);
    n0 = await tn();
    await drawSvg(variant); await sleep(500);
    const own = await page.evaluate(() => !!document.querySelector('.trace-wrap.drawn-own'));
    check(`${t.type}: ein Berg mehr, tiefer gemalt -> geschafft, eigene Linie bleibt`, own, `(Stufe ${t.step + 1}, ${t.guide}; alte Bewertung: ${before ? 'geschafft' : 'abgelehnt'})`);
    if (OUT && own) await page.screenshot({ path: `${OUT}/wellen-s${step + 1}-variante.png` });
    await nextTask(n0);

    // 2) Von rechts nach links: Strich verschwindet, Hinweis; beim zweiten Mal ein Fehlversuch
    t = await page.evaluate(() => window.__t.pattern.type);
    let k = await spokenN();
    await drawSvg(await points('reversed')); await sleep(700);
    let said = await spokenSince(k);
    check(`${t}: von rechts nach links -> Strich weg, „Fang am Punkt an!", kein Fehler`, (await inkCount()) === 0 && said.includes('Fang am Punkt an!') && !(await tried()), JSON.stringify(said));
    await idle(); await sleep(300);
    await drawSvg(await points('reversed')); await sleep(700);
    check(`${t}: noch einmal von rechts -> jetzt ein Fehlversuch`, (await inkCount()) === 0 && (await tried()));
    await idle(); await sleep(400);
    n0 = await tn();
    await drawSvg(await points('exact')); await sleep(400);
    check(`${t}: danach richtig -> geschafft`, await page.evaluate(() => !!document.querySelector('.trace-wrap.drawn-own')));
    await nextTask(n0);

    // 3) Halb gemalt, Pause: Punkt zeigt, wo es weitergeht, kein Fehler; dann fertig malen
    t = await page.evaluate(() => window.__t.pattern.type);
    k = await spokenN();
    await drawSvg(await points('half')); await sleep(2300);
    said = await spokenSince(k);
    const dot = await page.evaluate(() => !!document.querySelector('.more-dot'));
    check(`${t}: halb gemalt + Pause -> Punkt und „Und jetzt hier weiter!", kein Fehler`, dot && said.includes('Und jetzt hier weiter!') && !(await tried()), JSON.stringify(said));
    await idle(); await sleep(300);
    n0 = await tn();
    await drawSvg(await points('rest')); await sleep(500);
    check(`${t}: zweiter Strich bis zum Ende -> geschafft`, await page.evaluate(() => !!document.querySelector('.trace-wrap.drawn-own')));
    await nextTask(n0);

    // 4) Gerader Strich über die ganze Länge: nach der Pause alles weg, Fehlversuch
    t = await page.evaluate(() => window.__t.pattern.type);
    await drawSvg(await points('flat')); await sleep(2300);
    check(`${t}: gerader Strich -> weg, Fehlversuch`, (await inkCount()) === 0 && (await tried()));
    await idle(); await sleep(400);
    n0 = await tn();
    await drawSvg(await points('exact')); await sleep(500);
    check(`${t}: danach richtig -> geschafft`, await page.evaluate(() => !!document.querySelector('.trace-wrap.drawn-own')));
    await nextTask(n0);

    // 5) Genau nachgemalt
    t = await page.evaluate(() => window.__t.pattern.type);
    await drawSvg(await points('exact')); await sleep(500);
    check(`${t}: genau nachgemalt -> geschafft`, await page.evaluate(() => !!document.querySelector('.trace-wrap.drawn-own')));
    if (OUT) await page.screenshot({ path: `${OUT}/wellen-s${step + 1}-genau.png` });
    await sleep(3000);
  }
  check('keine Seitenfehler', errors.length === 0, errors.join(' | '));
  console.log(results.every(Boolean) ? 'alle bestanden' : 'FEHLER');
  await browser.close();
  process.exit(results.every(Boolean) ? 0 : 1);
})();
