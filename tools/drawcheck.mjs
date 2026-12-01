// Prüft die Bewertung beim freien Malen im Schreibturm (ohne Browser):
//  - Sorgfältig gemalt (mit leichtem Zittern) muss gelten.
//  - Halb gemalt, gekritzelt oder eine ANDERE Vorlage gemalt darf nicht gelten.
// Aufruf:  node tools/drawcheck.mjs      (läuft auch mit tools/check.mjs)
import { samplePath, resample, scoreDrawing, ruleFor, letterRule, passes } from '../js/games/drawing.js';
import { LETTERS } from '../js/content/letters.js';
import { FORMEN_ITEMS, FORMEN, SPUREN, PATTERN_GEN } from '../js/content/paths.js';
import { rhythmModel, scoreRhythm } from '../js/games/rhythm.js';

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
  { name: 'Wege', rule: ruleFor(step, false), free: false, items: [...SPUREN.wege[step], ...(step < 2 ? SPUREN.wellen[step] : [])].map((p, i) => ['Weg ' + i, p.strokes]) },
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
/* ---------- Wellen und Zinnen ab Stufe 3: nach Rhythmus bewertet (js/games/rhythm.js) ---------- */
// Kinder-Zeichnungen eines Musters: nachgemalt mit langsamen Schwankungen (mal höher, mal etwas weiter),
// Zittern und etwas verrutscht. Abwandlungen: ein Berg mehr oder weniger, höher, flacher, gegen den Schatten verschoben.
const variantArgs = ({ gen, args }, v) => {
  const a = [...args];
  const n = { waves: 4, zigzag: 4, zinnen: 4, arches: 4, loops: 1 }[gen];
  if (v.dn) {
    if (gen === 'loops') { const span = a[1] * (a[3] || 100); a[1] += v.dn; a[3] = span / a[1]; a[2] = a[2] ?? 170; }
    else a[n] = Math.max(1, a[n] + v.dn);
  }
  if (v.s) {
    if (gen === 'waves') a[3] *= v.s;
    if (gen === 'zigzag' || gen === 'zinnen') a[3] = a[2] + (a[3] - a[2]) * v.s;
    if (gen === 'arches') a[3] *= v.s;
    if (gen === 'loops') { a[2] = a[2] ?? 170; a[3] = a[3] ?? 100; a[4] = v.s; }
  }
  return a;
};
const childLike = (d, { wob = 6, warp = 0.12, mod = 0.2, dx = 0, dy = 0 } = {}) => {
  const pts = samplePath(d, 6);
  const x0 = pts[0].x, span = pts[pts.length - 1].x - x0 || 1;
  const ys = pts.map(p => p.y), mid = (Math.min(...ys) + Math.max(...ys)) / 2;
  const f1 = rand() * 6.3, f2 = rand() * 6.3, L1 = span / (0.8 + rand()), L2 = span / (0.8 + rand());
  return pts.map(p => ({
    x: p.x + warp * 40 * Math.sin(2 * Math.PI * (p.x - x0) / L1 + f1) + (rand() * 2 - 1) * wob + dx,
    y: mid + (p.y - mid) * (1 + mod * Math.sin(2 * Math.PI * (p.x - x0) / L2 + f2)) + (rand() * 2 - 1) * wob + dy,
  }));
};
const gen = (pat, v = {}) => PATTERN_GEN[pat.gen](...variantArgs(pat, v));
// Deutlich ungleichmäßig, sonst wie die Vorlage: eine Lücke 2,6-mal so breit wie die anderen –
// oder ein Berg in der Mitte nur ein Viertel so hoch (ein etwas niedrigerer Berg ist in Ordnung; ganz am Anfang
// oder Ende sieht ein kleiner Berg wie ein Anlauf aus und gilt absichtlich). Gemalt als Linie durch die Berge und Täler.
const uneven = (m, kind) => {
  const ext = m.ext.map(e => ({ ...e }));
  const n = ext.length;
  if (kind === 'gap') {
    const j = Math.floor(rand() * (n - 1));
    const gaps = ext.slice(1).map((e, k) => e.x - ext[k].x);
    const total = gaps.reduce((x, y) => x + y, 0);
    gaps[j] *= 2.6;
    const scale = total / gaps.reduce((x, y) => x + y, 0);
    let x = ext[0].x;
    ext.forEach((e, k) => { if (k) x += gaps[k - 1] * scale; e.x = x; });
  } else {
    const j = 1 + Math.floor(rand() * (n - 2));
    const mid = (m.minY + m.maxY) / 2;
    ext[j].y = mid + (ext[j].y - mid) / 4;
  }
  return resample([m.start, ...ext, m.end], 6).map(p => ({ x: p.x + (rand() * 2 - 1) * 4, y: p.y + (rand() * 2 - 1) * 4 }));
};
// Andere Muster, die nicht als richtig gelten dürfen (rund oder spitz wird absichtlich nicht unterschieden)
const OTHER = { welle: ['zinne', 'schleife'], zacke: ['zinne', 'schleife'], bogen: ['zinne'], girlande: ['zinne'], zinne: ['zacke', 'welle'], schleife: ['welle', 'zacke'] };
for (let step = 2; step <= 3; step++) {
  const tasks = SPUREN.wellen[step];
  const tally = {};
  const add = (k, ok) => { tally[k] = tally[k] || [0, 0]; tally[k][0]++; if (ok) tally[k][1]++; };
  for (const t of tasks) {
    const m = rhythmModel(t.strokes[0], t.pattern.type);
    const ok = user => scoreRhythm(m, user, step).ok;
    const d = t.strokes[0];
    const others = OTHER[t.pattern.type].map(type => tasks.find(o => o.pattern.type === type)).filter(Boolean);
    for (let k = 0; k < 16; k++) {
      add('genau nachgemalt', ok([drawLike(d, 6)]));
      add('zittrig (±3 mm)', ok([drawLike(d, 8)]));
      add('wie ein Kind (schwankend, verrutscht)', ok([childLike(d, { dx: rand() * 16 - 8, dy: rand() * 16 - 8 })]));
      add('in zwei Strichen', ok((() => { const s = childLike(d); const c = Math.floor(s.length * (0.4 + rand() * 0.2)); return [s.slice(0, c + 1), s.slice(c)]; })()));
      add('ein Berg mehr', ok([childLike(gen(t.pattern, { dn: 1 }))]));
      if (t.pattern.args[t.pattern.gen === 'loops' ? 1 : 4] > 2) add('ein Berg weniger', ok([childLike(gen(t.pattern, { dn: -1 }))]));
      add('höher (1,3-fach)', ok([childLike(gen(t.pattern, { s: 1.3 }))]));
      add('flacher (0,75-fach)', ok([childLike(gen(t.pattern, { s: 0.75 }))]));
      // Am Punkt angefangen, aber die Berge sitzen woanders als im Schatten (und etwas höher oder tiefer)
      add('gegen den Schatten verschoben', ok([(() => { const s = childLike(d, { dx: m.halfGap * 0.5, dy: m.amp * 0.25 }).filter(p => p.x <= m.end.x + 4); return [...resample([m.start, s[0]], 6), ...s]; })()]));
      // darf nicht gelten
      add('x von rechts nach links', ok([drawLike(d, 6).reverse()]));
      add('x nur halb', ok([childLike(d).slice(0, 0) .concat(samplePath(d, 6).slice(0, Math.ceil(samplePath(d, 6).length * 0.55)))]));
      add('x gerader Strich', ok([[{ x: m.start.x, y: (m.minY + m.maxY) / 2 }, { x: m.end.x, y: (m.minY + m.maxY) / 2 + rand() * 6 }]]));
      add('x gekritzelt', ok(scribble()));
      if (!['zinne', 'schleife'].includes(t.pattern.type)) {
        add('x eine Lücke viel breiter', ok([uneven(m, 'gap')]));
        // nur, wo es „die anderen" gibt (mindestens zwei Berge und zwei Täler)
        if (m.ext.length >= 4) add('x ein Berg in der Mitte viel niedriger', ok([uneven(m, 'low')]));
      }
      add('x viel zu klein (0,35-fach)', ok([childLike(gen(t.pattern, { s: 0.35 }), { mod: 0.1 })]));
      add('x doppelt so viele Berge', ok([childLike(gen(t.pattern, { dn: t.pattern.gen === 'loops' ? t.pattern.args[1] : t.pattern.args[4] }))]));
      for (const o of others) add('x anderes Muster (' + o.pattern.type + ' statt ' + t.pattern.type + ')', ok([childLike(o.strokes[0])]));
    }
  }
  report.push(`Wellen Stufe ${step + 1} (nach Rhythmus):`);
  for (const [k, [n, pass]] of Object.entries(tally)) {
    const rate = pass / n;
    const bad = k.startsWith('x ');
    const limit = bad ? 0.05 : (k === 'genau nachgemalt' ? 0.98 : 0.85);
    const fail = bad ? rate > limit : rate < limit;
    if (fail) problems++;
    report.push(`  ${fail ? '✗' : ' '} ${bad ? k.slice(2) + ': gilt' : k + ':'} ${(rate * 100).toFixed(0)} %`);
  }
}

console.log(report.join('\n'));
console.log(problems ? `${problems} Problem(e) beim Malen.` : 'Malen wird zuverlässig bewertet.');
process.exit(problems ? 1 : 0);
