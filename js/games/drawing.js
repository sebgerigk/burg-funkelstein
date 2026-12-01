// Freies Malen prüfen: Passt das, was das Kind gemalt hat, zur Vorlage?
// Läuft ohne Browser (auch in tools/audit.mjs), deshalb ein eigener kleiner SVG-Pfad-Leser
// für die Befehle, die in den Vorlagen vorkommen: M L H V Q C A Z (absolut).
//
// Bewertet wird zweierlei:
//  - Abdeckung: Wie viel der Vorlage hat der Finger getroffen? (Halbe Buchstaben reichen nicht.)
//  - Genauigkeit: Wie viel vom Gemalten liegt auf der Vorlage? (Kritzeln reicht nicht.)
// Die Reihenfolge der Striche ist egal; die Richtung prüft spuren.js (Stufe 2 und 3: „Fang am Punkt an!").

const NUM = /-?\d*\.?\d+(?:e-?\d+)?/g;

/** Zerlegt einen Pfad in Befehle mit Zahlen. */
function parse(d) {
  const out = [];
  const re = /([MLHVQCAZ])([^MLHVQCAZ]*)/gi;
  let m;
  while ((m = re.exec(d))) out.push([m[1], (m[2].match(NUM) || []).map(Number)]);
  return out;
}

// Bogen (A) in Mittelpunkt-Form umrechnen (SVG-Spezifikation, Anhang F.6.5; ohne Drehung).
function arcFn(x1, y1, rx, ry, fA, fS, x2, y2) {
  rx = Math.abs(rx); ry = Math.abs(ry);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const lam = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const num = rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx;
  const den = rx * rx * dy * dy + ry * ry * dx * dx;
  const coef = (fA === fS ? -1 : 1) * Math.sqrt(Math.max(0, num / (den || 1)));
  const cxp = (coef * rx * dy) / ry, cyp = (-coef * ry * dx) / rx;
  const cx = cxp + (x1 + x2) / 2, cy = cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const ux = (dx - cxp) / rx, uy = (dy - cyp) / ry, vx = (-dx - cxp) / rx, vy = (-dy - cyp) / ry;
  const t1 = ang(1, 0, ux, uy);
  let dt = ang(ux, uy, vx, vy);
  if (!fS && dt > 0) dt -= 2 * Math.PI;
  if (fS && dt < 0) dt += 2 * Math.PI;
  return t => ({ x: cx + rx * Math.cos(t1 + t * dt), y: cy + ry * Math.sin(t1 + t * dt) });
}

/** Punkte entlang eines Pfades im Abstand `spacing`. */
export function samplePath(d, spacing = 5) {
  const dense = [];
  let x = 0, y = 0, sx = 0, sy = 0;
  const seg = (fn, n) => { for (let i = 1; i <= n; i++) dense.push(fn(i / n)); };
  for (const [c, a] of parse(d)) {
    const C = c.toUpperCase();
    if (C === 'M') { x = a[0]; y = a[1]; sx = x; sy = y; dense.push({ x, y, move: true }); continue; }
    if (C === 'Z') { const x0 = x, y0 = y; seg(t => ({ x: x0 + (sx - x0) * t, y: y0 + (sy - y0) * t }), 24); x = sx; y = sy; continue; }
    if (C === 'L' || C === 'H' || C === 'V') {
      const nx = C === 'V' ? x : a[0], ny = C === 'H' ? y : C === 'V' ? a[0] : a[1];
      const x0 = x, y0 = y;
      seg(t => ({ x: x0 + (nx - x0) * t, y: y0 + (ny - y0) * t }), 24);
      x = nx; y = ny; continue;
    }
    if (C === 'Q') {
      const x0 = x, y0 = y, [qx, qy, nx, ny] = a;
      seg(t => ({ x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * qx + t * t * nx, y: (1 - t) ** 2 * y0 + 2 * (1 - t) * t * qy + t * t * ny }), 40);
      x = nx; y = ny; continue;
    }
    if (C === 'C') {
      const x0 = x, y0 = y, [c1x, c1y, c2x, c2y, nx, ny] = a;
      const b = (p0, p1, p2, p3, t) => (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3;
      seg(t => ({ x: b(x0, c1x, c2x, nx, t), y: b(y0, c1y, c2y, ny, t) }), 48);
      x = nx; y = ny; continue;
    }
    if (C === 'A') {
      const [rx, ry, , fA, fS, nx, ny] = a;
      seg(arcFn(x, y, rx, ry, fA, fS, nx, ny), 64);
      x = nx; y = ny;
    }
  }
  return resample(dense, spacing);
}

/** Gleichmäßige Abstände entlang einer Punktfolge (Sprünge bei „move" werden nicht verbunden). */
export function resample(pts, spacing = 5) {
  if (!pts.length) return [];
  const out = [{ x: pts[0].x, y: pts[0].y }];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (b.move) { out.push({ x: b.x, y: b.y }); carry = 0; continue; }
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    let d = spacing - carry;
    while (d <= len) { out.push({ x: a.x + ((b.x - a.x) * d) / len, y: a.y + ((b.y - a.y) * d) / len }); d += spacing; }
    carry = len - (d - spacing);
  }
  const last = pts[pts.length - 1];
  const end = out[out.length - 1];
  if (Math.hypot(last.x - end.x, last.y - end.y) > 0.5) out.push({ x: last.x, y: last.y });
  return out;
}

const bbox = pts => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
};

/**
 * Wie gut passt das Gemalte (Liste von Strichen, jeder eine Punktliste) zur Vorlage (Liste von SVG-Pfaden)?
 * normalize: Das Gemalte darf etwas verschoben und etwas größer oder kleiner sein (freies Malen in einem
 * leeren Feld). Die Größe wird nur zwischen 0,7- und 1,4-fach angepasst – sonst sähe eine halbe Linie,
 * groß gezogen, wie eine ganze aus.
 * Ergebnis: coverage (Anteil der Vorlage getroffen), worst (am schlechtesten getroffener einzelner Strich –
 * so fehlen keine kleinen Teile wie die Punkte auf dem Ä), precision (Anteil des Gemalten auf der Vorlage).
 */
export function scoreDrawing(templateStrokes, userStrokes, { tol = 14, normalize = false } = {}) {
  const parts = templateStrokes.map(d => samplePath(d, 5));
  const target = parts.flat();
  let user = userStrokes.flatMap(s => resample(s, 4));
  if (!target.length || !user.length) return { coverage: 0, worst: 0, precision: 0 };
  if (normalize) {
    const tb = bbox(target), ub = bbox(user);
    const raw = Math.max(tb.w, tb.h) / Math.max(ub.w, ub.h, 1);
    const s = Math.min(1.4, Math.max(0.7, raw));
    user = user.map(p => ({ x: tb.cx + (p.x - ub.cx) * s, y: tb.cy + (p.y - ub.cy) * s }));
  }
  const t2 = tol * tol;
  const near = (p, list) => list.some(q => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 <= t2);
  const covered = parts.map(part => part.filter(p => near(p, user)).length / part.length);
  const coverage = parts.reduce((a, part, i) => a + covered[i] * part.length, 0) / target.length;
  const precision = user.filter(p => near(p, target)).length / user.length;
  return { coverage, worst: Math.min(...covered), precision };
}

/**
 * Wie streng je Stufe. Ein Kinderfinger ist etwa 1 cm breit und wandert mit drei Jahren leicht 5–9 mm neben
 * die Linie – deshalb ist Stufe 2 großzügig (25 Einheiten ≈ 9 mm), Stufe 3 etwas enger, Stufe 4 am engsten.
 * normalize (verschoben und etwas größer/kleiner gemalt ist in Ordnung) gilt nur beim freien Malen neben der Vorlage.
 * Die Werte sind mit tools/drawcheck.mjs eingestellt: sorgfältig und auch zittrig Gemaltes gilt;
 * halb Gemaltes, Gekritzel und andere Formen gelten nicht.
 */
export const DRAW_RULES = [
  null,
  { tol: 25, cov: 0.86, worst: 0.75, prec: 0.75 },
  { tol: 20, cov: 0.88, worst: 0.78, prec: 0.8 },
  { tol: 16, cov: 0.9, worst: 0.8, prec: 0.85 },
];
// Buchstaben (erst ab Stufe 3) teilen sich viele Striche (E/F, M/N, O/U) – deshalb genauer.
const LETTER_RULES = [null, null, { tol: 17, cov: 0.9, worst: 0.82, prec: 0.86 }, { tol: 15, cov: 0.9, worst: 0.82, prec: 0.88 }];
export const letterRule = step => ({ ...LETTER_RULES[Math.max(2, step)], normalize: false });
/**
 * Regel für eine Aufgabe: Beim freien Malen darf die Zeichnung verschoben sein, und es zählt vor allem, dass die
 * Vorlage getroffen ist – malt das Kind eine Tür oder ein Fenster dazu, ist das kein Fehler (Genauigkeit nur gegen Gekritzel).
 */
export const ruleFor = (step, free) => (free ? { ...DRAW_RULES[step], prec: 0.6, normalize: true } : { ...DRAW_RULES[step], normalize: false });

export const passes = (score, rule) => score.coverage >= rule.cov && score.worst >= rule.worst && score.precision >= rule.prec;
