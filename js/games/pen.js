// Malen mit dem Finger auf dem iPad: Es zählt immer nur EIN Finger.
// Die aufgelegte Hand (großer Kontakt) malt nicht mit, eine zweite Berührung stört den Strich nicht,
// und mit dem Apple Pencil malen die Finger gar nicht (wie in den Notizen).
// Hat eine Berührung kaum etwas gemalt, wenn ein Finger dazukommt, war sie wohl der Handballen:
// Dann gilt der neue Finger, und die alte Berührung wird still verworfen.

const PALM = 46;          // ab dieser Kontaktbreite (CSS-Pixel) ist es kein Finger mehr
const BARELY = 14;        // so wenig (Pixel) hat eine Berührung gemalt, die wahrscheinlich die Hand war

/**
 * el: die Zeichenfläche. Rückrufe bekommen PointerEvents:
 * down(e) – ein Strich beginnt; move(e) – für jeden Punkt (auch die gebündelten Zwischenpunkte);
 * up(e) – der Finger ist ab; cancel(e) – der Strich ist ungültig (Hand, System-Geste).
 */
export function penInput(el, { down, move, up, cancel }) {
  let active = null;     // pointerId, der gerade malt
  let travel = 0, last = null;
  let penSeen = false;
  const palm = e => e.pointerType === 'touch' && ((e.width || 0) > PALM || (e.height || 0) > PALM);

  const start = e => {
    active = e.pointerId;
    travel = 0;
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
      // Schon eine Berührung da: Hat sie kaum gemalt, war sie die Hand – dann malt der neue Finger.
      if (travel < BARELY) { const old = active; active = null; if (cancel) cancel({ pointerId: old }); start(e); }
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
