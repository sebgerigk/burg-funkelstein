// Elternbereich (hinter der Sperre): Stufe, Spielzeit, Orte, Figur, Fortschritt.
import { register, go } from '../engine/router.js';
import { getState, settings, setSetting, resetProgress } from '../engine/storage.js';
import { stepOf } from '../engine/level.js';
import { applyAudioSettings } from '../engine/audio.js';
import { cleanName, nameLetters } from '../games/spuren.js';
import { lastDays, minutesToday } from '../engine/playtime.js';
import { PLACES, PLACE_ORDER } from '../content/places.js';
import { GIFTS } from '../content/castle.js';
import { ICON } from '../art/icons.js';

const STEP_LABEL = ['Klein 1', 'Klein 2', 'Groß 1', 'Groß 2'];

/** Was der Name in der App wird: „Lena" oder „LENA"; É wird E. Mit Hinweis für die Eltern. */
function nameNote(raw, caps) {
  const chars = cleanName(raw);
  if (!chars.length) return 'Ohne Namen ist die Station nicht zu sehen.';
  const shown = nameLetters(raw, caps).map(l => (l.sepBefore ? '-' : '') + l.ch).join('');
  const typed = [...String(raw || '')].filter(c => /\p{L}/u.test(c));
  const notes = [];
  if (typed.length > 12) notes.push('Es passen höchstens zwölf Buchstaben.');
  if (/[^A-Za-zÄÖÜäöüßÉÈÊÀÁÂÇÑÓÔÍÚéèêàáâçñóôíú\s-]/.test(String(raw || ''))) notes.push('Zeichen außer Buchstaben und Bindestrich werden weggelassen.');
  if (typed.some(c => /[ÉÈÊÀÁÂÇÑÓÔÍÚéèêàáâçñóôíú]/.test(c))) notes.push('Buchstaben mit Akzent schreibt Ihr Kind ohne Akzent (É wird E).');
  return `Ihr Kind schreibt: <b>${shown}</b>. ${notes.join(' ')}`;
}

register('eltern', el => {
  function render() {
    const s = settings();
    const st = getState();
    const seg = (key, options) => `<div class="seg" data-key="${key}">${options.map(([v, label]) =>
      `<button data-v="${v}" class="${String(s[key]) === String(v) ? 'on' : ''}">${label}</button>`).join('')}</div>`;
    const days = lastDays(7);
    const maxMin = Math.max(15, ...days.map(d => d.min));
    const owned = GIFTS.filter(g => st.owned[g.id]).length;

    el.innerHTML = `<div class="eltern">
      <header class="eltern-head">
        <button class="round-btn small back" aria-label="Zurück">${ICON.back}</button>
        <h1>Elternbereich</h1><span></span>
      </header>
      <div class="eltern-body">
        <section>
          <h2>Alter</h2>
          <p>Bestimmt, wo jede Station beginnt: mit drei ganz leicht, mit vier und fünf etwas schwerer. Danach passt sich jede Station von selbst an.</p>
          ${seg('alter', [[3, '3 Jahre'], [4, '4 Jahre'], [5, '5 Jahre']])}
        </section>
        <section>
          <h2>Stufe</h2>
          <p>„Klein" passt für etwa Dreijährige: Zählen bis 6, Linien, Kreis und Kreuz nachfahren, Mengen vergleichen, Farben, Silben trommeln, Glocken nachspielen. „Groß" für Vier- und Fünfjährige: Zählen bis 20, Ziffern und Zahlenreihe, „genauso viele", Quadrat, Dreieck und Haus malen, Reime, Anfangslaute, Buchstaben. Bei „Automatisch" passt sich jede Station an: Klappt zweimal fast alles auf Anhieb, wird sie schwerer; braucht Ihr Kind zweimal viel Hilfe, wird sie leichter.</p>
          ${seg('stufe', [['auto', 'Automatisch'], ['klein', 'Klein'], ['gross', 'Groß']])}
        </section>
        <section>
          <h2>Name des Kindes</h2>
          <p>Für die Station „Mein Name" im Schreibturm. Wie in der Schule schreibt Ihr Kind den Namen mit großem Anfangsbuchstaben und dann klein (Lena) – so lernt es ihn gleich richtig. Bei „Klein" kommen pro Runde der erste und zwei weitere Buchstaben dran.</p>
          <input class="name-input" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="z. B. Lena" value="${(s.name || '').replace(/"/g, '')}">
          <p class="hint name-note">${nameNote(s.name, s.nameCaps)}</p>
          ${seg('nameCaps', [['false', 'Lena (Druckschrift wie in der Schule)'], ['true', 'LENA (nur große Buchstaben)']])}
        </section>
        <section>
          <h2>Buchstaben</h2>
          <p>Fips nennt Buchstaben nie beim Namen („Em"), sondern über ein Wort, das mit dem Laut anfängt: „So fängt Mond an!". Einzelne Laute kann die Computerstimme nicht sauber sprechen – das machen Sie am besten selbst: „mmm wie Mond". Buchstaben gibt es erst bei „Groß".</p>
        </section>
        <section>
          <h2>Mitmachen</h2>
          <p>Klatschen Sie Silben mit und sprechen Sie dabei („Ba – na – ne"). Sagen Sie Buchstaben als Laut. Malen Sie dieselben Formen auch mit dicken Wachsmalstiften auf Papier, in den Sand oder mit Kreide – das Malen mit dem Finger auf dem Bildschirm übt den Stift-Griff nicht.</p>
        </section>
        <section>
          <h2>Ton</h2>
          <p>Fips spricht jede Aufgabe – ohne Ton geht es nicht. Geräusche (Klingeln, Fanfare) lassen sich abschalten.</p>
          ${seg('volume', [['leise', 'Leise'], ['normal', 'Normal'], ['laut', 'Laut']])}
          <div class="toggles" style="margin-top:10px">
            <button class="toggle ${s.sounds ? 'on' : ''}" data-flag="sounds">Geräusche</button>
            <button class="toggle ${s.ignoreMute ? 'on' : ''}" data-flag="ignoreMute">Auch bei Stummschaltung spielen</button>
          </div>
          <p class="hint">Ohne diese Einstellung bleibt die App stumm, wenn das iPad stummgeschaltet ist.</p>
        </section>
        <section>
          <h2>Spielzeit am Tag</h2>
          <p>Danach verabschiedet sich Fips freundlich. Eine angefangene Runde wird nicht unterbrochen. Heute gespielt: ${minutesToday()} Minuten.</p>
          ${seg('limitMin', [[0, 'Ohne'], [10, '10 Min.'], [15, '15 Min.'], [20, '20 Min.'], [30, '30 Min.']])}
          <div class="days">${days.map(d => `<div class="day"><i style="height:${Math.round(d.min / maxMin * 100)}%"></i><b>${d.min}</b><span>${d.label}</span></div>`).join('')}</div>
        </section>
        <section>
          <h2>Orte</h2>
          <p>Ausgeblendete Orte erscheinen nicht auf der Karte.</p>
          <div class="toggles">${PLACE_ORDER.map(id => `<button class="toggle ${s.places[id] ? 'on' : ''}" data-place="${id}">${PLACES[id].name}${PLACES[id].built ? '' : ' (Baustelle)'}</button>`).join('')}</div>
        </section>
        <section>
          <h2>Fortschritt</h2>
          <table class="progress-table">
            <tr><th>Station</th><th>Gespielt</th><th>Stufe</th></tr>
            ${PLACE_ORDER.filter(id => PLACES[id].built).flatMap(id => PLACES[id].stations.map(stn =>
              `<tr><td>${PLACES[id].name}: ${stn.title}</td><td>${st.played[stn.id] || 0}×</td><td>${STEP_LABEL[stepOf(stn.id)]}</td></tr>`)).join('')}
          </table>
          <p>Geschenke in der Burg: ${owned} von ${GIFTS.length}${st.gems ? `, dazu ${st.gems} Edelsteine` : ''}.</p>
        </section>
        <section>
          <h2>Spielfigur und Spielstand</h2>
          <div class="actions">
            <button class="btn small figure-again">Figur neu wählen</button>
            <button class="btn small danger reset">Fortschritt löschen</button>
          </div>
          <p class="hint">Der Spielstand liegt nur auf diesem Gerät. „Fortschritt löschen" entfernt Geschenke und Stufen; Einstellungen und Figur bleiben.</p>
        </section>
      </div>
    </div>`;

    el.querySelector('.back').addEventListener('click', () => go('map'));
    el.querySelectorAll('.seg').forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const key = g.dataset.key;
      const v = b.dataset.v;
      setSetting(key, key === 'limitMin' || key === 'alter' ? Number(v) : key === 'nameCaps' ? v === 'true' : v);
      if (key === 'volume') applyAudioSettings();
      render();
    }));
    el.querySelectorAll('.toggle[data-flag]').forEach(b => b.addEventListener('click', () => {
      setSetting(b.dataset.flag, !settings()[b.dataset.flag]);
      applyAudioSettings();
      render();
    }));
    el.querySelectorAll('.toggle[data-place]').forEach(b => b.addEventListener('click', () => {
      const places = { ...settings().places, [b.dataset.place]: !settings().places[b.dataset.place] };
      setSetting('places', places);
      render();
    }));
    el.querySelector('.figure-again').addEventListener('click', () => go('figur'));
    const nameInput = el.querySelector('.name-input');
    nameInput.addEventListener('input', e => { el.querySelector('.name-note').innerHTML = nameNote(e.target.value, settings().nameCaps); });
    nameInput.addEventListener('change', e => {
      // Gespeichert wird, was die Eltern tippen; was davon geschrieben wird, steht im Hinweis darunter.
      const name = e.target.value.trim().slice(0, 16);
      setSetting('name', name);
      el.querySelector('.name-note').innerHTML = nameNote(name, settings().nameCaps);
    });
    const reset = el.querySelector('.reset');
    reset.addEventListener('click', () => {
      if (!reset.classList.contains('sure')) { reset.classList.add('sure'); reset.textContent = 'Wirklich löschen?'; return; }
      resetProgress();
      render();
    });
  }
  render();
});
