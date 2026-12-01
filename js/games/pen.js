// Malen mit dem Finger auf dem iPad: Es zählt immer nur EIN Finger.
// Die aufgelegte Hand (großer Kontakt) malt nicht mit, eine zweite Berührung stört den Strich nicht,
// und mit dem Apple Pencil malen die Finger gar nicht (wie in den Notizen).
// Hat eine Berührung kaum etwas gemalt, wenn ein Finger dazukommt, war sie wohl der Handballen:
// Dann gilt der neue Finger, und die alte Berührung wird still verworfen.

// Ab dieser Kontaktbreite (CSS-Pixel) ist es kein Finger mehr. Safari auf dem iPad meldet die doppelte, grob
// gestufte Kontaktgröße von iOS: eine leicht aufgesetzte Fingerkuppe etwa 42, ein fest oder flach aufgelegter
// Kinderfinger 63 oder 84 Pixel. Die Grenze lag früher bei 46 – dann malte ein fest drückender Finger gar nicht,
// oder sein Strich verschwand mittendrin. Die Hand ist breiter; kommt sie zuerst auf, hilft ohnehin BARELY.
export const PALM = 100;
const BARELY = 14;        // so wenig (Pixel) hat eine Berührung gemalt, die wahrscheinlich die Hand war

/** Großer Kontakt: die aufgelegte Hand, kein Finger. */
export const isPalm = e => e.pointerType === 'touch' && ((e.width || 0) > PALM || (e.height || 0) > PALM);

/**
 * el: die Zeichenfläche. Rückrufe bekommen PointerEvents:
 * down(e) – ein Strich beginnt; move(e) – für jeden Punkt (auch die gebündelten Zwischenpunkte);
 * up(e) – der Finger ist ab; cancel(e) – der Strich ist ungültig (Hand, System-Geste).
 */
export function penInput(el, { down, move, up, cancel }) {
  let active = null;     // pointerId, der gerade malt
  let travel = 0, last = null, size = 0;
  let penSeen = false;
  const palm = isPalm;
  const sizeOf = e => Math.max(e.width || 0, e.height || 0);

  const start = e => {
    active = e.pointerId;
    travel = 0;
    size = sizeOf(e);
    last = { x: e.clientX, y: e.clientY };
    try { el.setPointerCapture(e.pointerId); } catch { /* egal */ }
    down(e);
  };
  const stop = (e, ok) => {
    if (e.pointerId !== active) return;
    active = null;
    if (ok) up(e); else if (cancel) cancel(e);
  };

  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') penSeen = true;
    if (penSeen && e.pointerType === 'touch') return;
    if (palm(e)) return;
    if (active !== null) {
      // Schon eine Berührung da: Hat sie kaum gemalt und ist die neue nicht größer, war die alte die Hand –
      // dann malt der neue Finger. Ist die neue größer, ist sie die Hand, die sich gerade ablegt.
      if (travel < BARELY && sizeOf(e) <= size) { const old = active; active = null; if (cancel) cancel({ pointerId: old }); start(e); }
      return;
    }
    start(e);
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== active) return;
    // Wird der Kontakt groß (die Hand legt sich ab), ist der Strich ungültig.
    if (palm(e)) { stop(e, false); return; }
    const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    for (const ev of list.length ? list : [e]) {
      travel += Math.hypot(ev.clientX - last.x, ev.clientY - last.y);
      last = { x: ev.clientX, y: ev.clientY };
      move(ev);
    }
  });
  el.addEventListener('pointerup', e => stop(e, true));
  el.addEventListener('pointercancel', e => stop(e, false));
}
