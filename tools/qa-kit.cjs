// Bildschirmfotos für ein QA-Panel: alle Bildschirme, wichtige Momente im Ablauf, jede Station auf Stufe 1, 3 und 4.
// Aufruf: python3 tools/serve.py 8140 & und dann  node tools/qa-kit.cjs <Zielordner>   (braucht Playwright)
// Nutzt den Testmodus der App (window.__test): window.__go wechselt den Bildschirm, window.__t ist die aktuelle Aufgabe.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || 'qa-kit/screens';
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];

async function open(browser, { talk = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
  await ctx.addInitScript(ms => {
    window.__test = true;
    // Headless spricht nicht: Sätze „dauern" eine feste Zeit
    Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { setTimeout(() => u.onend && u.onend(), ms); }, cancel() {}, getVoices: () => [] }, configurable: true });
  }, talk);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:8140/');
  await page.waitForSelector('.start');
  return page;
}
/** Spielstand setzen (über das Speicher-Modul der App, sonst überschreibt sie ihn beim Neuladen). */
const setState = (page, patch, settings = {}) => page.evaluate(async ([patch, settings]) => {
  indexedDB.deleteDatabase('burg-funkelstein');
  const s = await import('./js/engine/storage.js');
  s.resetProgress();
  const st = s.getState();
  Object.assign(st, { figure: 'prinzessin', introSeen: true, played: {}, step: {}, recent: {} }, patch);
  st.settings = { ...s.settings(), alter: 4, name: 'Lena', limitMin: 0, ...settings };
  s.save();
}, [patch, settings]);
const go = (page, name, params = {}) => page.evaluate(([n, p]) => window.__go(n, p), [name, params]);
const idle = page => page.waitForFunction(() => { const a = document.querySelector('.task-area'); return a && !a.classList.contains('listening'); }, null, { timeout: 20000 }).catch(() => {});
const shot = (page, name) => page.screenshot({ path: `${OUT}/${name}.png` });

(async () => {
  const browser = await chromium.launch();
  const places = await (async () => {
    const p = await open(browser);
    const r = await p.evaluate(async () => {
      const { PLACES, PLACE_ORDER } = await import('./js/content/places.js');
      return PLACE_ORDER.map(pid => ({ pid, name: PLACES[pid].name, stations: PLACES[pid].stations.map((s, idx) => ({ id: s.id, title: s.title, idx, minStep: s.minStep || 0 })) }));
    });
    await p.context().close();
    return r;
  })();
  const allIds = places.flatMap(p => p.stations.map(s => s.id));

  /* ---------- Erster Start ---------- */
  {
    const page = await open(browser);
    await page.evaluate(async () => { indexedDB.deleteDatabase('burg-funkelstein'); const s = await import('./js/engine/storage.js'); s.resetProgress(); const st = s.getState(); st.figure = null; st.introSeen = false; st.settings = { ...s.settings(), alter: null }; s.save(); });
    await shot(page, '00-start');
    await page.click('.start', { force: true }); await sleep(600);
    await shot(page, '01-eltern-sperre');
    // Eltern-Sperre lösen (Malaufgabe), dann kommt die Frage nach dem Alter
    const q = await page.$eval('.gate-q', e => e.textContent);
    const [a, b] = q.match(/\d+/g).map(Number);
    for (const d of String(a * b)) await page.click(`.gate-pad [data-k="${d}"]`);
    await page.click('.gate-pad [data-k="ok"]'); await sleep(500);
    await shot(page, '01b-alter-fuer-eltern');
    await page.click('[data-n="4"]'); await sleep(1500);
    await shot(page, '02-figur-waehlen');
    await page.context().close();
  }

  /* ---------- Übersicht ---------- */
  {
    const page = await open(browser);
    await setState(page, { owned: { pony: true, 'fahne-rot': true, rose: true, krone: true, hund: true, umhang: true }, played: { 'schreib-wege': 2, 'zahl-zaehlen': 1 },
      drawings: [{ shape: 'kreis', color: '#ffd23f', strokes: ['M200 40 A90 90 0 1 0 201 40'] }, { shape: 'haus', color: '#e8504f', strokes: ['M120 120 V224 H280 V120 H120', 'M105 125 L200 40 L295 125'] }] });
    for (const [f, n, p, w] of [['03-karte', 'map', {}, 1500], ['04-ort-schreibturm', 'place', { place: 'schreib' }, 1000], ['05-ort-schatzkammer-klein', 'place', { place: 'zahl' }, 1000],
      ['07-ort-musikgarten', 'place', { place: 'musik' }, 1000], ['08-ort-zauberwald', 'place', { place: 'wald' }, 1000], ['09-burg-mit-galerie-tor', 'castle', {}, 1500], ['09b-galerie', 'gallery', {}, 1200],
      ['12-elternbereich', 'eltern', {}, 600]]) { await go(page, n, p); await sleep(w); await shot(page, f); }
    await page.evaluate(() => document.querySelector('.eltern-body').scrollTo(0, 760)); await sleep(300); await shot(page, '13-elternbereich-2');
    await page.evaluate(() => document.querySelector('.eltern-body').scrollTo(0, 1600)); await sleep(300); await shot(page, '14-elternbereich-3');
    await page.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.setSetting('stufe', 'gross'); });
    await go(page, 'place', { place: 'zahl' }); await sleep(1000); await shot(page, '06-ort-schatzkammer-gross');
    await go(page, 'pause'); await sleep(2500); await shot(page, '15-abschied-tageslimit');
    // Burgfest bei 8 Geschenken, dann Nacht
    await page.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.setSetting('stufe', 'auto'); ['schild', 'ball', 'sterne', 'laterne', 'schaukel'].forEach(id => s.ownGift(id)); });
    await go(page, 'castle', {}); await sleep(2600); await shot(page, '10-burgfest');
    await page.evaluate(() => document.querySelector('.g-sterne').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await sleep(1200); await shot(page, '11-burg-nacht');
    await page.context().close();
  }

  /* ---------- Momente im Ablauf ---------- */
  {
    const page = await open(browser, { talk: 2500 });
    const idxOf = id => { for (const p of places) { const s = p.stations.find(x => x.id === id); if (s) return [p.pid, s.idx]; } };
    await setState(page, { played: Object.fromEntries(allIds.filter(i => i !== 'wald-schatten').map(i => [i, 1])) });
    // Während der Ansage: Antippen lässt nur wackeln
    await go(page, 'round', { place: 'zahl', idx: idxOf('zahl-blick')[1] }); await sleep(600);
    await shot(page, '20-waehrend-der-ansage-gesperrt');
    // Erster Besuch: Hand macht vor
    const [wp, wi] = idxOf('wald-schatten');
    await go(page, 'round', { place: wp, idx: wi });
    await page.waitForFunction(() => { const h = document.querySelector('.hand'); return h && !h.hidden; }, null, { timeout: 20000 }).catch(() => {}); await sleep(900);
    await shot(page, '21-erster-besuch-hand-zeigt-vor');
    // Zurück: gedrückt halten (Ring halb voll)
    const bb = await (await page.$('.back')).boundingBox();
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await sleep(800);
    await shot(page, '22-zurueck-gedrueckt-halten'); await page.mouse.up(); await sleep(300);
    // Hilfe nach zwei Fehlern: Fips zählt mit, dann leuchtet die Antwort und die Hand zeigt hin
    await page.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.getState().step['zahl-zaehlen'] = 1; s.save(); });
    await go(page, 'round', { place: 'zahl', idx: idxOf('zahl-zaehlen')[1] }); await idle(page);
    const n = await page.evaluate(() => window.__t.n);
    for (let k = 0; k < n; k++) { await page.click(`.field .item[data-i="${k}"]`, { force: true }); await sleep(150); }
    await page.waitForSelector('.choices:not([hidden])'); await idle(page);
    await shot(page, '23-zaehlen-wie-viele');
    const wrong = await page.evaluate(() => window.__t.options.find(v => v !== window.__t.n));
    await page.click(`.choice[data-v="${wrong}"]`, { force: true }); await sleep(2800);
    await page.click(`.choice[data-v="${wrong}"]`, { force: true }); await sleep(1800);
    await shot(page, '24-hilfe-fips-zaehlt-mit');
    await page.waitForFunction(() => document.querySelector('.glow'), null, { timeout: 30000 }).catch(() => {}); await sleep(800);
    await shot(page, '25-hilfe-antwort-leuchtet-hand');
    // Groß: „gleich viele" mit Wippe, Einführung
    await page.evaluate(async () => { const s = await import('./js/engine/storage.js'); const st = s.getState(); st.step['zahl-mehr'] = 3; st.step['zahl-dazu'] = 2; st.step['zahl-einpacken'] = 2; s.save(); });
    await go(page, 'round', { place: 'zahl', idx: idxOf('zahl-mehr')[1] }); await sleep(1200);
    await shot(page, '26-wo-sind-mehr-gross-wippe-wird-erklaert');
    // Einer kommt dazu, Groß: Tuch
    await go(page, 'round', { place: 'zahl', idx: idxOf('zahl-dazu')[1] });
    await page.waitForFunction(() => document.querySelector('.show-amount.covered'), null, { timeout: 25000 }).catch(() => {}); await sleep(900);
    await shot(page, '27-einer-kommt-dazu-tuch');
    // In die Kiste: zu viele hineingelegt
    await go(page, 'round', { place: 'zahl', idx: idxOf('zahl-einpacken')[1] }); await idle(page);
    const t = await page.evaluate(() => window.__t);
    for (let k = 0; k < Math.min(t.n + 1, t.pile); k++) { await page.click(`.pile .item[data-i="${k}"]`, { force: true }); await sleep(150); }
    await sleep(500); await shot(page, '28-kiste-einer-zu-viel');
    // Schreibturm Stufe 2: drei Fehlversuche -> gemeinsam malen
    await page.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.getState().step['schreib-formen'] = 1; s.save(); });
    await go(page, 'round', { place: 'schreib', idx: idxOf('schreib-formen')[1] }); await idle(page);
    const box = await (await page.$('.trace-svg')).boundingBox();
    for (let k = 0; k < 3; k++) {
      await page.mouse.move(box.x + 20, box.y + 20 + k * 30); await page.mouse.down();
      for (let j = 0; j < 12; j++) await page.mouse.move(box.x + 20 + j * 8, box.y + 24 + k * 30 + (j % 2) * 6);
      await page.mouse.up(); await sleep(2800);
    }
    await sleep(1500); await shot(page, '29-schreibturm-gemeinsam-malen');
    // Truhe nach einer Runde
    await go(page, 'round', { place: 'wald', idx: idxOf('wald-paare')[1] });
    for (let k = 0; k < 5; k++) {
      await idle(page);
      const c = await page.evaluate(() => window.__tn);
      await page.evaluate(() => { const t = window.__t; document.querySelector(`.shield-card[data-k="${t.choices.findIndex(c => c.right)}"]`).click(); });
      await page.waitForFunction(c => window.__tn !== c || document.querySelector('.chest-stage'), c, { timeout: 20000 });
    }
    await page.waitForSelector('.gift-card'); await sleep(600); await shot(page, '30-schatztruhe');
    await page.click('.gift-card', { force: true });
    await page.waitForSelector('.result-actions:not([hidden])', { timeout: 15000 }); await sleep(900);
    await shot(page, '31-schatztruhe-gewaehlt');
    await page.context().close();
  }

  /* ---------- Jede Station auf Stufe 1, 3 und 4 (direkt nach der Ansage) ---------- */
  {
    const page = await open(browser, { talk: 700 });
    await setState(page, { played: Object.fromEntries(allIds.map(i => [i, 1])) });
    for (const p of places) {
      for (const s of p.stations) {
        for (const step of [0, 2, 3]) {
          if (step < s.minStep) continue;
          await page.evaluate(async ([id, step]) => { const m = await import('./js/engine/storage.js'); const st = m.getState(); st.step[id] = step; st.recent[id] = []; m.save(); }, [s.id, step]);
          await go(page, 'round', { place: p.pid, idx: s.idx });
          await idle(page); await sleep(1500);
          const slug = s.title.replace(/[^A-Za-zÄÖÜäöüß]+/g, '_');
          await shot(page, `stufe${step + 1}-${p.pid}-${s.idx + 1}-${slug}`);
        }
      }
    }
    await page.context().close();
  }
  await browser.close();
  console.log(errors.length ? 'Seitenfehler:\n' + errors.join('\n') : 'keine Seitenfehler');
})();
