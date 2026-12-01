// Etwas an seinen Platz bringen: ziehen ODER erst das Ding und dann das Ziel antippen.
// Dreijährige tippen oft lieber, als zu ziehen – beides führt zum Ziel.
import { sfx } from '../engine/audio.js';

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

  // Immer nur ein Finger zieht; die aufgelegte Hand (großer Kontakt) hebt nichts auf.
  let busy = null;
  const palm = e => e.pointerType === 'touch' && ((e.width || 0) > 46 || (e.height || 0) > 46);
  root.addEventListener('pointerdown', e => {
    const it = e.target.closest(items);
    if (!it || busy !== null || palm(e)) return;
    busy = e.pointerId;
    const start = { x: e.clientX, y: e.clientY };
    let dragging = false;
    it.setPointerCapture(e.pointerId);
    const move = ev => {
      const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      if (!dragging && Math.hypot(dx, dy) > 12) { dragging = true; it.classList.add('dragging'); select(null); }
      if (dragging) it.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`;
    };
    const up = ev => {
      busy = null;
      it.removeEventListener('pointermove', move);
      it.removeEventListener('pointerup', up);
      it.removeEventListener('pointercancel', up);
      if (!dragging) { select(selected === it ? null : it); return; }
      it.classList.remove('dragging');
      // Ziel unter dem Finger (etwas Spielraum: das nächste Ziel in 6 vmin Umkreis zählt auch)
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
      if (!(hit && tryPlace(it, hit))) { it.classList.add('back'); setTimeout(() => it.classList.remove('back'), 300); }
    };
    it.addEventListener('pointermove', move);
    it.addEventListener('pointerup', up);
    it.addEventListener('pointercancel', up);
  });

  root.addEventListener('click', e => {
    const t = e.target.closest(targets);
    if (!t || !selected) return;
    const it = selected;
    select(null);
    tryPlace(it, t);
  });
}
