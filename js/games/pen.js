// Malen mit dem Finger auf dem iPad: Es zählt immer nur EIN Finger.
// Die aufgelegte Hand malt nicht mit, eine zweite Berührung stört den Strich nicht,
// und mit dem Apple Pencil malen die Finger gar nicht (wie in den Notizen).
// Finger und Hand unterscheiden sich vor allem darin, dass der Finger sich bewegt und die Hand liegt:
// Bewegt sich eine zweite Berührung deutlich, während die malende kaum vom Fleck kam, war die malende
// die Hand – dann malt die zweite, von ihrem Anfang an. Die Größe hilft nur bei klar großen Kontakten.

// Ab dieser Kontaktbreite (CSS-Pixel) ist es sicher kein Finger. Safari auf dem iPad meldet die doppelte, grob
// gestufte Kontaktgröße von iOS: eine leicht aufgesetzte Fingerkuppe etwa 42, ein fest oder flach aufgelegter
// Kinderfinger 63 oder 84 Pixel – genauso groß kann aber auch eine aufliegende Handkante sein. Die Grenze lag
// früher bei 46: Dann malte ein fest drückender Finger gar nicht, oder sein Strich verschwand mittendrin.
export const PALM = 100;
const BARELY = 14;        // so weit (Pixel, vom Anfang aus) kommt eine aufliegende Hand, auch wenn sie zittert

/** Großer Kontakt: die aufgelegte Hand, kein Finger. */
export const isPalm = e => e.pointerType === 'touch' && ((e.width || 0) > PALM || (e.height || 0) > PALM);
const sizeOf = e => Math.max(e.width || 0, e.height || 0);
const coalesced = e => {
  const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
  return list.length ? list : [e];
};

/**
 * el: die Zeichenfläche. Rückrufe bekommen PointerEvents:
 * down(e) – ein Strich beginnt; move(e) – für jeden Punkt (auch die gebündelten Zwischenpunkte);
 * up(e) – der Finger ist ab; cancel(e) – der Strich ist ungültig (Hand, System-Geste).
 */
export function penInput(el, { down, move, up, cancel }) {
  const touches = new Map();   // pointerId -> { x0, y0, size, far, log }
  let active = null;           // pointerId, der gerade malt
  let penSeen = false;
  // Legt ein Kind den Finger schon während Fips' Ansage auf, beginnt der Strich, sobald Fips fertig ist (round.js).
  el.dataset.gesture = '';

  const resting = id => { const c = touches.get(id); return !c || c.far < BARELY; };
  const begin = id => {
    active = id;
    const [first, ...rest] = touches.get(id).log;
    down(first);
    rest.forEach(move);
  };
  const drop = () => { const old = active; active = null; if (cancel) cancel({ pointerId: old }); };
  const end = (e, ok) => {
    touches.delete(e.pointerId);
    if (e.pointerId !== active) return;
    active = null;
    if (ok) up(e); else if (cancel) cancel(e);
  };

  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') penSeen = true;
    if (penSeen && e.pointerType === 'touch') return;
    if (isPalm(e)) return;
    touches.set(e.pointerId, { x0: e.clientX, y0: e.clientY, size: sizeOf(e), far: 0, log: [e] });
    try { el.setPointerCapture(e.pointerId); } catch { /* egal */ }
    if (active === null) { begin(e.pointerId); return; }
    // Schon eine Berührung da, die kaum vom Fleck kam: Ist die neue nicht größer, war die alte die Hand.
    if (resting(active) && sizeOf(e) <= touches.get(active).size) { drop(); begin(e.pointerId); }
  });
  el.addEventListener('pointermove', e => {
    const c = touches.get(e.pointerId);
    if (!c) return;
    // Wird der Kontakt groß (die Hand legt sich ab), zählt er nicht mehr.
    if (isPalm(e)) { end(e, false); return; }
    for (const ev of coalesced(e)) {
      c.far = Math.max(c.far, Math.hypot(ev.clientX - c.x0, ev.clientY - c.y0));
      if (c.log.length < 400) c.log.push(ev);
      if (e.pointerId === active) move(ev);
    }
    // Die andere Berührung bewegt sich, die malende liegt: Die malende war die Hand.
    if (active !== null && e.pointerId !== active && c.far >= BARELY && resting(active)) { drop(); begin(e.pointerId); }
  });
  el.addEventListener('pointerup', e => end(e, true));
  el.addEventListener('pointercancel', e => end(e, false));
}
