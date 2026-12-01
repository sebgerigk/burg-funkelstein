// Startbildschirm. Der große Knopf schaltet auf iOS zugleich den Ton frei.
import { register, go } from '../engine/router.js';
import { unlockAudio, sfx } from '../engine/audio.js';
import { sky, hills, castle, flower, tuft } from '../art/world.js';
import { fipsSvg } from '../art/fips.js';
import { ICON } from '../art/icons.js';
import { storageInfo, getState, settings, setSetting } from '../engine/storage.js';
import { openGate } from './gate.js';

const letters = word => [...word].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('');

register('title', el => {
  const info = storageInfo();
  el.innerHTML = `
    <svg class="scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${sky({ sun: false })}${hills(760)}
      <path d="M300 790 Q800 500 1300 790 Z" fill="#6fca5f"/>
      <path d="M300 790 Q800 500 1300 790" fill="none" stroke="#3d2b4a" stroke-width="5" stroke-linecap="round"/>
      <path d="M800 724 Q780 800 720 1000 H880 Q820 800 800 724Z" fill="#f6e2ad" stroke="#d9bb7c" stroke-width="5"/>
      ${flower(560, 760)}${flower(620, 740, '#ffd23f')}${flower(1000, 745, '#b98cff')}${flower(1060, 765)}${tuft(470, 790)}${tuft(1140, 800)}
      <g transform="translate(620 400) scale(.9)">${castle()}</g>
    </svg>
    <h1 class="logo" aria-label="Burg Funkelstein"><span class="logo-row small">${letters('Burg')}</span><span class="logo-row">${letters('Funkelstein')}</span></h1>
    <div class="title-fips">${fipsSvg()}</div>
    <button class="btn gold big start" aria-label="Los geht's">${ICON.play}</button>
    ${info.any ? '' : '<p class="storage-warning">Achtung: Auf diesem Gerät kann der Spielstand nicht gespeichert werden. In den Safari-Einstellungen „Alle Cookies blockieren" ausschalten und nicht im privaten Modus öffnen.</p>'}`;

  const start = () => {
    const st = getState();
    go(st.figure && st.introSeen ? 'map' : 'figur');
  };
  el.querySelector('.start').addEventListener('click', () => {
    unlockAudio();
    sfx('fanfare');
    // Beim allerersten Start fragt eine Karte die Eltern nach dem Alter (bestimmt, wo jede Station beginnt) –
    // hinter der Eltern-Sperre, damit nicht das Kind „5 Jahre" antippt. Abbrechen: es geht wie für Dreijährige los.
    if (settings().alter == null) return openGate(askAge, start);
    start();
  });

  function askAge() {
    const card = document.createElement('div');
    card.className = 'gate age-gate';
    card.innerHTML = `<div class="gate-card panel">
      <div class="gate-title">Für Eltern</div>
      <p class="gate-q">Wie alt ist Ihr Kind?</p>
      <div class="age-pick">${[3, 4, 5].map(n => `<button class="age-btn" data-n="${n}">${n} Jahre</button>`).join('')}</div>
      <p class="age-hint">Danach passt sich jede Station von selbst an. Ändern geht im Elternbereich (Zahnrad auf der Karte).</p>
      <p class="age-hint"><b>Bitte den Ton einschalten</b> – Fips spricht jede Aufgabe.</p>
    </div>`;
    el.appendChild(card);
    card.addEventListener('click', e => {
      const b = e.target.closest('[data-n]');
      if (!b) return;
      sfx('tap');
      setSetting('alter', Number(b.dataset.n));
      card.remove();
      start();
    });
  }
});
