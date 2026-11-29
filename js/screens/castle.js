// Die eigene Burg: hier stehen alle Geschenke. Antippen lässt sie sich bewegen und klingen.
import { register, go } from '../engine/router.js';
import { timeIsUp } from '../engine/playtime.js';
import { getState, addFeast } from '../engine/storage.js';
import { sfx, preload } from '../engine/audio.js';
import { replay, wait, confetti, burst } from '../engine/util.js';
import { GIFTS, giftById, feastDue, feastSoon } from '../content/castle.js';
import { T, FIGURES, giftName, gemsText } from '../content/texts.js';
import { castleScene, giftArt } from '../art/castle.js';
import { createFips } from '../art/fips.js';
import { ICON } from '../art/icons.js';

const S = 'stroke="#3d2b4a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

/** Vorschaubild eines Geschenks. Der Bildausschnitt wird nach dem Einfügen mit fitThumbs() gesetzt. */
export const giftThumb = id => `<svg class="gift-thumb" viewBox="0 0 100 100" aria-hidden="true"><g ${S}>${giftArt(id)}</g></svg>`;

/** Setzt bei allen Vorschaubildern den Ausschnitt so, dass das Geschenk ganz zu sehen ist. */
export function fitThumbs(root) {
  root.querySelectorAll('.gift-thumb').forEach(svg => {
    try {
      const b = svg.firstElementChild.getBBox();
      const pad = Math.max(b.width, b.height) * 0.12 + 6;
      const size = Math.max(b.width, b.height) + pad * 2;
      svg.setAttribute('viewBox', `${b.x + b.width / 2 - size / 2} ${b.y + b.height / 2 - size / 2} ${size} ${size}`);
    } catch { /* unsichtbar – bleibt beim Standard */ }
  });
}

register('castle', (el, { from = { name: 'map' }, highlight = null, afterRound = false } = {}) => {
  const st = getState();
  const count = GIFTS.filter(g => st.owned[g.id]).length;
  const drawings = (st.drawings || []).slice(-6);
  el.innerHTML = `<div class="castle-view">${castleScene({ owned: st.owned, gems: st.gems, figure: st.figure, highlight, order: GIFTS.map(g => g.id) })}</div>
    <header class="hud"><button class="round-btn back" aria-label="Zurück">${ICON.back}</button><div class="plank">Deine Burg</div><span></span></header>
    ${drawings.length ? `<div class="gallery" aria-label="Deine Bilder">${drawings.map((d, k) => `<button class="gallery-pic" data-k="${k}">
      <svg viewBox="0 0 400 260" aria-hidden="true">${d.strokes.map(p => `<path d="${p}" fill="none" stroke="${d.color || '#9067e0'}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg></button>`).join('')}</div>` : ''}`;
  preload([T.castle, T.castle_empty, T.gallery, T.feast, T.feast_soon, ...GIFTS.filter(g => st.owned[g.id]).map(giftName)]);
  const fips = createFips({ autoHide: true });
  el.appendChild(fips.el);
  const scene = el.querySelector('.castle-scene');

  // Burgfest: Bei 8, 16, 24 … Geschenken wird gefeiert – Feuerwerk, alle Tiere hüpfen, die Fahnen wehen.
  let alive = true;
  if (feastDue(count, st.feasts || 0)) {
    addFeast();
    (async () => {
      sfx('fanfare');
      fips.cheer();
      confetti(90);
      scene.classList.add('feast');
      await fips.say(T.feast);
      for (let k = 0; k < 4 && alive; k++) {
        scene.querySelectorAll('.gift').forEach((g, i) => setTimeout(() => { if (alive) replay(g, i % 2 ? 'anim-hop' : 'anim-wiggle'); }, i * 90));
        burst(el.querySelector('.castle-view'), { n: 24, spread: 260 });
        sfx('sparkle');
        await wait(1400);
      }
      scene.classList.remove('feast');
    })();
  } else fips.say(count || st.gems ? (feastSoon(count, st.feasts || 0) ? [T.castle, T.feast_soon] : T.castle) : T.castle_empty);

  el.querySelector('.back').addEventListener('click', () => { sfx('tap'); go(from.name, from.params); });
  // Tageslimit erreicht: das neue Geschenk noch ansehen, nach 20 Sekunden verabschiedet sich Fips.
  let byeTimer = 0;
  if (afterRound && timeIsUp()) byeTimer = setTimeout(() => go('pause'), 20000);
  const gallery = el.querySelector('.gallery');
  if (gallery) gallery.addEventListener('click', e => {
    const b = e.target.closest('.gallery-pic');
    if (!b) return;
    sfx('sparkle');
    replay(b, 'anim-hop');
    fips.say(T.gallery);
  });
  scene.addEventListener('click', e => {
    const g = e.target.closest('.gift');
    if (g) {
      const id = g.dataset.id;
      if (id === 'edelstein') { sfx('sparkle'); replay(g, 'anim-hop'); fips.say(gemsText(st.gems)); return; }
      const gift = giftById(id);
      sfx(gift.sound);
      replay(g, 'anim-' + gift.anim);
      // Mond und Sterne: Antippen macht Nacht (und wieder Tag).
      if (gift.night) scene.classList.toggle('night');
      fips.say(giftName(gift));
      return;
    }
    if (e.target.closest('.castle-figure')) {
      const fig = el.querySelector('.castle-figure');
      sfx('hop');
      replay(fig, 'anim-hop');
      fips.say((FIGURES[st.figure] || FIGURES.ritter).hi);
    }
  });
  return () => { alive = false; clearTimeout(byeTimer); };
});
