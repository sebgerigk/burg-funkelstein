// Was im Schreibturm nachgefahren wird. Zeichenfläche 400 × 260.
// Je Art vier Stufen (0, 1 = Klein; 2, 3 = Groß). tools/audit.mjs prüft, dass jede Stufe
// genug verschiedene Aufgaben hat (mindestens 6 / 8 / 8 / 10).
// Ein Eintrag ist eine Liste von Strichen (SVG-Pfade) in Schreibreihenfolge.

// Breite des Weges je Stufe (in Einheiten der Zeichenfläche).
export const WIDTH = [54, 46, 38, 32];

const one = d => ({ strokes: [d] });

/* ---------- Drachenwege: gerade Linien, Ecken, Treppen ---------- */

const H = (y, x1, x2) => `M${x1} ${y} H${x2}`;      // waagrecht, immer von links nach rechts
const V = (x, y1, y2) => `M${x} ${y1} V${y2}`;      // senkrecht, immer von oben nach unten
const D = (x1, y1, x2, y2) => `M${x1} ${y1} L${x2} ${y2}`;

const WEGE = [
  // Stufe 1: kurze gerade Wege an verschiedenen Stellen
  [H(80, 110, 290), H(130, 100, 300), H(190, 110, 290), V(130, 50, 210), V(200, 40, 220), V(270, 50, 210), H(130, 160, 340), V(120, 60, 220)],
  // Stufe 2: lange gerade Wege und erste Ecken (Schrägen erst mit etwa fünf Jahren, also ab „Groß")
  [H(60, 60, 340), H(130, 50, 350), H(200, 60, 340), V(100, 30, 230), V(200, 30, 230), V(300, 30, 230),
    'M80 50 V210 H320', 'M80 50 H320 V210', 'M320 50 V210 H80', 'M60 80 H200 V200'],
  // Stufe 3: Schrägen, Ecken, Treppen
  [D(50, 60, 350, 200), D(50, 200, 350, 60), 'M80 50 V210 H320', 'M80 210 V50 H320', 'M80 50 H320 V210', 'M320 50 V210 H80',
    'M60 60 H140 V130 H220 V200 H340', 'M60 200 H140 V130 H220 V60 H340', 'M60 200 L140 80 L220 200', 'M80 60 L200 200 L320 60'],
  // Stufe 4: lange Wege mit mehreren Ecken
  ['M80 50 V210 H320 V50', 'M60 200 L200 60 H340', 'M60 60 H200 L340 200', 'M80 50 H320 V210 H80', 'M50 210 V50 H200 V210 H350 V50',
    'M50 60 H130 V200 H210 V60 H290 V200 H350', 'M60 130 L130 50 L200 130 L270 50 L340 130', 'M70 60 L330 60 L70 200 L330 200',
    'M200 40 L320 130 L200 220 L80 130', 'M60 220 V140 H160 V60 H260 V140 H340'],
];

/* ---------- Wellen und Zinnen ---------- */
// Jede Vorlage weiß, welches Muster sie ist (pattern) – ab „Groß" wird danach bewertet, ob das Kind
// das Muster gleichmäßig von links nach rechts malt, nicht, ob es jede Spitze genau trifft (siehe games/rhythm.js).
const pat = (type, gen, args, d) => ({ strokes: [d], pattern: { type, gen, args } });

// Wellen aus Bögen: n Bögen von x0 bis x1 auf Höhe y, Ausschlag a (positiv = erst nach oben)
const wavesD = (x0, x1, y, a, n) => {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let k = 0; k < n; k++) d += ` Q${x0 + w * k + w / 2} ${y - (k % 2 ? -a : a) * 2} ${x0 + w * (k + 1)} ${y}`;
  return d;
};
// Zickzack mit n Spitzen
const zigzagD = (x0, x1, yb, yt, n) => {
  const w = (x1 - x0) / (2 * n);
  let d = `M${x0} ${yb}`;
  for (let k = 0; k < n; k++) d += ` L${x0 + w * (2 * k + 1)} ${yt} L${x0 + w * (2 * k + 2)} ${yb}`;
  return d;
};
// Burgzinnen mit n Zinnen
const zinnenD = (x0, x1, yb, yt, n) => {
  const w = (x1 - x0) / (2 * n);
  let d = `M${x0} ${yb}`;
  for (let k = 0; k < n; k++) d += ` V${yt} H${x0 + w * (2 * k + 1)} V${yb} H${x0 + w * (2 * k + 2)}`;
  return d;
};
// Girlande mit Schleifen (wie ein geschriebenes e), Abstand w (Standard 100)
const loopsD = (x0, n, y = 170, w = 100, h = 1) => {
  let d = `M${x0} ${y}`;
  const f = v => +(v).toFixed(1);
  for (let k = 0; k < n; k++) {
    const x = x0 + k * w, s = w / 100;
    d += ` C${f(x + 40 * s)} ${y} ${f(x + 70 * s)} ${f(y - 30 * h)} ${f(x + 70 * s)} ${f(y - 60 * h)} C${f(x + 70 * s)} ${f(y - 90 * h)} ${f(x + 40 * s)} ${f(y - 90 * h)} ${f(x + 40 * s)} ${f(y - 60 * h)} C${f(x + 40 * s)} ${f(y - 20 * h)} ${f(x + 70 * s)} ${y} ${f(x + 100 * s)} ${y}`;
  }
  return d;
};
// Bögen nebeneinander: c > 0 wie eine Brücke (oben rund), c < 0 wie eine Girlande (unten rund)
const archesD = (x0, x1, yb, c, n) => {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${yb}`;
  for (let k = 0; k < n; k++) d += ` Q${x0 + w * k + w / 2} ${yb - c} ${x0 + w * (k + 1)} ${yb}`;
  return d;
};

/** Die Muster-Erzeuger (auch für tools/drawcheck.mjs, das damit abgewandelte Kinder-Zeichnungen baut). */
export const PATTERN_GEN = { waves: wavesD, zigzag: zigzagD, zinnen: zinnenD, loops: loopsD, arches: archesD };
const waves = (...a) => pat('welle', 'waves', a, wavesD(...a));
const zigzag = (...a) => pat('zacke', 'zigzag', a, zigzagD(...a));
const zinnen = (...a) => pat('zinne', 'zinnen', a, zinnenD(...a));
const loops = (...a) => pat('schleife', 'loops', a, loopsD(...a));
const arches = (...a) => pat(a[3] > 0 ? 'bogen' : 'girlande', 'arches', a, archesD(...a));

const WELLEN = [
  // Stufe 1: ein Bogen, eine Spitze, ein Tal
  [waves(90, 310, 190, 80, 1), waves(90, 310, 80, -80, 1), zigzag(90, 310, 200, 70, 1), zigzag(90, 310, 70, 200, 1),
    waves(80, 320, 130, 40, 2), waves(110, 290, 200, 60, 1), zigzag(120, 280, 190, 90, 1), waves(80, 320, 130, -40, 2)],
  // Stufe 2: zwei Bögen, zwei Spitzen
  [arches(60, 340, 190, 140, 2), zigzag(60, 340, 190, 80, 2),
    waves(50, 350, 140, 40, 3), zigzag(60, 340, 80, 190, 2), waves(60, 340, 130, -40, 3), zinnen(80, 320, 190, 110, 2),
    waves(70, 330, 150, 50, 2), zigzag(80, 320, 200, 100, 2)],
  // Stufe 3: viele Wellen, Zinnen, Girlanden
  [waves(40, 360, 130, 30, 4), zigzag(40, 360, 190, 90, 3), zinnen(40, 360, 180, 100, 3), zinnen(60, 340, 190, 120, 2),
    waves(50, 350, 100, -45, 3), zigzag(50, 350, 80, 180, 3), waves(40, 360, 160, 25, 5), zinnen(40, 360, 200, 140, 3),
    arches(50, 350, 100, -100, 3), arches(50, 350, 190, 120, 3)],
  // Stufe 4: Schleifen, feine Zinnen, lange Wellen
  [loops(50, 3), loops(80, 2), loops(50, 3, 200), zinnen(40, 360, 180, 110, 4), waves(40, 360, 130, 25, 6), zigzag(40, 360, 190, 100, 4),
    zinnen(40, 360, 200, 150, 4), waves(40, 360, 150, 35, 5), zigzag(40, 360, 80, 170, 4), loops(100, 2, 150)],
];

/* ---------- Formen und Bilder aus Formen ---------- */
// fill: welche Striche nach dem Nachfahren gefüllt werden ([Index, Farbe]).

const circle = (cx, cy, r) => `M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} A${r} ${r} 0 0 0 ${cx} ${cy - r}`;
const ellipse = (cx, cy, rx, ry) => `M${cx} ${cy - ry} A${rx} ${ry} 0 0 0 ${cx} ${cy + ry} A${rx} ${ry} 0 0 0 ${cx} ${cy - ry}`;
const rays = (cx, cy, r1, r2) => [0, 90, 180, 270].map(a => {
  const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
  return `M${(cx + c * r1).toFixed(0)} ${(cy + s * r1).toFixed(0)} L${(cx + c * r2).toFixed(0)} ${(cy + s * r2).toFixed(0)}`;
});

// Reihenfolge nach dem Alter, in dem Kinder die Form abmalen können: Linien, Kreis, Kreuz (+) mit 3–4,
// Quadrat mit 4½–5, Dreieck und Schrägen mit 5. Raute, X und der Stern in einem Zug kommen gar nicht vor.
// Auf Stufe 1 liegt der breite Weg ganz auf der Karte: alles hält 32 Einheiten Abstand zum Rand.
export const FORMEN_ITEMS = {
  kreis: { strokes: [circle(200, 130, 92)], fill: [[0, '#ffd23f']] },
  kreuz: { strokes: ['M200 40 V220', 'M110 130 H290'], fill: [] },
  ei: { strokes: ['M200 40 C150 40 136 128 136 160 C136 204 166 226 200 226 C234 226 264 204 264 160 C264 128 250 40 200 40'], fill: [[0, '#fff4dc']] },
  bogen: { strokes: ['M90 200 A110 110 0 0 1 310 200'], fill: [] },
  bogen2: { strokes: ['M100 80 A100 100 0 0 0 300 80'], fill: [] },
  apfel: { strokes: ['M200 96 C172 74 132 90 136 140 C139 184 172 212 200 196 C228 212 261 184 264 140 C268 90 228 74 200 96', 'M200 96 Q204 66 222 50'], fill: [[0, '#ff5a5a']] },
  mond: { strokes: ['M236 40 A92 92 0 1 0 236 220 A130 130 0 0 1 236 40'], fill: [[0, '#ffe27a']] },
  sonne: { strokes: [circle(200, 130, 50), ...rays(200, 130, 78, 112)], fill: [[0, '#ffd23f']] },
  ballon: { strokes: [ellipse(200, 100, 56, 66), 'M200 166 Q186 190 204 210 Q214 222 200 228'], fill: [[0, '#ff6b8b']] },
  schneemann: { strokes: [circle(200, 78, 40), circle(200, 170, 56)], fill: [[0, '#ffffff'], [1, '#ffffff']] },
  quadrat: { strokes: ['M125 55 V205 H275 V55 H125'], fill: [[0, '#4aa3ff']] },
  dreieck: { strokes: ['M200 40 L100 212 H300 L200 40'], fill: [[0, '#ff6b8b']] },
  rechteck: { strokes: ['M150 36 V224 H250 V36 H150'], fill: [[0, '#c27a3e']] },
  haus: { strokes: ['M120 120 V224 H280 V120 H120', 'M105 125 L200 40 L295 125'], fill: [[0, '#f3e6cc']] },
  fahne: { strokes: ['M140 228 V36', 'M140 40 L280 82 L140 124'], fill: [[1, '#e8504f']] },
  turm: { strokes: ['M140 228 V80 H160 V50 H190 V80 H210 V50 H240 V80 H260 V228 H140'], fill: [[0, '#f3e6cc']] },
  herz: { strokes: ['M200 226 C120 170 72 122 100 74 C125 36 180 44 200 88 C220 44 275 36 300 74 C328 122 280 170 200 226'], fill: [[0, '#ff6b8b']] },
  tanne: { strokes: ['M200 36 L122 116 H160 L104 190 H296 L240 116 H278 L200 36', 'M200 190 V228'], fill: [[0, '#5cc96b']] },
};

// Schräge Striche (Haus, Fahne, Dreieck, Tanne) und die Mondsichel erst auf Stufe 4.
export const FORMEN = [
  ['kreis', 'kreuz', 'ei', 'bogen', 'ballon', 'schneemann', 'apfel'],
  ['kreis', 'kreuz', 'bogen', 'bogen2', 'ballon', 'schneemann', 'apfel', 'sonne'],
  ['quadrat', 'rechteck', 'sonne', 'kreuz', 'ballon', 'apfel', 'schneemann', 'ei'],
  ['dreieck', 'herz', 'tanne', 'turm', 'haus', 'quadrat', 'fahne', 'mond', 'sonne', 'rechteck'],
];
// Zu verwickelt zum freien Abmalen: auf Stufe 4 mit blassem Schatten statt frei
export const NOT_FREE = ['tanne', 'turm'];

export const SPUREN = {
  wege: WEGE.map(list => list.map(one)),
  wellen: WELLEN,
  formen: FORMEN.map(list => list.map(id => ({ ...FORMEN_ITEMS[id], shape: id, id }))),
};
