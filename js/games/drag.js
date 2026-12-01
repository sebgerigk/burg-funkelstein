// Etwas an seinen Platz bringen: ziehen ODER erst das Ding und dann das Ziel antippen.
// Dreijährige tippen oft lieber, als zu ziehen – beides führt zum Ziel.
import { sfx } from '../engine/audio.js';
import { isPalm } from './pen.js';

const DRAG = 12;        // ab so viel Bewegung (Pixel) wird gezogen, nicht getippt
const TAP_MS = 1000;    // länger liegt ein Finger kaum still – eine aufgelegte Hand schon

/**
 * Ziehen und Antippen mit EINEM Finger, auch wenn die Hand aufliegt.
 * Finger und Hand unterscheiden sich darin, dass der Finger sich bewegt oder kurz tippt und die Hand liegt:
 * Gezogen wird von der ersten Berührung, die sich deutlich bewegt. Als Antippen zählt, was still lag und
 * kurz war – oder lang, aber ganz allein (ein Kind, das lange drückt). Die Größe hilft nur bei klar großen Kontakten.
 * Rückrufe: onDragStart(it), onDrag(it, dx, dy), onDrop(it, e), onTap(it, e), onCancel(it).
 */
export function oneFinger(root, { items, canStart = () => true, onDragStart, onDrag, onDrop, onTap, onCancel }) {
  const touches = new Map();   // pointerId -> { it, x0, y0, t0, far, crowd }
  let mover = null;            // pointerId, der gerade zieht
  // Legt ein Kind den Finger schon während Fips' Ansage auf ein Ding, beginnt das Ziehen, sobald Fips fertig ist (round.js).
  root.dataset.gesture = items;

  root.addEventListener('pointerdown', e => {
    const it = e.target.closest(items);
    if (!it || !root.contains(it) || !canStart(it) || isPalm(e)) return;
    for (const c of touches.values()) c.crowd = true;
    touches.set(e.pointerId, { it, x0: e.clientX, y0: e.clientY, t0: performance.now(), far: 0, crowd: touches.size > 0 });
    try { it.setPointerCapture(e.pointerId); } catch { /* egal */ }
  });
  root.addEventListener('pointermove', e => {
    const c = touches.get(e.pointerId);
    if (!c) return;
    // Wird der Kontakt groß (die Hand legt sich ab), zählt er nicht mehr.
    if (isPalm(e)) {
      touches.delete(e.pointerId);
      if (mover === e.pointerId) { mover = null; onCancel(c.it); }
      return;
    }
    const dx = e.clientX - c.x0, dy = e.clientY - c.y0;
    c.far = Math.max(c.far, Math.hypot(dx, dy));
    if (mover === null && c.far > DRAG && canStart(c.it)) { mover = e.pointerId; onDragStart(c.it); }
    if (mover === e.pointerId) onDrag(c.it, dx, dy);
  });
  const lift = (e, ok) => {
    const c = touches.get(e.pointerId);
    if (!c) return;
    touches.delete(e.pointerId);
    if (mover === e.pointerId) { mover = null; if (ok) onDrop(c.it, e); else onCancel(c.it); return; }
    if (!ok || c.far > DRAG || mover !== null) return;
    if (performance.now() - c.t0 < TAP_MS || !c.crowd) onTap(c.it, e);
  };
  root.addEventListener('pointerup', e => lift(e, true));
  root.addEventListener('pointercancel', e => lift(e, false));
}

/**
 * root: Bereich der Aufgabe. items/targets: CSS-Auswahl. tryPlace(item, target) -> true, wenn es passt
 * (dann kümmert sich der Aufrufer um das Aussehen); bei false gleitet das Ding zurück.
 */
export function pickAndPlace(root, { items, targets, tryPlace }) {
  let selected = null;
  const select = it => {
    if (selected) selected.classList.remove('lifted');
    selected = it;
    if (it) { it.classList.add('lifted'); sfx('tap'); }
  };
  const slideBack = it => { it.classList.add('back'); setTimeout(() => it.classList.remove('back'), 300); };

  oneFinger(root, {
    items,
    onDragStart(it) { it.classList.add('dragging'); select(null); },
    onDrag(it, dx, dy) { it.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`; },
    onTap(it) { select(selected === it ? null : it); },
    onCancel(it) { it.classList.remove('dragging'); it.style.transform = ''; slideBack(it); },
    onDrop(it, ev) {
      it.classList.remove('dragging');
      // Das Ziel direkt unter dem Finger gilt; sonst das nächste in 6 vmin Umkreis (nicht einfach das erste).
      const slack = Math.min(innerWidth, innerHeight) * 0.06;
      const gap = t => {
        const r = t.getBoundingClientRect();
        const dx = Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), dy = Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom);
        return Math.hypot(dx, dy);
      };
      const near = [...root.querySelectorAll(targets)].map(t => ({ t, d: gap(t) })).filter(x => x.d <= slack).sort((a, b) => a.d - b.d);
      const hit = near.length ? near[0].t : null;
      it.style.transform = '';
      if (!(hit && tryPlace(it, hit))) slideBack(it);
    },
  });

  root.addEventListener('click', e => {
    const t = e.target.closest(targets);
    if (!t || !selected) return;
    const it = selected;
    select(null);
    tryPlace(it, t);
  });
}
