// Die eigene Burg: hier stehen alle Geschenke. Antippen lässt sie sich bewegen und klingen.
import { register, go } from '../engine/router.js';
import { timeIsUp } from '../engine/playtime.js';
import { getState, addFeast, setHerd } from '../engine/storage.js';
import { sfx, preload } from '../engine/audio.js';
import { replay, wait, confetti, burst } from '../engine/util.js';
import { GIFTS, giftById, feastDue, feastSoon, herdOf, rotateHerd, isAnimal, OUTSIDE } from '../content/castle.js';
import { T, FIGURES, giftName, gemsText } from '../content/texts.js';
import { picSvg } from '../art/wald.js';
import { castleScene, giftArt, growArt } from '../art/castle.js';
import { createFips } from '../art/fips.js';
import { ICON } from '../art/icons.js';

const S = 'stroke="#3d2b4a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

/** Vorschaubild eines Geschenks. Der Bildausschnitt wird nach dem Einfügen mit fitThumbs() gesetzt. */
export const giftThumb = id => `<svg class="gift-thumb" viewBox="0 0 100 100" aria-hidden="true"><g ${S}>${giftArt(id)}</g></svg>`;
/** Ein wachsendes Geschenk auf Stufe stage, im Ausschnitt des fertigen Geschenks (fitThumbs() danach aufrufen). */
export const growThumb = (id, stage) => `<svg class="gift-thumb" viewBox="0 0 100 100" aria-hidden="true"><g ${S}>${growArt(id, stage)}</g></svg>`;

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

/** Ein gemaltes Bild aus dem Schreibturm. */
const drawingSvg = d => `<svg viewBox="0 0 400 260" aria-hidden="true">${d.strokes.map(p => `<path d="${p}" fill="none" stroke="${d.color || '#9067e0'}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;

register('castle', (el, { from = { name: 'map' }, highlight = null, afterRound = false } = {}) => {
  const st = getState();
  const count = GIFTS.filter(g => st.owned[g.id]).length;
  const drawings = (st.drawings || []).slice(-6);
  // Die Tiere wechseln sich ab: bei jedem Besuch kommt eins aus dem Stall, dafür geht ein anderes hinein
  // (nicht, wenn gerade ein Tier neu dazugekommen ist – das soll man sehen).
  let herd = herdOf(st.owned, st.growing, st.herd);
  if (!(highlight && isAnimal(highlight))) herd = rotateHerd(herd);
  setHerd(herd);
  el.innerHTML = `<div class="castle-view">${castleScene({ owned: st.owned, gems: st.gems, figure: st.figure, highlight, order: GIFTS.map(g => g.id), growing: st.growing, herd })}</div>
    <header class="hud"><button class="round-btn back" aria-label="Zurück">${ICON.back}</button><div class="plank">Deine Burg</div><span></span></header>
    ${drawings.length ? `<button class="gallery-btn" aria-label="Deine Bilder">${drawingSvg(drawings[drawings.length - 1])}</button>
      <div class="gallery-wall" hidden><div class="wall">${drawings.map(d => `<span class="wall-pic">${drawingSvg(d)}</span>`).join('')}</div></div>` : ''}`;
  preload([T.castle, T.castle_empty, T.gallery, T.feast, T.feast_danke, T.feast_soon, ...GIFTS.filter(g => st.owned[g.id]).map(giftName)]);
  const fips = createFips({ autoHide: true });
  el.appendChild(fips.el);
  const scene = el.querySelector('.castle-scene');

  // Burgfest: Bei 8, 16, 24 … Geschenken wird gefeiert – Feuerwerk (zum Antippen), die Figur tanzt, alle Tiere hüpfen,
  // die Glocken aus dem Musikgarten spielen, ein Kuchen steht auf der Wiese, und Fips bedankt sich.
  let alive = true, feasting = false;
  if (feastDue(count, st.feasts || 0)) {
    addFeast();
    feasting = true;
    (async () => {
      sfx('fanfare');
      fips.cheer();
      confetti(90);
      scene.classList.add('feast');
      el.querySelector('.castle-figure').classList.add('dance');
      el.insertAdjacentHTML('beforeend', `<div class="feast-cake">${picSvg('kuchen')}</div>`);
      fitThumbs(el.querySelector('.feast-cake'));
      [0, 1, 2, 3, 2, 1, 0].forEach((b, k) => setTimeout(() => { if (alive) sfx('bell' + b); }, 600 + k * 330));
      await fips.say([T.feast, T.feast_danke]);
      for (let k = 0; k < 4 && alive; k++) {
        scene.querySelectorAll('.gift').forEach((g, i) => setTimeout(() => { if (alive) replay(g, i % 2 ? 'anim-hop' : 'anim-wiggle'); }, i * 90));
        burst(el.querySelector('.castle-view'), { n: 24, spread: 260 });
        sfx('sparkle');
        await wait(1400);
      }
      scene.classList.remove('feast');
      el.querySelector('.castle-figure').classList.remove('dance');
      feasting = false;
    })();
  } else fips.say(count || st.gems ? (feastSoon(count, st.feasts || 0) ? [T.castle, T.feast_soon] : T.castle) : T.castle_empty);

  el.querySelector('.back').addEventListener('click', () => { sfx('tap'); go(from.name, from.params); });
  // Tageslimit erreicht: das neue Geschenk noch ansehen, nach 20 Sekunden verabschiedet sich Fips.
  let byeTimer = 0;
  if (afterRound && timeIsUp()) byeTimer = setTimeout(() => go('pause'), 20000);
  // Die Bilderwand: Antippen zeigt alle eigenen Bilder groß, noch einmal Antippen schließt sie.
  const wall = el.querySelector('.gallery-wall');
  const galleryBtn = el.querySelector('.gallery-btn');
  if (galleryBtn) galleryBtn.addEventListener('click', () => { sfx('sparkle'); wall.hidden = false; replay(wall, 'pop'); fips.say(T.gallery); });
  if (wall) wall.addEventListener('click', () => { sfx('tap'); wall.hidden = true; });
  // Beim Burgfest: Feuerwerk, wohin das Kind tippt
  el.addEventListener('pointerdown', e => {
    if (!feasting) return;
    const dot = document.createElement('i');
    dot.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:1px;height:1px`;
    document.body.appendChild(dot);
    burst(dot, { n: 18, spread: 140 });
    sfx('sparkle');
    setTimeout(() => dot.remove(), 100);
  });
  // Stall antippen: die Tür geht auf, ein Tier kommt heraus, ein anderes geht hinein.
  let stallBusy = false;
  const openStall = () => {
    const stall = scene.querySelector('.stall');
    if (stallBusy) return;
    stallBusy = true;
    setTimeout(() => { stallBusy = false; }, 1700);
    replay(stall, 'open');
    sfx('pop');
    if (herd.length <= OUTSIDE) { scene.querySelectorAll('.gift.animal').forEach((g, i) => setTimeout(() => { if (alive) replay(g, 'anim-hop'); }, 300 + i * 150)); return; }
    const out = herd[OUTSIDE];
    herd = rotateHerd(herd);
    setHerd(herd);
    const inside = new Set(herd.slice(OUTSIDE));
    scene.querySelectorAll('.gift.animal').forEach(g => g.classList.toggle('inside', inside.has(g.dataset.id)));
    const gift = giftById(out);
    setTimeout(() => { if (alive) { sfx(gift.sound); fips.say(giftName(gift)); } }, 700);
  };

  scene.addEventListener('click', e => {
    if (e.target.closest('.stall')) { openStall(); return; }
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
