// Antippen für Kinderhände.
// Der Browser macht aus einer Berührung nur dann einen Klick, wenn der Finger fast stillhält und nichts anderes
// auf dem Glas liegt. Kleine Kinder rutschen beim Tippen ein paar Millimeter, halten das iPad mit dem Daumen auf
// dem Bildschirm oder legen die andere Hand ab – dann geschah bisher gar nichts.
// Deshalb entscheidet die App selbst, was ein Antippen ist, und löst den Klick aus. Den Klick, den der Browser
// nach einer Berührung vielleicht noch schickt, lässt sie fallen, damit nichts doppelt zählt.
// Knapp daneben zählt auch (das tut der Browser ebenso, bis etwa 15 px): für das nächste Ding in Fingerbreite.
// Maus, Tastatur und Vorlese-Hilfen bleiben, wie sie sind; ebenso Eingabefelder und der Elternbereich (dort wird gescrollt).
import { isPalm } from '../games/pen.js';

const SLOP = 30;          // px: so weit darf ein Kinderfinger beim Tippen rutschen (etwa 6 mm)
const GESTURE_SLOP = 12;  // px: auf Dingen, die man ziehen oder auf denen man malen kann (wie DRAG in drag.js)
const SHORT = 1200;       // ms: länger gilt nicht, wenn noch etwas anderes auf dem Glas liegt (eine Hand liegt lange)
const LONG = 3000;        // ms: ein Kind ganz allein darf auch lange drücken
const BURST = 120;        // ms: so dicht nacheinander landen die Finger einer ganzen Hand
const ECHO = 800;         // ms: so lange nach einer Berührung gehört ein Klick des Browsers zu ihr
const NEAR = 28;          // px: so weit daneben zählt ein Tippen noch für das nächste Ding (höchstens eine halbe Fingerbreite)
const TIE = 8;            // px: liegen zwei Dinge fast gleich nah (Tippen in die Lücke), wird nicht geraten

// Was als ein Ding gilt: Rutscht der Finger weiter als SLOP, zählt es noch, wenn er auf demselben Ding bleibt.
const UNIT = 'button, .card, .choice, .item, .gem, .pic-item, .mem-card, .apple, .flag-choice, .seq-card, .side, .bell, .drum, '
  + '.station, .gift, .gift-card, .map-place, .slot, .size-item, .figure-pick, .castle-figure, .raum-thing, .raum-zone, .color-chest, .check';
const NATIVE = 'input, textarea, select, label, .eltern-body';

const live = new Map();   // pointerId -> Berührung
let recent = [];          // gerade beendete Berührungen (für „mehrere Finger zugleich")
let lastTouch = -1e9;

// Ein Knopf (Antwortkarte) ist ein Ding, auch wenn Teile darin für sich wie Dinge aussehen (die Fächer auf einer
// Karte bei „Auf einen Blick"): Springt die Karte gerade auf, rückt das Fach unter dem Finger weg – gemeint ist die Karte.
const unitOf = node => (node && node.closest && (node.closest('button, .choice') || node.closest(UNIT))) || node;
const native = node => !!(node && node.closest && node.closest(NATIVE));

/** Liegt node auf einer Fläche zum Ziehen oder Malen (data-gesture, siehe drag.js und pen.js)? */
export function gestureAt(node) {
  const g = node && node.closest && node.closest('[data-gesture]');
  if (!g) return null;
  return !g.dataset.gesture || node.closest(g.dataset.gesture) ? g : null;
}

/** Der Punkt in u, der (x, y) am nächsten liegt – und an dem u auch zu sehen ist. */
function pointIn(u, x, y) {
  const b = u.getBoundingClientRect();
  if (b.width < 6 || b.height < 6) return null;
  const px = Math.min(Math.max(x, b.left + 3), b.right - 3), py = Math.min(Math.max(y, b.top + 3), b.bottom - 3);
  // Ist dort wirklich dieses Ding zu sehen (nicht verdeckt, kein kleineres Ding darin)?
  return unitOf(document.elementFromPoint(px, py)) === u ? { px, py, d: Math.hypot(px - x, py - y) } : null;
}

/** Knapp neben ein Ding getippt: das nächste in Fingerbreite – nur wenn es eindeutig ist und obenauf liegt. */
function nearest(e) {
  const reach = Math.min(NEAR, Math.max(14, Math.max(e.width || 0, e.height || 0) / 2));
  const x = e.clientX, y = e.clientY;
  const found = [];
  for (const u of document.querySelectorAll(UNIT)) {
    const q = pointIn(u, x, y);
    if (q && q.d <= reach) found.push({ u, ...q });
  }
  found.sort((a, b) => a.d - b.d);
  if (!found.length || (found[1] && found[1].d - found[0].d < TIE)) return null;
  return found[0];
}

function down(e) {
  if (!e.isTrusted || e.pointerType === 'mouse') return;
  const now = performance.now();
  lastTouch = now;
  const t = e.target;
  for (const o of live.values()) o.crowd = true;
  const r = {
    t0: now, x0: e.clientX, y0: e.clientY, ax: e.clientX, ay: e.clientY, far: 0, unit: unitOf(t), gesture: !!gestureAt(t),
    skip: native(t), palm: isPalm(e), crowd: live.size > 0, fired: false,
  };
  // Daneben getippt? (Manche Browser rücken das Ziel schon selbst auf ein Ding – auch dann entscheidet nearest.)
  const under = unitOf(document.elementFromPoint(r.x0, r.y0));
  const missed = (r.unit === t && !(t.closest && t.closest(UNIT))) || (under !== r.unit && !(under && under.closest && under.closest(UNIT)));
  if (missed && !r.gesture && !r.skip && !r.palm) {
    const n = nearest(e);
    Object.assign(r, n ? { unit: n.u, ax: n.px, ay: n.py } : { unit: under || t });
  }
  live.set(e.pointerId, r);
}

function move(e) {
  const r = live.get(e.pointerId);
  if (!r || !e.isTrusted) return;
  if (isPalm(e)) r.palm = true;
  r.far = Math.max(r.far, Math.hypot(e.clientX - r.x0, e.clientY - r.y0));
}

function end(e, lifted) {
  const r = live.get(e.pointerId);
  if (!r || !e.isTrusted) return;
  live.delete(e.pointerId);
  const now = performance.now();
  lastTouch = now;
  r.t1 = now;
  recent = recent.filter(o => now - o.t1 < 1000);
  recent.push(r);
  if (!lifted || r.skip || r.palm) return;
  r.far = Math.max(r.far, Math.hypot(e.clientX - r.x0, e.clientY - r.y0));
  if (now - r.t0 > (r.crowd ? SHORT : LONG)) return;
  const at = (x, y) => document.elementFromPoint(x, y);
  if (r.gesture ? r.far > GESTURE_SLOP : r.far > SLOP && unitOf(at(e.clientX, e.clientY)) !== r.unit) return;
  // Landen mehrere Finger fast zugleich (die ganze Hand), zählt das nur, wenn alle dasselbe Ding treffen – und dann einmal.
  // Nur Finger, die gleichzeitig auf dem Glas waren: Schnelles Tippen nacheinander (Trommeln, Zählen) ist keine Hand.
  const together = o => Math.max(o.t0, r.t0) < Math.min(o.t1 ?? Infinity, r.t1);
  const burst = [...live.values(), ...recent].filter(o => o !== r && Math.abs(o.t0 - r.t0) <= BURST && together(o));
  if (burst.some(o => o.fired || o.unit !== r.unit)) return;
  const { clientX, clientY, screenX, screenY } = e;
  // Erst nach dem Loslassen auslösen (so wie der Browser): Manche Spiele reagieren schon auf das Loslassen
  // (drag.js hebt ein angetipptes Ding an, der Klick legt es dann ab).
  setTimeout(() => {
    // Wie beim Browser zählt, was JETZT dort liegt, wo der Finger aufkam – aber nur, wenn es noch dasselbe Ding ist.
    // (Wurde es inzwischen weggeräumt, tippt der Finger nicht aus Versehen das, was nachrückt.)
    const inUnit = n => n && r.unit && r.unit.isConnected && (n === r.unit || r.unit.contains(n));
    let hit = at(r.ax, r.ay);
    if (!inUnit(hit)) hit = at(clientX, clientY);
    if (!inUnit(hit) || hit.closest('[disabled]')) return;
    hit.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX, clientY, screenX, screenY }));
  }, 0);
  r.fired = true;   // schon jetzt, damit ein zweiter Finger derselben Hand nicht auch noch klickt
}

/** Einmal beim Start aufrufen (app.js). */
export function initTap() {
  const opt = { capture: true, passive: true };
  window.addEventListener('pointerdown', down, opt);
  window.addEventListener('pointermove', move, opt);
  window.addEventListener('pointerup', e => end(e, true), opt);
  window.addEventListener('pointercancel', e => end(e, false), opt);
  // Den Klick des Browsers nach einer Berührung verwerfen: Die App hat schon selbst entschieden.
  window.addEventListener('click', e => {
    if (!e.isTrusted || native(e.target)) return;
    if (!live.size && performance.now() - lastTouch > ECHO) return;
    e.stopImmediatePropagation();
    e.preventDefault();
  }, true);
}
