// Durchspiel-Test im Browser: jede Station auf jeder Stufe einmal lösen, Fehler sammeln, Stufe danach melden.
// Braucht Playwright (npm i -D playwright) und den laufenden Testserver:  python3 tools/serve.py 8140
// Aufruf:  node tools/playthrough.cjs [Ordner für Bilder] [Teil der Stations-id] [Stufen, z. B. 0,3]   (anderer Server: BASE=http://localhost:8142/)
// Die App gibt ihre Aufgaben nur im Testmodus heraus (window.__test, siehe js/screens/round.js).
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || 'smoke';
const FILTER = process.argv[3] || '';
const STEPS = (process.argv[4] || '0,1,2,3').split(',').map(Number);
const SHOTS = !process.env.NOSHOT;
// TOUCH=1: Antippen als Berührung wie auf dem iPad (geht durch js/engine/tap.js), sonst als Mausklick.
const TOUCH = !!process.env.TOUCH;
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const NUM = ['null', 'eins', 'zwei'];

async function idle(page, ms = 12000) {
  await page.waitForFunction(() => { const a = document.querySelector('.task-area'); return a && !a.classList.contains('listening') && !a.querySelector('.task.asking'); }, null, { timeout: ms }).catch(() => {});
}
const T = page => page.evaluate(() => window.__t);
const press = (page, sel) => (TOUCH ? page.tap(sel, { force: true, timeout: 5000 }) : page.click(sel, { force: true, timeout: 5000 }));
const tap = async (page, sel) => { await idle(page); await press(page, sel); };

async function drawStrokes(page, road) {
  // Punkte der Vorlage in Bildschirm-Koordinaten
  const strokes = await page.evaluate(() => {
    const svg = document.querySelector('.trace-svg');
    const m = svg.getScreenCTM();
    return [...svg.querySelectorAll('.guide path')].map(p => {
      const L = p.getTotalLength(), pts = [];
      for (let l = 0; l <= L; l += 4) { const q = p.getPointAtLength(l); pts.push({ x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f }); }
      const q = p.getPointAtLength(L); pts.push({ x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f });
      return pts;
    });
  });
  for (const pts of strokes) {
    await idle(page);
    await page.mouse.move(pts[0].x, pts[0].y);
    await page.mouse.down();
    for (const p of pts) await page.mouse.move(p.x, p.y, { steps: 1 });
    await page.mouse.up();
    await sleep(road ? 400 : 250);
  }
}

async function solve(page) {
  const t = await T(page);
  await idle(page);
  switch (t.kind) {
    case 'wege': case 'wellen': case 'formen': case 'buchstaben': case 'name':
      if (t.kind === 'formen' && t.target) { await tap(page, `.shape-card[data-s="${t.target}"]`); break; }
      await drawStrokes(page, t.guide === 'road'); break;
    case 'zaehlen': {
      for (let k = 0; k < t.n; k++) await tap(page, `.field .item[data-i="${k}"]`);
      await page.waitForSelector('.choices:not([hidden])');
      await tap(page, `.choice[data-v="${t.n}"]`); break;
    }
    case 'einpacken': {
      for (let k = 0; k < t.n; k++) { await tap(page, `.pile .item[data-i="${k}"]`); await sleep(120); }
      await tap(page, '.box .check'); break;
    }
    case 'blick': case 'ziffer': case 'treppe': await page.waitForSelector('.choices:not([hidden])', { timeout: 15000 }); await tap(page, `.choice[data-v="${t.n}"]`); break;
    case 'dazu': await page.waitForSelector('.choices:not([hidden])', { timeout: 15000 }); await tap(page, `.choice[data-v="${t.result}"]`); break;
    case 'mehr': {
      const want = t.equal ? 'eq' : (t.q === 'mehr') === (t.a > t.b) ? 'a' : 'b';
      await tap(page, `.side[data-k="${want}"]`); break;
    }
    case 'formen': break;
    case 'groesse': {
      const ranked = t.sizes.map((s, k) => ({ s, k })).sort((a, b) => a.s - b.s);
      if (t.ask === 'ordnen') { for (const r of ranked) { await tap(page, `.size-item[data-k="${r.k}"]`); await sleep(150); } }
      else await tap(page, `.size-item[data-k="${(t.ask === 'gross' || t.ask === 'groesste') ? ranked[ranked.length - 1].k : ranked[0].k}"]`);
      break;
    }
    case 'farben': {
      if (t.mode === 'wort') { await tap(page, `.gem[data-c="${t.want}"]`); break; }
      for (let k = 0; k < t.gems.length; k++) {
        const g = t.gems[k];
        await tap(page, `.gem[data-k="${k}"]`); await tap(page, `.color-chest[data-c="${g.c}"][data-r="${g.round ? 1 : 0}"]`); await sleep(100);
      }
      break;
    }
    case 'paare': await tap(page, `.shield-card[data-k="${t.choices.findIndex(c => c.right)}"]`); break;
    case 'schatten': for (const id of t.ids) { await tap(page, `.pic-item[data-id="${id}"]`); await tap(page, `.shadow-slot[data-id="${id}"]`); await sleep(120); } break;
    case 'memory': {
      await page.waitForFunction(() => !document.querySelector('.mem-card.up:not(.matched)'), null, { timeout: 12000 });
      for (const id of t.ids) { const ks = await page.$$eval(`.mem-card[data-id="${id}"]`, a => a.map(c => c.dataset.k)); for (const k of ks) { await tap(page, `.mem-card[data-k="${k}"]`); await sleep(120); } await sleep(150); }
      break;
    }
    case 'passt': await tap(page, `.pic-card[data-k="${t.pics.findIndex(p => p.id === t.odd)}"]`); break;
    case 'muster': await idle(page, 20000); await tap(page, `.flag-choice[data-c="${t.answer}"]`); break;
    case 'ablauf': if (t.firstOnly) await tap(page, '.seq-card[data-f="0"]'); else for (const f of [0, 1, 2]) { await tap(page, `.seq-card[data-f="${f}"]`); await sleep(200); } break;
    case 'raum': await tap(page, '.raum-thing'); await tap(page, `.raum-zone[data-z="${t.where}"]`); break;
    case 'silben': {
      // Erst trommelt Fips (mit dem Kind zusammen), dann ist das Kind allein dran
      await page.waitForSelector('.syl-wrap[data-phase="alone"]', { timeout: 30000 });
      for (let k = 0; k < t.n; k++) { await press(page, '.drum'); await sleep(250); }
      break;
    }
    case 'reime': case 'anlaut': await idle(page, 20000); await tap(page, `.choice[data-id="${t.right}"]`); break;
    case 'echo': await idle(page, 20000); await page.waitForSelector('.bells:not(.wait)', { timeout: 20000 }); for (const k of t.seq) { await press(page, `.bell[data-k="${k}"]`); await sleep(200); } break;
    case 'konzert': {
      // Frei spielen: im Takt tippen, bis das nächste Fähnchen kommt
      const sig = await page.evaluate(() => window.__tn);
      const instr = ['.instr.stump', '.instr.f0', '.instr.f2', '.instr.frog', '.instr.f1', '.instr.bird'];
      for (let k = 0; k < 60; k++) {
        if (await page.evaluate(s => document.querySelector('.chest-stage') || window.__tn !== s, sig)) break;
        await press(page, instr[k % instr.length]);
        await sleep(400);
      }
      break;
    }
    case 'tempo': case 'hoch': await idle(page, 40000); await tap(page, `.choice[data-a="${t.answer}"]`); break;
    case 'rhythmus': {
      await idle(page, 20000);
      await page.waitForSelector('.rhy-wrap:not(.wait)', { timeout: 20000 });
      await press(page, '.drum');
      for (const g of t.gaps) { await sleep(g * t.beat * 1000 - 40); await press(page, '.drum'); }
      break;
    }
    default: throw new Error('unbekannte Art ' + t.kind);
  }
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: TOUCH });
  await ctx.addInitScript(() => {
    window.__test = true;
    // Sprachausgabe im Test: fertig nach kurzer Zeit (Headless spricht nicht)
    const fake = { speak(u) { setTimeout(() => u.onend && u.onend(), Math.min(1500, 200 + u.text.length * 15)); }, cancel() {}, getVoices: () => [] };
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(process.env.BASE || 'http://localhost:8140/');
  await page.waitForSelector('.start');
  // Spielstand über das Speicher-Modul der App setzen (beim Neuladen würde die App ihn sonst überschreiben)
  await page.evaluate(async () => {
    const s = await import('./js/engine/storage.js');
    const st = s.getState();
    Object.assign(st, { figure: 'ritterin', introSeen: true, played: {}, step: {}, recent: {}, practice: {}, seen: {}, owned: {}, gems: 0, feasts: 0 });
    st.settings = { ...s.settings(), stufe: 'auto', alter: 4, name: 'Lena', limitMin: 0 };
    s.save();
  });
  await page.click('.start', { force: true });
  await page.waitForSelector('.screen-map');
  const places = await page.evaluate(async () => {
    const { PLACES } = await import('./js/content/places.js');
    return Object.entries(PLACES).map(([pid, p]) => ({ pid, stations: p.stations.map((s, idx) => ({ id: s.id, idx, minStep: s.minStep || 0 })) }));
  });
  const report = [];
  for (const { pid, stations } of places) for (const st of stations) {
    if (FILTER && !st.id.includes(FILTER)) continue;
    for (const step of STEPS) {
      if (step < st.minStep) continue;
      const label = `${st.id}-s${step + 1}`;
      const before = errors.length;
      await page.evaluate(async ([id, step]) => { const s = await import('./js/engine/storage.js'); const st = s.getState(); st.step[id] = step; st.recent[id] = []; st.played[id] = 1; s.save(); }, [st.id, step]);
      await page.evaluate(([place, idx]) => window.__go('round', { place, idx }), [pid, st.idx]);
      let ok = true, solved = 0;
      const t0 = Date.now();
      try {
        for (let k = 0; k < 8; k++) {
          if (await page.$('.chest-stage')) break;
          await page.waitForFunction(() => window.__t, null, { timeout: 5000 });
          const sig = await page.evaluate(() => window.__tn);
          if (SHOTS && k === 0) { await idle(page, 15000); await sleep(400); await page.screenshot({ path: `${OUT}/${label}.png` }); }
          await solve(page);
          // warten, bis die nächste Aufgabe da ist oder die Truhe
          await page.waitForFunction(s => document.querySelector('.chest-stage') || window.__tn !== s, sig, { timeout: 15000 });
          solved++;
        }
        // Die Truhe kommt nicht nach jeder Runde: entweder Geschenk wählen oder gleich die Knöpfe am Ende
        await page.waitForSelector('.gift-card, .goal-pony', { timeout: 8000 });
        if (await page.$('.gift-card')) { await sleep(300); await press(page, '.gift-card'); }
        await page.waitForSelector('.result-actions:not([hidden])', { timeout: 12000 });
      } catch (e) { ok = false; errors.push(`${label}: ${e.message.split('\n')[0]} (nach ${solved} Aufgaben)`); if (SHOTS) await page.screenshot({ path: `${OUT}/${label}-FAIL.png` }); }
      const stepAfter = await page.evaluate(id => JSON.parse(localStorage.getItem('burg-funkelstein.v1')).step[id], st.id);
      report.push(`${ok ? '✓' : '✗'} ${label.padEnd(26)} ${solved} Aufgaben, ${((Date.now() - t0) / 1000).toFixed(0)} s, Stufe danach ${stepAfter + 1}${errors.length > before ? '  FEHLER: ' + errors.slice(before).join(' | ') : ''}`);
      console.log(report[report.length - 1]);
    }
  }
  fs.writeFileSync(`${OUT}/report.txt`, report.join('\n') + '\n\n' + errors.join('\n'));
  await browser.close();
})();
