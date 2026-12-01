// Prüft die Bewertung beim freien Malen im Schreibturm (ohne Browser):
//  - Sorgfältig gemalt (mit leichtem Zittern) muss gelten.
//  - Halb gemalt, gekritzelt oder eine ANDERE Vorlage gemalt darf nicht gelten.
// Aufruf:  node tools/drawcheck.mjs      (läuft auch mit tools/check.mjs)
import { samplePath, scoreDrawing, ruleFor, letterRule, passes } from '../js/games/drawing.js';
import { LETTERS } from '../js/content/letters.js';
import { FORMEN_ITEMS, FORMEN, SPUREN } from '../js/content/paths.js';

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Ein Strich so, wie ein Kind ihn malt: entlang der Vorlage, mit Zittern bis `wobble`
const drawLike = (d, wobble) => samplePath(d, 6).map(p => ({ x: p.x + (rand() * 2 - 1) * wobble, y: p.y + (rand() * 2 - 1) * wobble }));
const draw = (strokes, wobble) => strokes.map(d => drawLike(d, wobble));
// Woanders und kleiner gemalt (für freies Malen)
// Etwas daneben und etwas kleiner gemalt (für freies Malen im leeren Feld)
const moved = s => s.map(st => st.map(p => ({ x: 50 + p.x * 0.8, y: 30 + p.y * 0.8 })));
const half = strokes => strokes.map(d => { const pts = samplePath(d, 6); return pts.slice(0, Math.ceil(pts.length * 0.6)); });
const scribble = () => {
  const pts = [];
  for (let i = 0; i < 60; i++) pts.push({ x: 60 + (i % 2 ? 280 : 0) + rand() * 30, y: 30 + i * 3.4 });
  return [pts];
};

// Was ein Kind auf einer Stufe zu sehen bekommt – nur innerhalb davon kann es etwas verwechseln.
// Buchstaben gibt es erst ab Stufe 3; frei (neben der Vorlage) gemalt werden nur Formen auf Stufe 4.
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { LETTER_STEPS } = await import('../js/games/spuren.js');
const groups = step => [
  { name: 'Buchstaben', rule: letterRule(step), free: false, items: LETTER_STEPS[step].map(L => ['Buchstabe ' + L, LETTERS[L]]) },
  { name: 'Formen', rule: ruleFor(step, step === 3), free: step === 3, items: FORMEN[step].map(id => ['Form ' + id, FORMEN_ITEMS[id].strokes]) },
  { name: 'Wege', rule: ruleFor(step, false), free: false, items: [...SPUREN.wege[step], ...SPUREN.wellen[step]].map((p, i) => ['Weg ' + i, p.strokes]) },
].filter(g => g.items.length);

let problems = 0;
const report = [];
for (let step = 1; step <= 3; step++) {
  let goodTries = 0, goodPass = 0, wobblyPass = 0, childPass = 0, pairs = 0, extraTries = 0, extraPass = 0;
  const confusions = [];
  const leaks = [];
  for (const g of groups(step)) {
    const ok = (strokes, user) => passes(scoreDrawing(strokes, g.free ? moved(user) : user, g.rule), g.rule);
    for (const [name, strokes] of g.items) {
      for (let k = 0; k < 6; k++) {
        goodTries++;
        if (ok(strokes, draw(strokes, 7))) goodPass++;
        if (ok(strokes, draw(strokes, 12))) wobblyPass++;
        // Wie ein dreijähriges Kind: bis zu 6 mm neben der Linie und etwas verrutscht
        if (ok(strokes, draw(strokes, 18).map(st => st.map(p => ({ x: p.x + 6, y: p.y - 5 }))))) childPass++;
      }
      if (ok(strokes, half(strokes))) leaks.push(name + ' halb');
      // Freies Malen: eine Tür oder ein Fenster dazugemalt ist kein Fehler
      if (g.free) { extraTries++; const door = [{ x: 190, y: 200 }, { x: 190, y: 170 }, { x: 210, y: 170 }, { x: 210, y: 200 }]; if (ok(strokes, [...draw(strokes, 6), door])) extraPass++; }
      if (ok(strokes, scribble())) leaks.push(name + ' gekritzelt');
    }
    // Ein anderes Bild derselben Art und Stufe malen (genau, ohne Zittern): darf nicht als richtig gelten
    if (g.name === 'Wege') continue;
    for (const [a, sa] of g.items) for (const [b, sb] of g.items) {
      if (a === b) continue;
      pairs++;
      if (ok(sa, draw(sb, 0))) confusions.push(`${b.split(' ')[1]} gilt als ${a.split(' ')[1]}`);
    }
  }
  const goodRate = goodPass / goodTries, wobblyRate = wobblyPass / goodTries, childRate = childPass / goodTries;
  report.push(`Stufe ${step + 1}: sorgfältig ${(goodRate * 100).toFixed(0)} % richtig, ` +
    `zittrig ${(wobblyRate * 100).toFixed(0)} %, wie mit drei Jahren ${(childRate * 100).toFixed(0)} %, halb/gekritzelt durchgerutscht ${leaks.length}, verwechselt ${confusions.length} von ${pairs} Paaren`);
  if (goodRate < 0.98) { problems++; report.push('  ✗ sorgfältiges Malen wird zu oft abgelehnt'); }
  if (wobblyRate < 0.85) { problems++; report.push('  ✗ zittriges Malen wird zu oft abgelehnt'); }
  if (step === 1 && childRate < 0.8) { problems++; report.push('  ✗ Stufe 2 ist für Dreijährige zu streng'); }
  if (extraTries) { report.push(`  frei mit dazugemalter Tür: ${(extraPass / extraTries * 100).toFixed(0)} % richtig`); if (extraPass / extraTries < 0.9) { problems++; report.push('  ✗ dazugemalte Einzelheiten werden abgelehnt'); } }
  if (leaks.length) { problems++; report.push('  ✗ ' + leaks.slice(0, 8).join(', ')); }
  if (confusions.length > pairs * 0.03) { problems++; report.push('  ✗ zu viele Verwechslungen: ' + confusions.slice(0, 10).join(', ')); }
  else if (confusions.length) report.push('  (sehr ähnlich, gilt als richtig: ' + confusions.join(', ') + ')');
}
console.log(report.join('\n'));
console.log(problems ? `${problems} Problem(e) beim freien Malen.` : 'Freies Malen wird zuverlässig bewertet.');
process.exit(problems ? 1 : 0);
