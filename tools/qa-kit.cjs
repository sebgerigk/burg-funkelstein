// Bildschirmfotos für ein QA-Panel: alle Bildschirme, jede Station auf Stufe 1, 2 und 4.
// Aufruf: python3 tools/serve.py 8140 & und dann  node tools/qa-kit.cjs <Zielordner>   (braucht Playwright)
const { chromium } = require('playwright');
const OUT = process.argv[2];
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const newPage = async (step) => {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => {
      if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear();
      const ids = ['schreib-wege', 'schreib-wellen', 'schreib-formen', 'schreib-buchstaben', 'schreib-name', 'zahl-zaehlen', 'zahl-einpacken', 'zahl-blick', 'zahl-ziffer', 'zahl-mehr', 'zahl-dazu', 'wald-farben', 'wald-paare', 'wald-schatten', 'wald-memory', 'wald-passt', 'wald-muster', 'wald-ablauf'];
      const st = { figure: 'prinzessin', introSeen: true, settings: { name: 'LENA' }, rev: 99999, owned: { pony: true, 'fahne-rot': true, rose: true, krone: true, hund: true }, played: { 'zahl-zaehlen': 1 } };
      if (s !== null) st.step = Object.fromEntries(ids.map(i => [i, s]));
      localStorage.setItem('burg-funkelstein.v1', JSON.stringify(st));
    }, step);
    await page.goto('http://localhost:8140/');
    await sleep(500);
    return page;
  };
  const go = (page, n, p) => page.evaluate(([n, p]) => import('./js/engine/router.js').then(m => m.go(n, p)), [n, p]);
  // Überblick (erster Start)
  {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    await page.addInitScript(() => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', 1); localStorage.clear(); } });
    await page.goto('http://localhost:8140/'); await sleep(800);
    await page.screenshot({ path: `${OUT}/00-start.png` });
    await page.click('.start', { force: true }); await sleep(1500);
    await page.screenshot({ path: `${OUT}/01-figur-waehlen.png` });
    await page.close();
  }
  {
    const page = await newPage(null);
    for (const [f, n, p, w] of [['02-karte', 'map', {}, 1500], ['03-ort-schreibturm', 'place', { place: 'schreib' }, 1200], ['04-ort-schatzkammer', 'place', { place: 'zahl' }, 1200], ['05-ort-zauberwald', 'place', { place: 'wald' }, 1200], ['06-burg', 'castle', {}, 1500], ['07-elternbereich', 'eltern', {}, 600], ['08-abschied-tageslimit', 'pause', {}, 2500]]) {
      await go(page, n, p); await sleep(w); await page.screenshot({ path: `${OUT}/${f}.png` });
    }
    // Schatztruhe nach einer Runde: Runde schnell beenden über die Spiel-API ist nicht vorgesehen -> Truhe direkt nach einer echten Runde Zählen
    await page.close();
  }
  const stations = [['schreib', 5], ['zahl', 6], ['wald', 7]];
  for (const step of [0, 1, 3]) {
    const page = await newPage(step);
    for (const [place, n] of stations) for (let i = 0; i < n; i++) {
      await go(page, 'round', { place, idx: i });
      await sleep(place === 'zahl' && i === 5 ? 6500 : 3200);
      const title = await page.evaluate(([p, i]) => import('./js/content/places.js').then(m => m.PLACES[p].stations[i].title), [place, i]);
      await page.screenshot({ path: `${OUT}/stufe${step + 1}-${place}-${i + 1}-${title.replace(/[^A-Za-zÄÖÜäöüß]+/g, '_')}.png` });
    }
    await page.close();
  }
  console.log(errors.join('\n') || 'no errors');
  await browser.close();
})();
