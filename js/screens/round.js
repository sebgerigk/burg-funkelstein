// Eine Runde an einer Station: fünf Aufgaben, dann die Schatztruhe.
// Keine Sterne, keine Bewertung. Solange Fips die Aufgabe erklärt, zählt kein Antippen
// (das Ding wackelt nur). Fehler bekommen einen sanften Tipp; nach zwei Fehlversuchen zeigt Fips,
// wie es geht (Mitzählen, Vormachen), dann leuchtet die Antwort und die Hand zeigt hin.
// Passiert eine Weile nichts, hilft Fips von selbst – das zählt aber nicht als „schwer".
import { register, go } from '../engine/router.js';
import { getState, recordRound, roundsToday, ownGift, growGift, setHerd, addGem, setPractice, addDrawing, save } from '../engine/storage.js';
import { stepOf, adapt } from '../engine/level.js';
import { sfx, preload } from '../engine/audio.js';
import { gestureAt } from '../engine/tap.js';
import { h, pick, wait, withTimeout, shake, burst, confetti, replay, popIn, ASK_HIDDEN } from '../engine/util.js';
import { PLACES } from '../content/places.js';
import { T, giftText, giftMore, gemMore, growText } from '../content/texts.js';
import { offerGifts, firstGift, giftById, GEM, STAGES, isAnimal, herdOf, bringOut } from '../content/castle.js';
import { zaehlen } from '../games/zaehlen.js';
import { spuren } from '../games/spuren.js';
import { wald } from '../games/wald.js';
import { musik } from '../games/musik.js';
import { createFips } from '../art/fips.js';
import { ponySvg, flagSvg, chestSvg } from '../art/things.js';
import { handSvg } from '../art/hand.js';
import { giftThumb, growThumb, fitThumbs } from './castle.js';
import { giftArt } from '../art/castle.js';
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
  preload(tasks.flatMap(t => game.texts(t)).concat(T.praise, T.retry, T.hint, T.ack, T.round_done, T.chest_pick));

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
  // Fips noch einmal fragen: Die Frage hat das Kind schon gehört – währenddessen darf es antworten.
  fips.onTap(() => {
    if (area.classList.contains('listening')) return;
    if (task && !task.over) fips.say(task.prompt);
    else if (!task) fips.say(T.chest_pick);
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

  /* ---------- Zuhören: erst fragt Fips, dann kommen die Antworten ---------- */
  // Solange Fips eine Aufgabe ansagt, ist noch nichts zum Antippen da: Antworten und Dinge zum Zählen, Ziehen oder
  // Umdrehen erscheinen erst, wenn er fertig ist (.task.asking, CSS). So tippt kein Kind auf etwas, das nicht reagiert.
  // Was Fips dabei zeigen muss (Glocken, Trommel, Malfläche), bleibt zu sehen; Antippen zählt dort erst danach.
  let listenId = 0;
  function listen(promise) {
    const id = ++listenId;
    area.classList.add('listening');
    clearTimeout(idleTimer);
    return withTimeout(Promise.resolve(promise), 15000).then(() => {
      if (id !== listenId || !alive) return;
      area.classList.remove('listening');
      const t = area.querySelector('.task');
      if (t && !t.classList.contains('asking')) replay(t, 'wake');
      resetIdle();
      // Erst wenn die Station nicht gleich weiterspricht (Bilder nennen, vorlesen …), ist die Ansage zu Ende.
      setTimeout(() => {
        if (!alive || area.classList.contains('listening')) return;
        reveal();
      }, 0);
    });
  }
  function reveal() {
    const t = area.querySelector('.task.asking');
    if (t) t.classList.remove('asking');
    // Erst die liegenden Finger übernehmen (solange alles in voller Größe dasteht), dann hüpfen die Dinge herein –
    // das, was ein Finger schon hält, nicht.
    const grabbed = adoptHeld();
    if (t) popIn([...t.querySelectorAll(ASK_HIDDEN)].filter(n => !n.classList.contains('shown') && !n.closest('[hidden]') && !grabbed.some(g => n.contains(g))));
  }
  const NUDGE = 'button, .item, .gem, .pic-item, .card, .side, .mem-card, .apple, .flag-choice, .seq-card, .drum, .bell';
  // Wer schon während der Ansage den Finger auflegt, geht nicht leer aus: Liegt der Finger noch, wenn Fips fertig
  // ist, und ist darunter jetzt ein Ding zum Ziehen oder die Malfläche, beginnt dort das Ziehen oder Malen.
  // Ziehen und Malen kennzeichnen ihre Fläche mit data-gesture (drag.js, pen.js).
  const held = new Map();   // pointerId -> { target, last }
  const onGesture = node => { const g = gestureAt(node); return !!g && area.contains(g); };
  area.addEventListener('pointerdown', e => {
    if (!area.classList.contains('listening')) return;
    e.stopPropagation();
    e.preventDefault();
    const n = e.target.closest(NUDGE);
    if (n && area.contains(n)) { sfx('tap'); replay(n, 'nudge'); }
    held.set(e.pointerId, { target: e.target, last: e });
  }, true);
  area.addEventListener('pointermove', e => { const k = held.get(e.pointerId); if (k) k.last = e; }, true);
  ['pointerup', 'pointercancel'].forEach(ev => area.addEventListener(ev, e => held.delete(e.pointerId), true));
  function adoptHeld() {
    const grabbed = [];
    for (const [pointerId, { last: l }] of [...held]) {
      held.delete(pointerId);
      // Was liegt JETZT unter dem Finger? (Das Ding ist vielleicht eben erst erschienen.)
      const target = document.elementFromPoint(l.clientX, l.clientY);
      if (!target || !area.contains(target) || !onGesture(target)) continue;
      grabbed.push(target);
      target.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true, cancelable: true, composed: true, pointerId, pointerType: l.pointerType, isPrimary: l.isPrimary,
        clientX: l.clientX, clientY: l.clientY, screenX: l.screenX, screenY: l.screenY,
        width: l.width, height: l.height, pressure: l.pressure || 0.5, button: 0, buttons: 1,
      }));
    }
    return grabbed;
  }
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
    if (idleStage === 1) fips.say(task.prompt);   // noch einmal fragen – Antworten bleiben antippbar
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
    const pts = t.demo ? pointsOf(t.demo) : [];
    if (pts.length > 1 && !t.demoHover) runDemo(pts); else pointAt(t.answer);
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
    if (!visible(node)) return;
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
  /** Ist ein Ziel wirklich zu sehen (nicht versteckt, nicht oben in der Kopfleiste)? */
  const topLimit = () => el.querySelector('.round-top').getBoundingClientRect().bottom;
  const visible = n => n && n.isConnected && n.getClientRects().length > 0 && !n.closest('[hidden]') && centre(n).y > topLimit();
  const pointsOf = points => {
    let list;
    try { list = typeof points === 'function' ? points() : points; } catch { list = null; }
    if (!list || !list.length) return [];
    if (list.some(p => p instanceof Element && !visible(p))) return [];
    return list.map(p => (p instanceof Element ? centre(p) : p)).filter(p => p && p.y > topLimit());
  };
  /** Macht die Geste vor: antippen (ein Punkt), ziehen (mehrere Punkte) – zweimal. hover: nur zeigen, wo man tippt, ohne zu drücken. */
  async function runDemo(points, { hover = false } = {}) {
    const pts = pointsOf(points);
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
      if (!hover) hand.classList.add('press');
      await wait(300);
      for (let k = 1; k < pts.length && ok(); k++) {
        const d = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
        const ms = Math.max(60, Math.min(900, d * 2.2));
        hand.style.transition = `left ${ms}ms linear, top ${ms}ms linear`;
        placeHand(pts[k].x, pts[k].y);
        await wait(ms);
      }
      if (!ok()) return;
      if (pts.length === 1 && !hover) { await wait(250); hand.classList.remove('press'); await wait(250); hand.classList.add('press'); await wait(250); }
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
      /** Ein selbst gemaltes Bild kommt in die Galerie der Burg. */
      keepDrawing(d) { addDrawing({ ...d, date: Date.now() }); },
      /** Die richtige Antwort; teach: was Fips vorher zeigt, damit die Hilfe etwas beibringt. */
      setAnswer(node, { teach } = {}) { if (task) { task.answer = node; if (teach) task.teach = teach; } },
      /** Was die Hand beim ersten Besuch vormacht: Elemente oder Punkte (oder eine Funktion dafür). */
      setDemo(points, { hover = false } = {}) { if (task) { task.demo = points; task.demoHover = hover; } },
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
    const wrap = h('<div class="task asking"></div>');
    area.appendChild(wrap);
    const t = tasks[i];
    if (window.__test) { window.__t = t; window.__tn = (window.__tn || 0) + 1; }   // nur für die automatischen Durchspiel-Tests
    task = { prompt: game.prompt(t), wrongs: 0, helped: false, idleHelp: false, demoed: false, answer: null, demo: null, teach: null, over: false, showing: false };
    idleStage = 0;
    // Manche Stationen sagen die Aufgabe nur einmal (Gartenkonzert: danach zählt die Musik, nicht Fips).
    const ready = listen(game.quiet && game.quiet(t) ? Promise.resolve() : fips.say(task.prompt));
    game.mount(wrap, t, makeApi(ready));
    // Beim ersten Besuch macht die Hand einmal vor, wie es geht.
    if (firstVisit && i === 0) {
      const mine = task;
      ready.then(async () => {
        // Warten, bis das Ziel zu sehen ist (bei „Einer kommt dazu" erscheinen die Karten erst später)
        for (let k = 0; k < 60; k++) {
          if (mine !== task || mine.over || !alive) return;
          if (!area.classList.contains('listening') && (mine.demo ? pointsOf(mine.demo).length : visible(mine.answer))) break;
          await wait(300);
        }
        await wait(300);
        if (mine !== task || mine.over || !alive) return;
        if (mine.demo && Array.isArray(mine.demo) && !mine.demo.length) return;   // Station macht selbst vor (Silben, Echo)
        if (mine.demo && pointsOf(mine.demo).length > 1 && !mine.demoHover) { mine.demoed = true; runDemo(mine.demo); return; }
        // Antippen: Die Hand fährt über alle Antworten, ohne eine zu verraten
        const options = [...area.querySelectorAll('.choice, .gem.choice, .seq-card, .size-item, .side, .flag-choice')].filter(visible);
        if (options.length > 1) runDemo(options, { hover: true });
        else if (mine.answer) { mine.demoed = true; runDemo([mine.answer]); }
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
    // Viel Hilfe gebraucht: Die Station kommt bald wieder dran (auf der Karte und im Ort vorgeschlagen) – ohne Kommentar.
    setPractice(station.id, helped >= 3);
    const today = roundsToday(station.id);
    const first = recordRound(station.id, place);
    const state = getState();
    const special = first ? firstGift(place, state.owned) : null;
    // Was es am Ende gibt: Wächst gerade ein Geschenk, wächst es ein Stück (Truhe erst, wenn es fertig ist –
    // so kommt etwa alle drei Runden ein neues Ding in die Burg). Beim ersten Besuch eines Ortes immer die Truhe.
    // Ist alles gesammelt (Edelsteine), kommt die Truhe etwa in zwei von drei Runden, nie zweimal hintereinander nicht.
    const offer = special ? [special] : offerGifts(state.owned, 3);
    const growing = !special && state.growing ? giftById(state.growing.id) : null;
    const chestNow = !!special || (!growing && (offer[0] !== GEM || (state.noChest || 0) >= 1 || Math.random() < 0.65));
    state.noChest = chestNow || growing ? 0 : (state.noChest || 0) + 1;
    save();
    let grownTo = 0;
    if (growing) {
      grownTo = growGift(STAGES);
      // Ein Tier ist groß: Es kommt nach draußen (ist der Stall voll, geht ein anderes hinein).
      if (grownTo === STAGES && isAnimal(growing.id)) { const st = getState(); setHerd(bringOut(herdOf(st.owned, st.growing, st.herd), growing.id)); }
    }
    pony.style.left = '100%';

    area.innerHTML = `<div class="chest-stage">
      ${chestNow ? `<div class="big-chest">${chestSvg()}</div><div class="gifts"></div>` : growing ? `<div class="grow-window">${growThumb(growing.id, grownTo - 1)}</div>` : `<div class="goal-pony">${ponySvg()}</div>`}
      <div class="result-actions" hidden>
        <button class="round-btn big castle-go" aria-label="Zur Burg">${ICON.castle}</button>
        <button class="round-btn big again" aria-label="Noch mal">${ICON.again}</button>
        <button class="round-btn big cont" aria-label="Weiter">${ICON.steps}</button>
      </div>
    </div>`;
    const actions = area.querySelector('.result-actions');
    let picked = null;
    let autoTimer = 0, pickTimer = 0;
    const toCastle = () => go('castle', { from: { name: 'place', params: { place } }, highlight: growing ? growing.id : picked && picked !== GEM ? picked.id : null, afterRound: true });
    const showActions = async () => {
      actions.hidden = false;
      replay(actions, 'pop');
      // Die Burg ist der Vorschlag: sie pulsiert. Fips nennt die drei Wege, jeder Knopf leuchtet kurz auf.
      const btns = [...actions.querySelectorAll('button')];
      btns[0].classList.add('suggest');
      btns.forEach((b, k) => setTimeout(() => { if (alive) replay(b, 'blink-once'); }, 300 + k * 900));
      await fips.say(T.chest_next);
      if (!alive) return;
      autoTimer = setTimeout(() => { if (alive) { sfx('pop'); toCastle(); } }, AUTO_CASTLE_MS);
    };
    actions.querySelector('.castle-go').addEventListener('click', () => { clearTimeout(autoTimer); sfx('pop'); toCastle(); });
    actions.querySelector('.again').addEventListener('click', () => { clearTimeout(autoTimer); sfx('tap'); go('round', { place, idx }); });
    actions.querySelector('.cont').addEventListener('click', () => { clearTimeout(autoTimer); sfx('tap'); go('place', { place }); });
    sfx('fanfare');
    confetti();
    fips.cheer();

    if (growing) {
      // Erst wie es war, dann wächst es (mit Funkeln und seinem Klang).
      const win = area.querySelector('.grow-window');
      fitThumbs(win);
      await wait(1100);
      if (!alive) return;
      win.querySelector('.grow-now').innerHTML = giftArt(growing.id, grownTo);
      win.classList.add('grown');
      sfx(growing.sound);
      burst(win, { n: 18, spread: 160 });
      await fips.say(today >= MAX_TODAY ? [growText(growing, grownTo), T.chest_one] : growText(growing, grownTo));
      if (alive) showActions();
      return;
    }
    if (!chestNow) {
      await fips.say(T.round_done);
      if (alive) showActions();
      return;
    }
    const chest = area.querySelector('.big-chest');
    const giftsEl = area.querySelector('.gifts');
    await wait(700);
    if (!alive) return;
    sfx('chest');
    chest.querySelector('.chest-svg').classList.add('open');
    await wait(450);
    if (!alive) return;
    giftsEl.innerHTML = offer.map((g, k) => `<button class="gift-card" data-k="${k}" style="--k:${k}">${g === GEM ? '' : giftThumb(g.id)}</button>`).join('');
    if (offer[0] === GEM) giftsEl.firstElementChild.innerHTML = giftThumb('edelstein');
    fitThumbs(giftsEl);
    fips.say(special ? T.chest_first : T.chest);
    // Wählt das Kind nichts aus: Fips erinnert, und die Geschenke hüpfen nacheinander (keins ist „das richtige").
    const remind = () => {
      pickTimer = setTimeout(() => {
        if (!alive || picked) return;
        fips.say(T.chest_pick);
        giftsEl.querySelectorAll('.gift-card').forEach((c, k) => setTimeout(() => { if (alive && !picked) replay(c, 'anim-hop'); }, 400 + k * 450));
        remind();
      }, 10000);
    };
    remind();

    giftsEl.addEventListener('click', async e => {
      const card = e.target.closest('.gift-card');
      if (!card || picked) return;
      clearTimeout(pickTimer);
      picked = offer[Number(card.dataset.k)];
      sfx('sparkle');
      burst(card);
      giftsEl.querySelectorAll('.gift-card').forEach(c => { if (c !== card) c.classList.add('away'); });
      card.classList.add('chosen');
      // Neue Geschenke kommen klein an und wachsen mit den nächsten Runden (die vom ersten Besuch sind gleich fertig).
      if (picked === GEM) addGem(); else ownGift(picked.id, !!picked.grow);
      const more = !special && today >= MAX_TODAY;
      const said = picked === GEM ? (more ? gemMore() : T.gem) : more ? giftMore(picked) : picked.grow ? [giftText(picked), growText(picked, 1)] : giftText(picked);
      await fips.say(said);
      if (alive) showActions();
    });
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
