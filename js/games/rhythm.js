// Wellen, Zacken, Zinnen, Bögen und Schleifen ab „Groß": Bewertet wird das Muster, nicht jede einzelne Spitze.
// Bei Schwungübungen zählt, dass das Kind gleichmäßig und von links nach rechts schwingt – eine Welle mit
// fünf statt vier Bergen, etwas höher oder gegen den Schatten verschoben, ist eine gute Welle.
//
// Geprüft wird, in dieser Reihenfolge:
//   Richtung   – von links nach rechts (ein Strich von rechts nach links zählt nicht)
//   Lage       – auf der Höhe der Vorlage, nicht irgendwo im Feld
//   Länge      – von Anfang bis Ende (sonst: „Und jetzt hier weiter!", kein Fehler)
//   Rhythmus   – ungefähr so viele Berge wie die Vorlage (einer mehr oder weniger ist gut), kein Berg viel
//                niedriger als die anderen, keine Lücke viel breiter als die anderen
//   Größe      – nicht viel kleiner oder größer als die Vorlage
//   Musterart  – Schleifen brauchen Schleifen, Zinnen brauchen Ecken; Wellen und Zacken haben weder Schleifen
//                noch Zinnen. Rund oder spitz wird nicht unterschieden (eine spitze Welle ist auch geschwungen).
// Läuft ohne Browser (auch in tools/drawcheck.mjs, das die Grenzen mit nachgemachten Kinder-Zeichnungen prüft).
import { samplePath, resample } from './drawing.js';

const SPACING = 3;

const median = a => {
  const s = [...a].sort((x, y) => x - y), n = s.length;
  return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
};
const lengthOf = pts => pts.reduce((l, p, i) => (i ? l + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
// Gleitender Mittelwert: Das Zittern des Fingers soll keine Berge machen.
const smooth = (pts, k = 3) => pts.map((_, i) => {
  let sx = 0, sy = 0, n = 0;
  for (let j = Math.max(0, i - k); j <= Math.min(pts.length - 1, i + k); j++) { sx += pts[j].x; sy += pts[j].y; n++; }
  return { x: sx / n, y: sy / n };
});

/**
 * Berge und Täler mit Schwelle h: Ein Wendepunkt zählt erst, wenn es danach um mehr als h in die andere Richtung geht.
 * Seine Lage ist die Mitte aller Punkte nahe an seiner Höhe (bei Zinnen die Mitte der Zinne, bei Wellen der Scheitel) –
 * so verschiebt Zittern ihn kaum.
 */
function turns(pts, h, flat) {
  const idx = [];
  let state = 0, hi = 0, lo = 0;
  for (let i = 1; i < pts.length; i++) {
    const y = pts[i].y;
    if (y > pts[hi].y) hi = i;
    if (y < pts[lo].y) lo = i;
    if (state === 0) {
      if (y - pts[lo].y > h) { state = 1; hi = i; } else if (pts[hi].y - y > h) { state = -1; lo = i; }
    } else if (state === 1) {
      if (pts[hi].y - y > h) { idx.push(hi); state = -1; lo = i; }
    } else if (y - pts[lo].y > h) { idx.push(lo); state = 1; hi = i; }
  }
  return idx.map((i, k) => {
    const from = k ? idx[k - 1] : 0, to = k < idx.length - 1 ? idx[k + 1] : pts.length - 1;
    let sx = 0, n = 0;
    for (let j = from; j <= to; j++) if (Math.abs(pts[j].y - pts[i].y) <= flat) { sx += pts[j].x; n++; }
    return { x: sx / n, y: pts[i].y, i };
  });
}

/**
 * Das Muster als Ganzes: Mittellinie (darf schräg liegen) plus eine gemeinsame Höhe, Berge oben, Täler unten:
 *   y = a + b·x ± c
 * c ist die halbe Höhe des Musters, dev die größte Abweichung eines Berges oder Tals davon (als Anteil von c) –
 * ein Berg, der viel niedriger ist als die anderen, fällt so auf, egal wie viele Berge es sind.
 * Bei wenigen Wendepunkten ohne Schräge (sonst erklärt die Schräge alles).
 */
function fitPattern(ext) {
  const n = ext.length;
  if (n < 2) return { c: 0, dev: 0 };
  // Berge und Täler wechseln sich ab (so findet turns() sie)
  const s0 = Math.sign(ext[0].y - ext[1].y) || 1;
  const s = ext.map((_, k) => (k % 2 ? -s0 : s0));
  const x0 = ext[0].x, w = Math.max(1, ext[n - 1].x - x0);
  const rows = ext.map((e, k) => (n >= 5 ? [1, (e.x - x0) / w, s[k]] : [1, s[k]]));
  const m = rows[0].length;
  // Normalgleichungen lösen (kleines Gleichungssystem, Gauß-Verfahren)
  const A = Array.from({ length: m }, (_, i) => Array.from({ length: m + 1 }, (_, j) => rows.reduce((acc, r, k) => acc + r[i] * (j < m ? r[j] : ext[k].y), 0)));
  for (let i = 0; i < m; i++) {
    let piv = i;
    for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[piv][i])) piv = r;
    [A[i], A[piv]] = [A[piv], A[i]];
    if (Math.abs(A[i][i]) < 1e-9) return { c: 0, dev: 0 };
    for (let r = 0; r < m; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let j = i; j <= m; j++) A[r][j] -= f * A[i][j]; }
  }
  const coef = A.map((r, i) => r[m] / r[i]);
  const c = Math.abs(coef[m - 1]);
  const dev = Math.max(...rows.map((r, k) => Math.abs(ext[k].y - r.reduce((acc, v, j) => acc + v * coef[j], 0)))) / Math.max(1, c);
  return { c, dev };
}

/**
 * Anteil der Breite, die auf der Höhe eines Berges oder Tals verläuft: Zinnen fast nur (oben und unten flach),
 * Wellen etwa die Hälfte, Zacken etwa ein Drittel.
 */
function plateau(all, ext, flat) {
  if (!ext.length) return 0;
  let on = 0, tot = 0;
  // Wendepunkte in Reihenfolge des Weges: jeder Punkt wird mit den beiden benachbarten verglichen
  let k = 0;
  for (let i = 1; i < all.length; i++) {
    const p = all[i], dx = Math.abs(p.x - all[i - 1].x);
    while (k < ext.length - 1 && i > ext[k].i) k++;
    const near = [ext[k], ext[Math.max(0, k - 1)]].some(e => Math.abs(p.y - e.y) <= flat);
    tot += dx;
    if (near) on += dx;
  }
  return tot ? on / tot : 0;
}

/** Schleifen: Der Strich läuft um mehr als r zurück nach links und danach wieder darüber hinaus. */
function loopsOf(strokes, r) {
  let loops = 0;
  for (const s of strokes) {
    let m = -Infinity, inLoop = false;
    for (const p of s) {
      if (p.x >= m) { m = p.x; inLoop = false; } else if (!inLoop && m - p.x > r) { loops++; inLoop = true; }
    }
  }
  return loops;
}

/** Anteil senkrechter Stücke (gemessen über etwa 24 Einheiten, damit Zittern nicht zählt): Zinnen haben lange, Wellen keine. */
function vertical(strokes) {
  let v = 0, n = 0;
  const tv = Math.tan(25 * Math.PI / 180);
  for (const s of strokes) {
    for (let i = 4; i < s.length - 4; i++) {
      const dx = Math.abs(s[i + 4].x - s[i - 4].x), dy = Math.abs(s[i + 4].y - s[i - 4].y);
      if (dx + dy < 1) continue;
      n++;
      if (dx < dy * tv) v++;
    }
  }
  return n ? v / n : 0;
}

/** Anteil des Weges nach links – nur längere Stücke (kurzes Zittern zählt nicht). */
function backwards(strokes) {
  let fwd = 0, back = 0;
  for (const s of strokes) {
    let run = 0;
    for (let i = 1; i < s.length; i++) {
      const dx = s[i].x - s[i - 1].x;
      if (dx >= 0) { fwd += dx; if (run > 8) back += run; run = 0; } else run -= dx;
    }
    if (run > 8) back += run;
  }
  return back / Math.max(1, fwd + back);
}

function features(strokes, h, flat) {
  const all = strokes.flat();
  const ext = turns(all, h, flat);
  const xs = all.map(p => p.x);
  const fit = fitPattern(ext);
  return {
    ext, ...fit,
    gaps: ext.slice(1).map((e, k) => Math.abs(e.x - ext[k].x)),
    minX: Math.min(...xs), maxX: Math.max(...xs),
    back: backwards(strokes),
    loopsLoose: loopsOf(strokes, 12), loopsStrict: loopsOf(strokes, 22),
    // „flach" gemessen an der eigenen Höhe: Eine größer gemalte Zinne ist genauso flach.
    plateau: plateau(all, ext, Math.max(3, fit.c * 0.36)), vert: vertical(strokes),
  };
}

/** Die Vorlage einmal ausmessen (je Aufgabe). type: welle, zacke, zinne, bogen, girlande, schleife. */
export function rhythmModel(d, type) {
  const pts = samplePath(d, SPACING);
  const ys = pts.map(p => p.y);
  const amp = Math.max(...ys) - Math.min(...ys);
  const h = amp * 0.3, flat = Math.max(3, amp * 0.18);
  const f = features([pts], h, flat);
  return {
    type, pts, amp, h, flat, ...f,
    start: pts[0], end: pts[pts.length - 1],
    span: pts[pts.length - 1].x - pts[0].x,
    minY: Math.min(...ys), maxY: Math.max(...ys),
    halfGap: median(f.gaps) || (pts[pts.length - 1].x - pts[0].x) / 2,
  };
}

/**
 * Wie streng je Stufe (nur Stufe 3 und 4 = Index 2 und 3). Eingestellt mit tools/drawcheck.mjs.
 * band: Anteil auf der Höhe der Vorlage; peaks: Abweichung der Zahl der Berge (Anteil); amp: Höhe im Vergleich;
 * gapWide: breiteste Lücke im Vergleich zu den übrigen (über die Vorlage hinaus); dev: wie weit ein Berg oder Tal aus der Reihe fällt.
 */
export const RHYTHM_RULES = [
  null, null,
  { band: 0.8, peaks: 0.35, amp: [0.5, 1.9], gapWide: 1.7, dev: 0.3 },
  { band: 0.85, peaks: 0.3, amp: [0.55, 1.8], gapWide: 1.7, dev: 0.28 },
];

/** Ein einzelner Strich, der deutlich von rechts nach links läuft. */
export const strokeReversed = (stroke, model) => stroke.length > 3 && stroke[stroke.length - 1].x - stroke[0].x < -0.3 * model.span;

/** Gemalte Striche vorbereiten: Tupfer weg, geglättet; was ein späterer Strich nur nachmalt, zählt nicht doppelt. */
function prepare(user) {
  const list = user.map(s => resample(s, SPACING)).filter(s => s.length > 3 && lengthOf(s) >= 12).map(s => smooth(s, 3));
  list.sort((a, b) => a[0].x - b[0].x);
  const out = [];
  let front = -Infinity;
  for (let s of list) {
    if (out.length) {
      const k = s.findIndex(p => p.x > front - 10);
      if (k < 0) continue;
      s = s.slice(k);
    }
    if (s.length < 3) continue;
    out.push(s);
    front = Math.max(front, ...s.map(p => p.x));
  }
  return out;
}

/** Liegt ein Punkt auf der Höhe der Vorlage (mit Spielraum)? */
export function inBand(model, p, tol = 16) {
  const m = tol + model.amp * 0.3;
  return p.y >= model.minY - m && p.y <= model.maxY + m && p.x >= model.start.x - m && p.x <= model.end.x + m;
}

/**
 * Bewertung. Ergebnis: { ok, reason, next } – reason ist 'short' (noch nicht fertig, kein Fehler; next = wo es weitergeht),
 * 'reversed', 'off' (nicht auf der Höhe der Vorlage), 'flat', 'count', 'size', 'uneven' oder 'family'.
 */
export function scoreRhythm(model, user, step) {
  const rule = RHYTHM_RULES[Math.max(2, Math.min(3, step))];
  if (user.some(s => strokeReversed(s, model))) return { ok: false, reason: 'reversed' };
  const strokes = prepare(user);
  if (!strokes.length) return { ok: false, reason: 'short', next: model.start };
  const all = strokes.flat();
  const band = all.filter(p => inBand(model, p)).length / all.length;
  if (band < rule.band) return { ok: false, reason: 'off', band };

  const f = features(strokes, model.h, model.flat);
  // Von Anfang bis Ende? (Fehlt vorne oder hinten mehr als ein halber Berg, geht es dort weiter.)
  const gapTol = Math.max(28, model.halfGap * 0.75);
  if (f.minX > model.start.x + gapTol) return { ok: false, reason: 'short', next: model.start };
  if (f.maxX < model.end.x - gapTol) return { ok: false, reason: 'short', next: model.pts.find(p => p.x > f.maxX + 6) || model.end };

  const res = { n: f.ext.length, nT: model.ext.length, back: f.back };
  if (f.ext.length < 2) return { ok: false, reason: 'flat', ...res };
  // Ein Berg mehr oder weniger sind zwei Wendepunkte (Berg und Tal)
  const peaksT = Math.ceil(model.ext.length / 2);
  if (Math.abs(f.ext.length - model.ext.length) > 2 * Math.max(1, Math.round(rule.peaks * peaksT))) return { ok: false, reason: 'count', ...res };
  res.ampRatio = f.c / Math.max(1, model.c);
  if (res.ampRatio < rule.amp[0] || res.ampRatio > rule.amp[1]) return { ok: false, reason: 'size', ...res };
  // Jede Lücke im Vergleich zu den übrigen (bei zwei Lücken: breite durch schmale)
  const wide = gaps => (gaps.length < 2 ? 1 : Math.max(...gaps.map((g, k) => g / Math.max(1, median(gaps.filter((_, j) => j !== k))))));
  res.gapWide = wide(f.gaps); res.dev = f.dev;
  if (res.gapWide > rule.gapWide + wide(model.gaps) - 1 || f.dev > rule.dev + model.dev) return { ok: false, reason: 'uneven', ...res };
  // Keine große Lücke ohne Berg am Anfang oder Ende (z. B. vorne Wellen, hinten nur ein Strich)
  const slack = median(f.gaps) * 1.2 + 12;
  const first = f.ext[0].x - model.start.x, last = model.end.x - f.ext[f.ext.length - 1].x;
  const firstT = model.ext[0].x - model.start.x, lastT = model.end.x - model.ext[model.ext.length - 1].x;
  if (first > firstT + slack || last > lastT + slack) return { ok: false, reason: 'uneven', ...res };
  if (f.back > model.back + 0.15) return { ok: false, reason: 'uneven', ...res };
  // Musterart
  // Zinnen: oben und unten flach UND lange senkrechte Seiten. Wellen sind oben auch etwas flach, aber nie senkrecht.
  res.plateau = f.plateau; res.vert = f.vert;
  const zinnenLike = f.plateau >= 0.55 && f.vert >= 0.35;
  if (model.type === 'schleife') {
    if (f.loopsLoose < Math.max(1, model.loopsLoose - 1)) return { ok: false, reason: 'family', ...res };
  } else if (f.loopsStrict > 0) return { ok: false, reason: 'family', ...res };
  else if (model.type === 'zinne') {
    if (f.plateau < 0.5 || f.vert < 0.2) return { ok: false, reason: 'family', ...res };
  } else if (zinnenLike) return { ok: false, reason: 'family', ...res };
  return { ok: true, reason: '', ...res };
}
