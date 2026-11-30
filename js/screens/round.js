// Eine Runde an einer Station: fünf Aufgaben, dann die Schatztruhe.
// Keine Sterne, keine Bewertung. Solange Fips die Aufgabe erklärt, zählt kein Antippen
// (das Ding wackelt nur). Fehler bekommen einen sanften Tipp; nach zwei Fehlversuchen zeigt Fips,
// wie es geht (Mitzählen, Vormachen), dann leuchtet die Antwort und die Hand zeigt hin.
// Passiert eine Weile nichts, hilft Fips von selbst – das zählt aber nicht als „schwer".
import { register, go } from '../engine/router.js';
import { getState, recordRound, roundsToday, ownGift, addGem, setPractice, addDrawing } from '../engine/storage.js';
import { stepOf, adapt } from '../engine/level.js';
import { sfx, preload } from '../engine/audio.js';
import { h, pick, wait, withTimeout, shake, burst, confetti, replay } from '../engine/util.js';
import { PLACES } from '../content/places.js';
import { T, giftText, giftMore, gemMore } from '../content/texts.js';
import { offerGifts, firstGift, GEM } from '../content/castle.js';
import { zaehlen } from '../games/zaehlen.js';
import { spuren } from '../games/spuren.js';
import { wald } from '../games/wald.js';
import { musik } from '../games/musik.js';
import { createFips } from '../art/fips.js';
import { ponySvg, flagSvg, chestSvg } from '../art/things.js';
import { handSvg } from '../art/hand.js';
import { giftThumb, fitThumbs } from './castle.js';
import { ICON } from '../art/icons.js';
import { roomSvg } from '../art/rooms.js';

const GAMES = { zaehlen, spuren, wald, musik };
const IDLE_MS = 10000;
const HOLD_MS = 1500;    // so lange muss man „Zurück" gedrückt halten
const AUTO_CASTLE_MS = 8000;
const MAX_TODAY = 3;     // danach schlägt Fips freundlich etwas anderes vor (es gibt trotzdem drei Geschenke)

register('round', (el, { place, idx }) => {
  const pl = PLACES[place];
  const station = pl.stations[idx];
  const game = GAMES[station.game];
  const step = stepOf(station.id);
  const tasks = game.makeTasks(station.opts, step);
  const firstVisit = !((getState().played[station.id] || 0) > 0);
  preload(tasks.flatMap(t => game.texts(t)).concat(T.praise, T.retry, T.hint, T.ack));

  let i = 0;
  let alive = true;
  let finished = false;
  let idleTimer = 0;
  let idleStage = 0;
  let totalWrongs = 0;
  let task = null;      // Zustand der aktuellen Aufgabe
  const results = [];   // je Aufgabe: auf Anhieb richtig? Hilfe gebraucht?

  const flagColors = ['#e8504f', '#ffd23f', '#4aa3ff', '#5cc96b', '#b98cff'];
  el.innerHTML = `
    ${roomSvg(place)}
    <header class="round-top">
      <button class="round-btn small back hold" aria-label="Zurück (gedrückt halten)">${ICON.back}<svg class="hold-ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/></svg></button>
      <div class="trail">
        <div class="trail-road"></div>
        ${tasks.map((_, k) => `<span class="trail-flag" style="left:${(k + 1) * 100 / (tasks.length + 1)}%">${flagSvg(flagColors[k])}</span>`).join('')}
        <span class="trail-chest">${chestSvg()}</span>
        <button class="trail-pony" style="left:0%" aria-label="Pony">${ponySvg()}</button>
      </div>
    </header>
    <main class="task-area"></main>
    <div class="hand" hidden>${handSvg()}</div>`;

  const area = el.querySelector('.task-area');
  const pony = el.querySelector('.trail-pony');
  const flags = [...el.querySelectorAll('.trail-flag')];
  const hand = el.querySelector('.hand');
  const back = el.querySelector('.back');
  const fips = createFips();
  el.appendChild(fips.el);
  fips.onTap(() => {
    if (task && !task.over) { listen(fips.say(task.prompt)); }
    else if (!task) fips.say(T.chest);
  });

  // Das Pony freut sich, wenn man es antippt – Kinder tippen Tiere an.
  pony.addEventListener('click', () => { sfx('whinny'); replay(pony, 'pony-hop'); });

  /* ---------- Zurück: gedrückt halten (ein Ring füllt sich) ---------- */
  // Ist der Ring voll, geht es erst beim Loslassen zurück – und einen Augenblick später, damit das Loslassen
  // nicht auf dem nächsten Bildschirm gleich dessen Zurück-Knopf drückt.
  let holdTimer = 0, holdReady = false;
  const release = () => { clearTimeout(holdTimer); back.classList.remove('holding'); };
  back.addEventListener('pointerdown', e => {
    e.preventDefault();
    back.classList.add('holding');
    clearTimeout(holdTimer);
    holdReady = false;
    holdTimer = setTimeout(() => { holdReady = true; sfx('tap'); }, HOLD_MS);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => back.addEventListener(ev, () => {
    if (!back.classList.contains('holding')) return;
    release();
    if (holdReady) { holdReady = false; setTimeout(() => { if (alive) go('place', { place }); }, 120); }
    else shake(back);
  }));
  // Tastatur und Vorlese-Hilfen: dort zählt der normale Klick (kein Kind tippt so).
  back.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go('place', { place }); });

  /* ---------- Zuhören: solange Fips erklärt, zählt kein Antippen ---------- */
  let listenId = 0;
  function listen(promise) {
    const id = ++listenId;
    area.classList.add('listening');
    clearTimeout(idleTimer);
    return withTimeout(Promise.resolve(promise), 15000).then(() => {
      if (id !== listenId || !alive) return;
      area.classList.remove('listening');
      const t = area.querySelector('.task');
      if (t) replay(t, 'wake');
      resetIdle();
    });
  }
  const NUDGE = 'button, .item, .gem, .pic-item, .card, .side, .mem-card, .apple, .flag-choice, .seq-card, .drum, .bell';
  area.addEventListener('pointerdown', e => {
    if (!area.classList.contains('listening')) return;
    e.stopPropagation();
    e.preventDefault();
    const n = e.target.closest(NUDGE);
    if (n && area.contains(n)) { sfx('tap'); replay(n, 'nudge'); }
  }, true);
  area.addEventListener('click', e => {
    if (area.classList.contains('listening')) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  /* ---------- Hilfe, wenn nichts passiert ---------- */

  function resetIdle() {
    clearTimeout(idleTimer);
    if (!alive || !task || task.over || area.classList.contains('listening')) return;
    idleTimer = setTimeout(onIdle, IDLE_MS);
  }
  function onIdle() {
    if (!alive || !task || task.over) return;
    idleStage++;
    if (idleStage === 1) fips.say(task.prompt);
    else if (task.answer) showAnswer('idle');
    else if (task.demo) runDemo(task.demo);
    resetIdle();
  }
  async function showAnswer(reason) {
    const t = task;
    if (!t || !t.answer || t.over) return;
    if (reason === 'idle') t.idleHelp = true;
    else t.helped = true;
    if (t.showing) { pointAt(t.answer); return; }
    t.showing = true;
    // Erst zeigt Fips, wie es geht (zählt mit, legt hin …), dann leuchtet die Antwort.
    if (t.teach) {
      await listen(t.teach());
      if (t !== task || t.over || !alive) return;
    }
    t.answer.classList.add('glow');
    // Bei Zieh-Aufgaben zeigt die Hand die ganze Bewegung noch einmal (z. B. Fips über den Weg ziehen).
    let pts = null;
    try { pts = t.demo && (typeof t.demo === 'function' ? t.demo() : t.demo); } catch { pts = null; }
    if (pts && pts.length > 1) runDemo(pts); else pointAt(t.answer);
    fips.say(T.hint);
  }

  /* ---------- Die Zeige-Hand ---------- */
  let handRun = 0;
  function placeHand(x, y) {
    const r = el.getBoundingClientRect();
    hand.style.left = (x - r.left) + 'px';
    hand.style.top = (y - r.top) + 'px';
  }
  const centre = node => {
    const b = node.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height * 0.55 };
  };
  function pointAt(node) {
    if (!node || !node.isConnected) return;
    handRun++;
    hand.style.transition = 'none';
    const c = centre(node);
    placeHand(c.x, c.y);
    hand.hidden = false;
    hand.className = 'hand tapping';
  }
  function hideHand() {
    handRun++;
    hand.hidden = true;
    hand.className = 'hand';
  }
  /** Macht die Geste einmal vor: antippen (ein Punkt) oder ziehen (mehrere Punkte). Zweimal. */
  async function runDemo(points) {
    const pts = (typeof points === 'function' ? points() : points)
      .map(p => (p instanceof Element ? centre(p) : p)).filter(Boolean);
    if (!pts.length) return;
    const run = ++handRun;
    const ok = () => run === handRun && alive;
    hand.className = 'hand';
    hand.hidden = false;
    for (let rep = 0; rep < 2 && ok(); rep++) {
      hand.style.transition = 'none';
      placeHand(pts[0].x, pts[0].y);
      hand.classList.add('show');
      await wait(400);
      if (!ok()) return;
      hand.classList.add('press');
      await wait(300);
      for (let k = 1; k < pts.length && ok(); k++) {
        const d = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
        const ms = Math.max(60, Math.min(900, d * 2.2));
        hand.style.transition = `left ${ms}ms linear, top ${ms}ms linear`;
        placeHand(pts[k].x, pts[k].y);
        await wait(ms);
      }
      if (!ok()) return;
      if (pts.length === 1) { await wait(250); hand.classList.remove('press'); await wait(250); hand.classList.add('press'); await wait(250); }
      hand.classList.remove('press');
      await wait(500);
    }
    if (ok()) hideHand();
  }

  // Wildes Tippen: drei Fehlversuche in kurzer Zeit -> kurz Ruhe.
  let recentWrong = [];

  function makeApi(ready) {
    return {
      fips, ready, step,
      alive: () => alive,
      say: text => fips.say(text),
      talk: text => fips.talk(text),
      count: text => fips.count(text),
      /** Eine weitere Anweisung (z. B. „Wie viele sind es?"): erst danach zählt Antippen wieder. */
      prompt(text) { if (task) task.prompt = text; return listen(fips.say(text)); },
      /** Solange das läuft (Fips liest vor, spielt vor …), zählt kein Antippen. */
      listen: promise => listen(promise),
      /** Das Kind kommt voran (zählt ein Ding, legt etwas hin …): die Hilfe wartet wieder. */
      progress() { idleStage = 0; if (task && !task.showing) hideHand(); resetIdle(); },
      /** Die Station hat selbst geholfen (Memory zeigt ein Paar, Fips ordnet die Äpfel …). */
      help() { if (task) task.helped = true; },
      /** Ein selbst gemaltes Bild kommt an die Burgmauer. */
      keepDrawing(d) { addDrawing({ ...d, date: Date.now() }); },
      /** Die richtige Antwort; teach: was Fips vorher zeigt, damit die Hilfe etwas beibringt. */
      setAnswer(node, { teach } = {}) { if (task) { task.answer = node; if (teach) task.teach = teach; } },
      /** Was die Hand beim ersten Besuch vormacht: Elemente oder Punkte (oder eine Funktion dafür). */
      setDemo(points) { if (task) task.demo = points; },
      async correct({ target, say, keep } = {}) {
        const t = task;
        if (t) t.over = true;
        clearTimeout(idleTimer);
        hideHand();
        sfx('correct');
        fips.cheer();
        if (target) burst(target);
        if (t && t.answer) t.answer.classList.remove('glow');
        // Nach einer Hilfe kein großes Lob, nur ein ruhiges „Ja, da ist es."
        const helped = t && (t.helped || t.idleHelp || t.showing);
        const text = helped && !keep ? pick(T.ack) : (say || pick(T.praise));
        await Promise.all([withTimeout(fips.say(text), 5000), wait(900)]);
      },
      wrong({ target, say } = {}) {
        sfx('wrong');
        shake(target);
        if (target) target.classList.add('tried');
        if (!task) return;
        task.wrongs++;
        totalWrongs++;
        resetIdle();
        const now = Date.now();
        recentWrong = recentWrong.filter(t => now - t < 2500).concat(now);
        if (recentWrong.length >= 3) {
          recentWrong = [];
          area.classList.add('calm');
          setTimeout(() => area.classList.remove('calm'), 1200);
          fips.say(T.slow);
          return;
        }
        if (task.wrongs >= 2 && task.answer) showAnswer('wrong');
        else fips.say(say || pick(T.retry));
      },
      done() {
        if (!alive || !task) return;
        const t = task;
        if (t.wrongs >= 2) t.helped = true;
        results.push({
          first: t.wrongs === 0 && !t.helped && !t.idleHelp && !t.demoed,
          helped: t.helped,
          trial: !!tasks[i].trial,
        });
        flags[i].classList.add('reached');
        i++;
        pony.style.left = (i * 100 / (tasks.length + 1)) + '%';
        sfx('hop');
        setTimeout(next, 350);
      },
    };
  }

  function next() {
    if (!alive) return;
    hideHand();
    if (i >= tasks.length) return finish();
    area.innerHTML = '';
    const wrap = h('<div class="task"></div>');
    area.appendChild(wrap);
    const t = tasks[i];
    if (window.__test) { window.__t = t; window.__tn = (window.__tn || 0) + 1; }   // nur für die automatischen Durchspiel-Tests
    task = { prompt: game.prompt(t), wrongs: 0, helped: false, idleHelp: false, demoed: false, answer: null, demo: null, teach: null, over: false, showing: false };
    idleStage = 0;
    const ready = listen(fips.say(task.prompt));
    game.mount(wrap, t, makeApi(ready));
    // Beim ersten Besuch macht die Hand einmal vor, wie es geht.
    if (firstVisit && i === 0) {
      const mine = task;
      ready.then(() => wait(300)).then(() => {
        if (mine !== task || mine.over || !alive) return;
        const pts = mine.demo || (mine.answer ? [mine.answer] : null);
        if (!pts) return;
        mine.demoed = true;
        runDemo(pts);
      });
    }
  }

  /* ---------- Schatztruhe ---------- */

  function outcome() {
    const n = results.length;
    const firsts = results.filter(r => r.first).length;
    const helped = results.filter(r => r.helped).length;
    let res = firsts >= Math.ceil(n * 0.8) ? 'e' : helped >= Math.ceil(n / 2) ? 'h' : 'm';
    // Aus Stufe 1 geht es erst weiter, wenn die Probe-Aufgabe der nächsten Stufe ohne Hilfe klappt.
    if (res === 'e' && results.some(r => r.trial) && !results.some(r => r.trial && r.first)) res = 'm';
    return { res, helped };
  }

  async function finish() {
    finished = true;
    task = null;
    clearTimeout(idleTimer);
    back.hidden = true;   // auf dem Truhen-Bildschirm gibt es nichts zu verlieren
    const { res, helped } = outcome();
    adapt(station.id, res);
    // Viel Hilfe gebraucht: Geschenk gibt es trotzdem, und die Station kommt bald wieder dran.
    const practice = helped >= 3;
    setPractice(station.id, practice);
    const today = roundsToday(station.id);
    const first = recordRound(station.id, place);
    const state = getState();
    const special = first ? firstGift(place, state.owned) : null;
    const offer = special ? [special] : offerGifts(state.owned, 3);
    pony.style.left = '100%';

    area.innerHTML = `<div class="chest-stage">
      <div class="big-chest">${chestSvg()}</div>
      <div class="gifts"></div>
      <div class="result-actions" hidden>
        <button class="round-btn big castle-go" aria-label="Zur Burg">${ICON.castle}</button>
        <button class="round-btn big again" aria-label="Noch mal">${ICON.again}</button>
        <button class="round-btn big cont" aria-label="Weiter">${ICON.steps}</button>
      </div>
    </div>`;
    const chest = area.querySelector('.big-chest');
    const giftsEl = area.querySelector('.gifts');
    const actions = area.querySelector('.result-actions');
    sfx('fanfare');
    confetti();
    fips.cheer();
    await wait(700);
    if (!alive) return;
    sfx('chest');
    chest.querySelector('.chest-svg').classList.add('open');
    await wait(450);
    if (!alive) return;
    giftsEl.innerHTML = offer.map((g, k) => `<button class="gift-card" data-k="${k}" style="--k:${k}">${g === GEM ? '' : giftThumb(g.id)}</button>`).join('');
    if (offer[0] === GEM) giftsEl.firstElementChild.innerHTML = giftThumb('edelstein');
    fitThumbs(giftsEl);
    const chestText = special ? T.chest_first : T.chest;
    fips.say(practice ? [T.practice, chestText] : chestText);

    let picked = null;
    let autoTimer = 0;
    const toCastle = () => go('castle', { from: { name: 'place', params: { place } }, highlight: picked && picked !== GEM ? picked.id : null, afterRound: true });
    giftsEl.addEventListener('click', async e => {
      const card = e.target.closest('.gift-card');
      if (!card || picked) return;
      picked = offer[Number(card.dataset.k)];
      sfx('sparkle');
      burst(card);
      giftsEl.querySelectorAll('.gift-card').forEach(c => { if (c !== card) c.classList.add('away'); });
      card.classList.add('chosen');
      if (picked === GEM) addGem(); else ownGift(picked.id);
      const more = !special && today >= MAX_TODAY;
      const said = picked === GEM ? (more ? gemMore() : T.gem) : (more ? giftMore(picked) : giftText(picked));
      await fips.say(said);
      if (!alive) return;
      actions.hidden = false;
      replay(actions, 'pop');
      // Die Burg ist der Vorschlag: sie pulsiert. Fips nennt die drei Wege, jeder Knopf leuchtet kurz auf.
      const btns = [...actions.querySelectorAll('button')];
      btns[0].classList.add('suggest');
      btns.forEach((b, k) => setTimeout(() => { if (alive) replay(b, 'blink-once'); }, 300 + k * 900));
      await fips.say(T.chest_next);
      if (!alive) return;
      autoTimer = setTimeout(() => { if (alive) { sfx('pop'); toCastle(); } }, AUTO_CASTLE_MS);
    });

    actions.querySelector('.castle-go').addEventListener('click', () => { clearTimeout(autoTimer); sfx('pop'); toCastle(); });
    actions.querySelector('.again').addEventListener('click', () => { clearTimeout(autoTimer); sfx('tap'); go('round', { place, idx }); });
    actions.querySelector('.cont').addEventListener('click', () => { clearTimeout(autoTimer); sfx('tap'); go('place', { place }); });
  }

  next();
  return () => {
    // Runde abgebrochen, nachdem es schwer war: zählt als schwere Runde (die Stufe kann sinken).
    if (!finished && totalWrongs >= 2) adapt(station.id, 'h');
    // Wer nach zwei geschafften Aufgaben aufhört, verliert nichts: ein Edelstein liegt in der Burg.
    if (!finished && results.length >= 2) addGem();
    alive = false;
    clearTimeout(idleTimer);
    clearTimeout(holdTimer);
  };
});
