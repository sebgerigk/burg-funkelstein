// Die Bildergalerie in der Burg (durch das Burgtor): Hier hängen die Bilder, die das Kind gemalt hat –
// bis zu zwölf, das neueste zuerst. Antippen zeigt ein Bild groß, noch einmal Antippen hängt es zurück.
import { register, go } from '../engine/router.js';
import { timeIsUp } from '../engine/playtime.js';
import { getState, setGallerySeen } from '../engine/storage.js';
import { sfx, preload } from '../engine/audio.js';
import { replay, burst } from '../engine/util.js';
import { T, SHAPES, giftName } from '../content/texts.js';
import { giftById } from '../content/castle.js';
import { galleryRoom, drawingSvg } from '../art/gallery.js';
import { createFips } from '../art/fips.js';
import { ICON } from '../art/icons.js';

// Jedes Bild hängt ein wenig schief, die Rahmen haben verschiedene Farben – wie in einer echten Galerie.
const TILT = [-2, 1.5, -1, 2, 1, -1.5, 2.5, -2.5, .5, -.5, 1.8, -1.2];
const FRAME = ['#ffd23f', '#c27a3e', '#4aa3ff', '#ff8fb8'];
/** Was Fips zu einem Bild sagt: „Der Kreis! Das hast du gemalt!" */
const about = d => (SHAPES[d.shape] ? [T.form_done(d.shape), T.gallery] : T.gallery);

register('gallery', (el, { from = { name: 'map' }, afterRound = false } = {}) => {
  const st = getState();
  const seen = st.gallerySeen || 0;
  const pics = (st.drawings || []).slice().reverse();
  setGallerySeen(Date.now());
  const n = pics.length;
  const cols = n <= 2 ? Math.max(n, 1) : n <= 6 ? 3 : 4;
  // Wenige Bilder hängen etwas tiefer, mitten an der Wand.
  const top = [22, 22, 17, 14][Math.ceil(n / cols)] || 14;
  el.innerHTML = `<div class="gallery-view">${galleryRoom({ feder: !!st.owned.feder })}</div>
    <header class="hud"><button class="round-btn back" aria-label="Zurück zur Burg">${ICON.back}</button><div class="plank">Deine Bilder</div><span></span></header>
    <div class="gallery-frames" style="--cols:${cols};--top:${top}vh">${pics.map((d, k) => `<button class="frame${d.date > seen ? ' new' : ''}" data-k="${k}" style="--tilt:${TILT[k % TILT.length]}deg;--fc:${FRAME[k % FRAME.length]};--k:${k}" aria-label="Bild ${k + 1}">${drawingSvg(d)}</button>`).join('')}</div>
    <div class="frame-big" hidden></div>`;
  preload([T.gallery_room, T.gallery, ...pics.filter(d => SHAPES[d.shape]).map(d => T.form_done(d.shape))]);
  const fips = createFips({ autoHide: true });
  el.appendChild(fips.el);
  fips.say(T.gallery_room);

  const back = () => go('castle', { from, afterRound, stay: true });
  el.querySelector('.back').addEventListener('click', () => { sfx('tap'); back(); });
  // Tageslimit erreicht (nach einer Runde): wie in der Burg verabschiedet sich Fips nach 20 Sekunden.
  const byeTimer = afterRound && timeIsUp() ? setTimeout(() => go('pause'), 20000) : 0;

  const big = el.querySelector('.frame-big');
  el.querySelector('.gallery-frames').addEventListener('click', e => {
    const f = e.target.closest('.frame');
    if (!f) return;
    const d = pics[Number(f.dataset.k)];
    sfx('sparkle');
    f.classList.remove('new');
    big.innerHTML = `<div class="frame" style="--fc:${f.style.getPropertyValue('--fc')}">${drawingSvg(d)}</div>`;
    big.hidden = false;
    replay(big.firstElementChild, 'pop');
    fips.say(about(d));
  });
  big.addEventListener('click', () => { sfx('tap'); big.hidden = true; });

  const feder = el.querySelector('.gallery-room .gift');
  if (feder) feder.addEventListener('click', () => {
    const gift = giftById('feder');
    sfx(gift.sound);
    replay(feder, 'anim-wiggle');
    burst(feder, { n: 12, spread: 90 });
    fips.say(giftName(gift));
  });
  return () => clearTimeout(byeTimer);
});
