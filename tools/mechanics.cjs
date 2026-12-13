// Prüft die Runden-Mechanik im Browser: Tippen während der Ansage, Hilfe nach Wartezeit, Zurück gedrückt halten,
// Tuch bei „Einer kommt dazu", Stufen-Anpassung. Braucht Playwright und den Testserver (python3 tools/serve.py 8140).
// Aufruf:  node tools/mechanics.cjs
const { chromium } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (c, msg) => { console.log((c ? '✓ ' : '✗ ') + msg); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1024, height: 768 } });
  // Sprechen dauert im Test 2,5 s – so lässt sich „während der Ansage" prüfen
  await ctx.addInitScript(() => { window.__test = true; Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { setTimeout(() => u.onend && u.onend(), 2500); }, cancel() {}, getVoices: () => [] }, configurable: true }); });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.BASE || 'http://localhost:8140/'); await p.waitForSelector('.start');
  await p.evaluate(async () => { const s = await import('./js/engine/storage.js'); s.resetProgress(); const st = s.getState(); st.figure = 'ritter'; st.introSeen = true; st.played = { 'wald-paare': 1, 'zahl-dazu': 1, 'zahl-blick': 1 }; st.settings = { ...s.settings(), alter: 4, limitMin: 0 }; s.save(); });
  await p.click('.start', { force: true }); await p.waitForSelector('.screen-map');
  const S = async fn => p.evaluate(fn);

  // 1. Tippen während der Ansage wird nicht gewertet
  await S(() => { window.__go('round', { place: 'wald', idx: 1 }); });
  await sleep(300);
  const listening = await S(() => document.querySelector('.task-area').classList.contains('listening'));
  ok(listening, 'während der Ansage ist die Aufgabe gesperrt');
  const vis = () => S(() => [...document.querySelectorAll('.shield-card')].map(c => getComputedStyle(c).visibility));
  ok((await vis()).every(v => v === 'hidden'), 'während der Ansage sind die Antworten noch nicht zu sehen (erst fragt Fips)');
  const wrongBox = await p.$('.shield-card'); const bb = await wrongBox.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await sleep(200);
  ok(!(await S(() => document.querySelector('.tried, .solved'))), 'Antippen während der Ansage zählt weder richtig noch falsch');
  await p.waitForFunction(() => !document.querySelector('.task-area.listening'), null, { timeout: 8000 });
  await sleep(100);
  ok((await vis()).every(v => v === 'visible'), 'nach der Ansage hüpfen die Antworten herein und sind frei');

  // 2. Hilfe nach Wartezeit: 10 s Wiederholung, 20 s Leuchten mit Hand
  await sleep(25000);   // 10 s, Wiederholung (Antworten bleiben antippbar), 10 s
  const glow = await S(() => !!document.querySelector('.glow'));
  const hand = await S(() => { const h = document.querySelector('.hand'); return h && !h.hidden && h.classList.contains('tapping'); });
  ok(glow && hand, 'nach 20 s ohne Tippen leuchtet die Antwort und die Hand zeigt hin');
  // Richtige Antwort nach Hilfe: ruhige Bestätigung statt Lob
  await S(() => { const t = window.__t; document.querySelector(`.shield-card[data-k="${t.choices.findIndex(c => c.right)}"]`).click(); });
  await sleep(300);
  const said = await S(() => document.querySelector('.fips .bubble span').textContent);
  ok(/da ist es|das ist es/i.test(said), `nach Hilfe ruhige Bestätigung („${said}")`);

  // 3. Zurück: kurzes Tippen bleibt, Gedrückthalten geht zurück
  await sleep(1500);
  await p.click('.back', { force: true }); await sleep(400);
  ok(await S(() => !!document.querySelector('.screen-round')), 'kurzes Tippen auf Zurück beendet die Runde nicht');
  const back = await (await p.$('.back')).boundingBox();
  await p.mouse.move(back.x + back.width / 2, back.y + back.height / 2); await p.mouse.down(); await sleep(1700); await p.mouse.up(); await sleep(400);
  ok(await S(() => !!document.querySelector('.screen-place')), 'Gedrückthalten (1,5 s) führt zurück zum Ort');

  // 4. Tuch bei „Einer kommt dazu" (Groß)
  await S(async () => { const s = await import('./js/engine/storage.js'); s.getState().step['zahl-dazu'] = 2; s.save(); window.__go('round', { place: 'zahl', idx: 6 }); });
  await p.waitForFunction(() => document.querySelector('.show-amount.covered'), null, { timeout: 15000 }).catch(() => {});
  ok(await S(() => !!document.querySelector('.show-amount.covered')), 'Groß: das Tuch deckt die Kiste zu');
  await p.waitForSelector('.choices:not([hidden])', { timeout: 15000 }); await sleep(2800);
  
  // falsch, falsch -> Tuch geht weg, Fips zählt (Hilfe bringt etwas bei)
  await S(() => { const t = window.__t; const v = t.options.find(o => o !== t.result); document.querySelector(`.choice[data-v="${v}"]`).click(); });
  await sleep(2600);
  await S(() => { const t = window.__t; const v = t.options.find(o => o !== t.result); document.querySelector(`.choice[data-v="${v}"]`).click(); });
  await p.waitForFunction(() => !document.querySelector('.show-amount.covered'), null, { timeout: 8000 }).catch(() => {});
  ok(await S(() => !document.querySelector('.show-amount.covered')), 'nach zwei Fehlern nimmt Fips das Tuch weg und zählt');
  await p.waitForFunction(() => document.querySelector('.glow'), null, { timeout: 20000 }).catch(() => {});
  ok(await S(() => !!document.querySelector('.glow')), '… danach leuchtet die Antwort');

  // 5. Stufen: zweimal „leicht" -> höher; abgebrochen mit Fehlern -> „schwer"
  const lv = await S(async () => {
    const L = await import('./js/engine/level.js'); const s = await import('./js/engine/storage.js');
    const st = s.getState(); st.step['zahl-blick'] = 0; st.recent['zahl-blick'] = []; st.played['zahl-blick'] = 5;
    const a = L.adapt('zahl-blick', 'e'), b2 = L.adapt('zahl-blick', 'e');
    st.recent['zahl-blick'] = []; const c = L.adapt('zahl-blick', 'h'), d = L.adapt('zahl-blick', 'h');
    s.setSetting('stufe', 'klein'); st.step['zahl-ziffer'] = undefined;
    const vis = L.stationVisible({ id: 'zahl-ziffer', minStep: 2 });
    s.setSetting('stufe', 'auto');
    return [a, b2, c, d, vis, L.stepOf('zahl-ziffer')];
  });
  ok(lv[0] === 0 && lv[1] === 1, 'zwei leichte Runden: eine Stufe höher');
  ok(lv[2] === 0 && lv[3] === -1, 'zwei schwere Runden: eine Stufe leichter');
  ok(lv[4] === false && lv[5] >= 2, '„Zahlen kennen" bei Klein versteckt, sonst ab Stufe 3');
  // Erste Runde an einer Station und gleich schwer: sofort eine Stufe leichter
  const fresh = await S(async () => { const L = await import('./js/engine/level.js'); const s = await import('./js/engine/storage.js'); const st = s.getState(); st.step['wald-memory'] = 2; st.recent['wald-memory'] = []; st.played['wald-memory'] = 0; return L.adapt('wald-memory', 'h'); });
  ok(fresh === -1, 'erste Runde schwer: gleich eine Stufe leichter');
  // Dreijährige bekommen keine Buchstaben, auch wenn eine Station schon Stufe 3 erreicht hat
  const lock = await S(async () => { const L = await import('./js/engine/level.js'); const s = await import('./js/engine/storage.js'); s.setSetting('alter', 3); s.getState().step['wald-farben'] = 3; const v = L.stationVisible({ id: 'schreib-buchstaben', minStep: 2 }); s.setSetting('alter', 4); return v; });
  ok(lock === false, 'Alter 3: Buchstaben bleiben versteckt, auch wenn eine Station Stufe 3 hat');
  // 6. Fips noch einmal fragen sperrt nicht: Die Frage war schon da, Antippen zählt sofort
  await S(() => import('./js/engine/storage.js').then(s => { s.getState().step['wald-paare'] = 0; s.save(); window.__go('round', { place: 'wald', idx: 1 }); }));
  await p.waitForFunction(() => document.querySelector('.task-area') && !document.querySelector('.task-area.listening'), null, { timeout: 8000 });
  await sleep(200);
  await p.click('.fips-btn', { force: true }); await sleep(400);
  ok(!(await S(() => document.querySelector('.task-area').classList.contains('listening'))), 'Fips antippen: er fragt noch einmal, die Aufgabe bleibt frei');
  await S(() => { const t = window.__t; document.querySelector(`.shield-card[data-k="${t.choices.findIndex(c => c.right)}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  await sleep(200);
  ok(await S(() => !!document.querySelector('.task .solved, .task.solved, .solved')), 'Antwort, während Fips die Frage wiederholt – zählt');

  // 7. „Wie viele sind es?": die Zahlen erscheinen erst nach der Frage
  await S(() => import('./js/engine/storage.js').then(s => { s.getState().step['zahl-zaehlen'] = 0; s.getState().played['zahl-zaehlen'] = 1; s.save(); window.__go('round', { place: 'zahl', idx: 0 }); }));
  await p.waitForFunction(() => document.querySelector('.field .item') && !document.querySelector('.task-area.listening'), null, { timeout: 8000 });
  await sleep(200);
  const nItems = await S(() => document.querySelectorAll('.field .item').length);
  for (let k = 0; k < nItems; k++) { await p.evaluate(k => document.querySelector(`.field .item[data-i="${k}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), k); await sleep(150); }
  await p.waitForFunction(() => !!document.querySelector('.task-area.listening'), null, { timeout: 8000 });
  ok(await S(() => document.querySelector('.count-wrap .choices').hidden), '„Wie viele sind es?": während der Frage sind die Zahlen noch nicht da');
  await p.waitForFunction(() => !document.querySelector('.task-area.listening'), null, { timeout: 8000 });
  await sleep(100);
  ok(await S(() => !document.querySelector('.count-wrap .choices').hidden), '… danach erscheinen sie');

  // ---------- Musikgarten ----------
  const startMusik = (id, idx, step) => p.evaluate(([id, idx, step]) => import('./js/engine/storage.js').then(s => { const g = s.getState(); g.step[id] = step; g.played[id] = 1; s.save(); window.__go('round', { place: 'musik', idx }); }), [id, idx, step]);
  const tn = () => S(() => window.__tn);
  const clickSel = async sel => { const e = await p.$(sel); const r = await e.boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };

  // 8. Wörter trommeln (Klein): erst zusammen, dann allein; zu wenig getrommelt -> noch mal zusammen
  await startMusik('musik-silben', 5, 0);
  await p.waitForSelector('.syl-wrap[data-phase="together"]', { timeout: 15000 });
  ok(true, 'Wörter trommeln: zuerst trommelt Fips das Wort, das Kind darf mittrommeln');
  await clickSel('.drum'); await sleep(100);
  ok((await S(() => document.querySelectorAll('.syl-arcs .arc.empty').length)) === 0, '… Mittrommeln zählt nicht als Antwort');
  await p.waitForSelector('.syl-wrap[data-phase="alone"]', { timeout: 20000 });
  const nSyl = await S(() => window.__t.n);
  ok((await S(() => document.querySelectorAll('.syl-arcs .arc.empty').length)) === nSyl, 'Allein (Klein): so viele leere Bögen wie Silben');
  let before = await tn();
  await clickSel('.drum');
  if (nSyl > 1) {
    await p.waitForSelector('.syl-wrap[data-phase="together"]', { timeout: 8000 });
    ok(await S(() => !!document.querySelector('.drum.tried')), 'zu wenig getrommelt und aufgehört: sanfter Hinweis, dann noch einmal zusammen');
    await p.waitForSelector('.syl-wrap[data-phase="alone"]', { timeout: 25000 });
    for (let k = 0; k < nSyl; k++) { await clickSel('.drum'); await sleep(200); }
  }
  await p.waitForFunction(b => window.__tn !== b, before, { timeout: 20000 }).then(() => ok(true, 'alle Bögen voll: geschafft, ohne Warten'), () => ok(false, 'alle Bögen voll: geschafft, ohne Warten'));

  // 9. Trommel-Echo (Groß): gleichmäßig statt im Muster -> noch einmal; im Muster -> weiter
  await startMusik('musik-rhythmus', 3, 2);
  await p.waitForSelector('.rhy-wrap:not(.wait)', { timeout: 20000 });
  const r = await S(() => ({ gaps: window.__t.gaps, beat: window.__t.beat }));
  before = await tn();
  await clickSel('.drum'); for (const g of r.gaps) { await sleep(450); await clickSel('.drum'); }
  await sleep(300);
  ok(await S(() => !!document.querySelector('.drum.tried')), 'Trommel-Echo: gleichmäßig getrommelt statt ta ti-ti – zählt nicht');
  await p.waitForSelector('.rhy-wrap.wait', { timeout: 8000 });
  await p.waitForSelector('.rhy-wrap:not(.wait)', { timeout: 20000 });
  await clickSel('.drum'); for (const g of r.gaps) { await sleep(g * r.beat * 1000 - 30); await clickSel('.drum'); }
  await p.waitForFunction(b => window.__tn !== b, before, { timeout: 15000 }).then(() => ok(true, '… im Muster getrommelt (eigenes Tempo): weiter'), () => ok(false, '… im Muster getrommelt (eigenes Tempo): weiter'));

  // 10. Gartenkonzert: gleichmäßig tippen -> Fips tanzt im Takt
  await startMusik('musik-konzert', 0, 0);
  await p.waitForFunction(() => !document.querySelector('.task-area.listening'), null, { timeout: 8000 });
  for (let k = 0; k < 6; k++) { await clickSel(k % 2 ? '.instr.f1' : '.instr.stump'); await sleep(450); }
  ok(await S(() => document.querySelector('.fips').classList.contains('dancing')), 'Gartenkonzert: im Takt getippt – Fips tanzt mit');
  ok(await S(() => document.querySelectorAll('.float-note').length > 0), '… und Noten fliegen auf');

  // 11. Schnecke oder Hase: Antworten erst nach der Melodie; falsch -> noch einmal hören; richtig -> weiter
  await startMusik('musik-tempo', 1, 0);
  await p.waitForFunction(() => document.querySelector('.listen-wrap.playing'), null, { timeout: 25000 });
  ok(await S(() => document.querySelector('.task-area').classList.contains('listening')), 'Schnecke oder Hase: während die Melodie spielt, ist nichts antippbar');
  await p.waitForFunction(() => !document.querySelector('.task-area.listening') && !document.querySelector('.task.asking'), null, { timeout: 30000 });
  const ans = await S(() => window.__t.answer);
  before = await tn();
  await clickSel(`.choice[data-a="${ans === 'hase' ? 'schnecke' : 'hase'}"]`);
  await sleep(200);
  ok(await S(() => !!document.querySelector('.choice.tried')), '… falsches Tier: sanfter Hinweis');
  await p.waitForFunction(() => document.querySelector('.listen-wrap.playing'), null, { timeout: 8000 }).then(() => ok(true, '… und die Melodie kommt noch einmal'), () => ok(false, '… und die Melodie kommt noch einmal'));
  await p.waitForFunction(() => !document.querySelector('.task-area.listening'), null, { timeout: 15000 });
  await clickSel(`.choice[data-a="${ans}"]`);
  await p.waitForFunction(b => window.__tn !== b, before, { timeout: 15000 }).then(() => ok(true, '… richtiges Tier: weiter'), () => ok(false, '… richtiges Tier: weiter'));

  // ---------- Burg: Geschenke wachsen, Tiere wohnen im Stall ----------
  // Eigene Seite mit kurzer Sprechzeit (sonst dauern die vier Runden zu lange)
  const ctx2 = await b.newContext({ viewport: { width: 1024, height: 768 } });
  await ctx2.addInitScript(() => { window.__test = true; Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { setTimeout(() => u.onend && u.onend(), 250); }, cancel() {}, getVoices: () => [] }, configurable: true }); });
  const q = await ctx2.newPage();
  q.on('pageerror', e => errs.push(e.message));
  await q.goto(process.env.BASE || 'http://localhost:8140/'); await q.waitForSelector('.start');
  const Q = (fn, arg) => q.evaluate(fn, arg);
  const qState = () => Q(() => JSON.parse(localStorage.getItem('burg-funkelstein.v1')));
  const setQ = patch => Q(async patch => { const s = await import('./js/engine/storage.js'); s.resetProgress(); const st = s.getState(); Object.assign(st, { figure: 'ritter', introSeen: true, played: { 'musik-tempo': 3 }, step: { 'musik-tempo': 0 } }, patch); st.settings = { ...s.settings(), alter: 4, limitMin: 0 }; s.save(); }, patch);
  const qClick = async sel => { const e = await q.$(sel); const r = await e.boundingBox(); await q.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
  // Eine Runde „Schnecke oder Hase?" spielen, bis zum Ende
  const playRound = async () => {
    await Q(() => window.__go('round', { place: 'musik', idx: 1 }));
    for (let k = 0; k < 5; k++) {
      await q.waitForFunction(() => window.__t && !document.querySelector('.task-area.listening') && !document.querySelector('.task.asking'), null, { timeout: 30000 });
      const before = await Q(() => window.__tn);
      await qClick(`.choice[data-a="${await Q(() => window.__t.answer)}"]`);
      await q.waitForFunction(b => window.__tn !== b || document.querySelector('.chest-stage'), before, { timeout: 15000 });
    }
    await q.waitForSelector('.gift-card, .grow-window, .goal-pony', { timeout: 10000 });
  };
  await setQ({ owned: {}, growing: null });
  await q.click('.start', { force: true }); await q.waitForSelector('.screen-map');
  // 12. Neues Geschenk kommt klein an, wächst zwei Runden, dann erst wieder die Truhe
  await playRound();
  ok(!!(await q.$('.gift-card')), 'Burg: nach der ersten Runde kommt die Truhe');
  await q.waitForTimeout(400);
  await qClick('.gift-card');
  await q.waitForSelector('.result-actions:not([hidden])', { timeout: 15000 });
  let st2 = await qState();
  const gid = st2.growing && st2.growing.id;
  ok(!!gid && st2.owned[gid] && st2.growing.stage === 1, `… das Geschenk (${gid}) kommt klein an (Stufe 1)`);
  await playRound();
  st2 = await qState();
  ok(!(await q.$('.gift-card')) && !!(await q.$('.grow-window')) && st2.growing && st2.growing.stage === 2, '… nächste Runde: keine Truhe, es wächst (Stufe 2)');
  await q.waitForSelector('.result-actions:not([hidden])', { timeout: 15000 });
  await playRound();
  st2 = await qState();
  ok(!!(await q.$('.grow-window')) && st2.growing === null, '… dann ist es fertig');
  await q.waitForSelector('.result-actions:not([hidden])', { timeout: 15000 });
  await qClick('.castle-go');
  await q.waitForSelector('.castle-scene');
  ok(await Q(id => !!document.querySelector(`.castle-scene .gift.new[data-id="${id}"]:not(.growing)`), gid), '… und leuchtet fertig in der Burg');
  await playRound();
  ok(!!(await q.$('.gift-card')), '… erst danach kommt wieder die Truhe');

  // 13. Höchstens drei Tiere draußen; Stall antippen: ein anderes kommt heraus
  const five = { pony: true, hund: true, katze: true, huhn: true, igel: true };
  await setQ({ owned: five, growing: null, herd: [] });
  await Q(() => window.__go('castle', {}));
  await q.waitForSelector('.castle-scene');
  const outside = () => Q(() => [...document.querySelectorAll('.gift.animal:not(.inside)')].map(g => g.dataset.id).sort().join(','));
  const out1 = await outside();
  ok(out1.split(',').length === 3 && !!(await q.$('.stall')), `Burg: fünf Tiere – drei draußen (${out1}), ein Stall`);
  await qClick('.stall');
  await q.waitForTimeout(300);
  const out2 = await outside();
  ok(out2.split(',').length === 3 && out2 !== out1, `… Stall antippen: ein anderes Tier kommt heraus (${out2})`);
  ok((await qState()).herd.slice(0, 3).sort().join(',') === out2, '… und das bleibt gespeichert');
  // Ein Tierkind, das gerade wächst, ist immer draußen
  await setQ({ owned: { ...five, schwan: true }, growing: { id: 'schwan', stage: 1 }, herd: [] });
  await Q(() => window.__go('castle', {}));
  await q.waitForSelector('.castle-scene');
  ok((await outside()).split(',').includes('schwan') && (await outside()).split(',').length === 4, '… ein wachsendes Tierkind ist zusätzlich draußen');
  // Zwei Tiere: noch kein Stall
  await setQ({ owned: { pony: true, hund: true }, growing: null, herd: [] });
  await Q(() => window.__go('castle', {}));
  await q.waitForSelector('.castle-scene');
  ok(!(await q.$('.stall')) && (await outside()).split(',').length === 2, '… zwei Tiere: noch kein Stall');

  // 14. Galerie: Die Bilder hängen in der Burg, durch das Tor
  const pic = (shape, date) => ({ shape, color: '#e8504f', strokes: ['M120 120 V224 H280 V120 H120'], date });
  const t0 = Date.now();
  await setQ({ owned: { feder: true }, growing: null, herd: [], drawings: [pic('quadrat', t0 - 3000), pic('kreis', t0 - 2000), pic('herz', t0 - 1000)], gallerySeen: t0 - 2500 });
  await Q(() => window.__go('castle', {}));
  await q.waitForSelector('.castle-scene');
  ok(await Q(() => !!document.querySelector('.gallery-door.new .door-sign') && !document.querySelector('.castle-scene .gift[data-id="feder"]')),
    'Galerie: am Burgtor hängt ein Schild und leuchtet (neue Bilder); die Feder ist nicht mehr an der Burg');
  await qClick('.gallery-door .door-sign');
  await q.waitForSelector('.screen-gallery .frame');
  ok(await Q(() => document.querySelectorAll('.gallery-frames .frame').length === 3 && document.querySelectorAll('.gallery-frames .frame.new').length === 2),
    '… durch das Tor in die Galerie: drei Bilder, zwei davon neu');
  ok(await Q(() => !!document.querySelector('.gallery-room .gift[data-id="feder"]')), '… die Feder steckt im Tintenfass');
  await qClick('.gallery-frames .frame[data-k="0"]');
  await q.waitForTimeout(300);
  ok(await Q(() => !document.querySelector('.frame-big').hidden), '… ein Bild antippen: es wird groß');
  await qClick('.frame-big');
  await q.waitForTimeout(200);
  ok(await Q(() => document.querySelector('.frame-big').hidden), '… noch einmal antippen: es hängt wieder');
  const herdBefore = (await qState()).herd.join();
  await qClick('.screen-gallery .back');
  await q.waitForSelector('.screen-castle .castle-scene');
  ok(await Q(() => !document.querySelector('.gallery-door.new') && !!document.querySelector('.gallery-door')), '… zurück in der Burg: das Schild leuchtet nicht mehr');
  ok((await qState()).herd.join() === herdBefore, '… und die Tiere haben nicht gewechselt');
  await setQ({ owned: { feder: true }, growing: null, herd: [], drawings: [] });
  await Q(() => window.__go('castle', {}));
  await q.waitForSelector('.castle-scene');
  ok(await Q(() => !document.querySelector('.gallery-door') && !!document.querySelector('.castle-scene .gift[data-id="feder"]')), '… ohne Bilder: kein Schild, die Feder bleibt an der Burg');

  console.log(errs.length ? 'Seitenfehler: ' + errs.join(' | ') : 'keine Seitenfehler');
  console.log(fails ? `${fails} Prüfung(en) fehlgeschlagen` : 'alle Prüfungen bestanden');
  await b.close();
})();
