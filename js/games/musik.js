// Musikgarten: hören und mitspielen. Jedes Antippen klingt, Fips spielt mit, Ansagen sind kurz.
//   Gartenkonzert      – frei spielen (Baumstumpf, Glockenblumen, Frosch, Vogel); Fips tanzt im Takt des Kindes
//   Schnecke oder Hase? – eine Melodie langsam oder schnell
//   Vogel oder Frosch?  – hoch oder tief; ganz oben (Stufe 4): geht die Melodie rauf oder runter?
//   Trommel-Echo       – Fips trommelt einen kleinen Rhythmus, das Kind trommelt ihn nach (bewertet wird das Muster)
//   Glocken-Echo       – Fips spielt Töne vor, das Kind spielt sie nach
//   Wörter trommeln    – erst mit Fips zusammen, dann allein; als Erstes der eigene Name
//   Reim-Verse (Groß)  – ein kleiner Vers, das letzte Wort fehlt: Welches Bild reimt sich?
// „Wie fängt es an?" (Anfangslaute) gehört jetzt zu den Buchstaben (Station schreib-anlaut), läuft aber hier.
// Keine Buchstaben: Alles läuft über Bilder, Klänge und das, was Fips sagt.
// Stufen 0, 1 = Klein (etwa 3 Jahre), 2, 3 = Groß (etwa 4–5 Jahre).
import { pick, shuffle, wait, replay } from '../engine/util.js';
import { sfx, playNotes } from '../engine/audio.js';
import { settings, leastSeenFirst, markSeen } from '../engine/storage.js';
import { T, VERSES } from '../content/texts.js';
import { WORDS, RHYMES, NEAR, SOUNDS, SOUND_CONFUSE, SYL_WORDS, soundOf, nameSyllables } from '../content/words.js';
import { picSvg } from '../art/wald.js';
import { gardenSvg, bellFlowerSvg, stumpSvg, contourSvg } from '../art/garden.js';
import { fitThumbs } from '../screens/castle.js';

const TASKS = 5;
const PICTURED = Object.keys(WORDS);
const rhymesWith = id => (RHYMES.find(p => p.includes(id)) || []).find(x => x !== id);
const confusable = (a, b) => SOUND_CONFUSE.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

/** Fünf Antworten aus zweien: jede mindestens zweimal, nie dreimal dieselbe hintereinander. */
function balanced(a, b) {
  for (;;) {
    const list = Array.from({ length: TASKS }, () => (Math.random() < 0.5 ? a : b));
    const n = list.filter(x => x === a).length;
    if (n < 2 || n > TASKS - 2) continue;
    if (list.some((x, k) => k >= 2 && x === list[k - 1] && x === list[k - 2])) continue;
    return list;
  }
}

// Kleine Melodien aus der Fünftonleiter (Halbtöne über dem Grundton) – klingen immer freundlich.
const PENTA = [0, 2, 4, 7, 9, 12];
function motif(len = 4, span = 5) {
  for (;;) {
    let k = Math.floor(Math.random() * 3);
    const out = [k];
    while (out.length < len) {
      k = Math.max(0, Math.min(span, k + pick([-2, -1, 1, 1, 2])));
      out.push(k);
    }
    if (new Set(out).size >= 3) return out.map(i => PENTA[i]);
  }
}
/** Melodie als Töne für playNotes: so oft wiederholt, dass sie etwa `total` Sekunden dauert. */
const tune = (m, base, ioi, total = 3) => {
  const n = Math.max(m.length, Math.round(total / ioi));
  return Array.from({ length: n }, (_, k) => ({ m: base + m[k % m.length], t: k * ioi, d: Math.min(0.5, ioi * 0.9) }));
};

/* ---------- Aufgaben ---------- */

function makeTasks({ kind, name }, step) {
  return MAKE[kind](step, { name });
}

// Sekunden je Ton: langsam (Schnecke) und schnell (Hase). Höhere Stufe: näher beieinander.
const TEMPO = [[0.8, 0.2], [0.7, 0.23], [0.62, 0.26], [0.56, 0.29]];
// Grundton tief (Frosch) und hoch (Vogel) als MIDI-Nummer. Höhere Stufe: näher beieinander.
const RANGE = [[45, 86], [52, 79], [55, 74]];
// Trommel-Echo: Abstände zwischen den Schlägen (1 = ein Schlag, 0,5 = zwei schnelle, 2 = lange Pause).
const RHY = [
  [[1], [1, 1], [1, 1, 1], [1, 1, 1, 1]],
  [[2, 1], [1, 2], [1, 1, 2], [1, 2, 1], [2, 1, 1], [1, 1, 1, 2], [2, 1, 1, 1]],
  [[1, 0.5, 0.5], [0.5, 0.5, 1], [1, 1, 0.5, 0.5], [0.5, 0.5, 1, 1], [1, 0.5, 0.5, 1], [0.5, 0.5, 2], [2, 0.5, 0.5], [0.5, 1, 0.5]],
  [[0.5, 0.5, 1, 0.5, 0.5], [1, 0.5, 0.5, 1, 1], [1, 1, 0.5, 0.5, 1], [0.5, 0.5, 0.5, 0.5, 1], [1, 0.5, 0.5, 0.5, 0.5],
    [2, 1, 0.5, 0.5], [0.5, 0.5, 1, 2], [1, 2, 0.5, 0.5], [0.5, 0.5, 2, 1], [1, 0.5, 0.5, 2]],
];
// Silben je Runde: gemischt, damit „immer zweimal trommeln" nicht klappt
const SYL_MIX = [[1, 1, 2, 2, 2], [1, 2, 2, 3, 1], [1, 2, 3, 3, 2], [1, 2, 3, 4, 3]];

const MAKE = {
  // Freies Spielen: fünf Fähnchen, jedes nach ein paar Sekunden Musik. Alle Aufgaben teilen sich die Bühne.
  konzert(step) {
    const stage = {};
    // Die Bühne nicht aufzählbar: Die Aufgabe bleibt einfache Daten (Tests lesen sie aus).
    return Array.from({ length: TASKS }, (_, k) => Object.defineProperty({ kind: 'konzert', step, k }, 'stage', { value: stage }));
  },
  tempo(step) {
    const [slow, fast] = TEMPO[step];
    return balanced('schnecke', 'hase').map((a, k) => ({ kind: 'tempo', step, intro: k === 0, answer: a, ioi: a === 'hase' ? fast : slow, slow, fast, motif: motif() }));
  },
  hoch(step) {
    if (step >= 3) {
      // Rauf oder runter: Tonleiter-Schritte, vier oder fünf Töne, Anfang mal höher, mal tiefer
      const SCALE = [0, 2, 4, 5, 7];
      return balanced('rauf', 'runter').map((a, k) => {
        const len = pick([4, 5]), base = 60 + pick([0, 2, 5, 7]);
        const steps = SCALE.slice(0, len);
        return { kind: 'hoch', step, intro: k === 0, answer: a, contour: true, notes: (a === 'rauf' ? steps : steps.slice().reverse()).map(s => base + s) };
      });
    }
    const [low, high] = RANGE[step];
    return balanced('vogel', 'frosch').map((a, k) => {
      const m = motif(pick([4, 5]), 4);
      return { kind: 'hoch', step, intro: k === 0, answer: a, notes: m.map(s => (a === 'vogel' ? high : low) + s), low, high };
    });
  },
  rhythmus(step) {
    const pool = shuffle(RHY[step].slice());
    return Array.from({ length: TASKS }, (_, k) => ({ kind: 'rhythmus', step, gaps: pool[k % pool.length], beat: pick([0.65, 0.75]) }));
  },
  // Wörter trommeln: Jede Runde beginnt mit dem eigenen Namen (wenn die Eltern ihn eingetragen haben), sonst mit einem
  // zweisilbigen Wort zum Mitmachen. Klein trommelt jedes Wort erst mit Fips zusammen, Groß nur das erste.
  silben(step, { name } = {}) {
    const bySyl = n => leastSeenFirst(SYL_WORDS.filter(id => WORDS[id].syl.length === n), id => 'silben:' + id);
    const used = new Set();
    const list = SYL_MIX[step].map(n => {
      const id = bySyl(n).find(x => !used.has(x)) || bySyl(2).find(x => !used.has(x));
      used.add(id);
      return id;
    });
    const first = list.findIndex(id => WORDS[id].syl.length === 2);
    const ordered = [list[first], ...shuffle(list.filter((_, k) => k !== first))];
    const tasks = ordered.map((id, i) => ({ kind: 'silben', step, id, syl: WORDS[id].syl, n: WORDS[id].syl.length, demo: i === 0 }));
    const own = (name ?? settings().name ?? '').trim();
    const syl = own ? nameSyllables(own) : [];
    if (syl.length >= 1 && syl.length <= 4) tasks[0] = { kind: 'silben', step, name: own, syl, n: syl.length, demo: true };
    return tasks;
  },
  // Reim-Verse (ab Groß): Fips spricht einen Vers, das letzte Wort fehlt. Oben das Bild aus dem Vers, darunter 3–4 Bilder.
  // Keine Fast-Reime als falsche Antwort (Kanne – Fahne, Mund – Mond).
  reime(step) {
    const targets = leastSeenFirst(Object.keys(VERSES), id => 'reim:' + id).slice(0, TASKS);
    const n = step >= 3 ? 4 : 3;
    return targets.map(id => {
      const right = rhymesWith(id);
      const near = new Set([...(NEAR[id] || []), ...(NEAR[right] || [])]);
      let others = PICTURED.filter(x => x !== id && x !== right && !near.has(x) && !RHYMES.some(p => p.includes(x) && p.includes(id)));
      // Stufe 4: Ablenker, die gleich ANFANGEN (Haus – Hund), damit man auf das Ende hört.
      if (step >= 3) { const same = others.filter(x => soundOf(x) && soundOf(x) === soundOf(id)); others = [...shuffle(same), ...shuffle(others.filter(x => !same.includes(x)))]; }
      else others = shuffle(others);
      return { kind: 'reime', step, id, right, options: shuffle([right, ...others.slice(0, n - 1)]) };
    });
  },
  // Anfangslaut (ab Groß, Station im Schreibturm): „Was fängt so an wie Mond?" Nie Laute, die man leicht verwechselt (F/W, M/N, T/D …).
  anlaut(step) {
    const groups = Object.entries(SOUNDS).filter(([, ids]) => ids.length > 1);
    const targets = leastSeenFirst(groups.flatMap(([, ids]) => ids), id => 'anlaut:' + id).slice(0, TASKS);
    const n = step >= 3 ? 4 : 3;
    return targets.map(id => {
      const s = soundOf(id);
      const right = pick(SOUNDS[s].filter(x => x !== id));
      // Der Wal sieht aus wie ein Fisch: nie zusammen mit F-Wörtern
      const others = shuffle(PICTURED.filter(x => {
        const sx = soundOf(x);
        if (!sx || sx === s || confusable(sx, s)) return false;
        if ((id === 'wal' || right === 'wal') && sx === 'f') return false;
        return true;
      }));
      const picked = [];
      for (const x of others) if (picked.length < n - 1 && !picked.some(p => soundOf(p) === soundOf(x) || confusable(soundOf(p), soundOf(x)))) picked.push(x);
      return { kind: 'anlaut', step, id, right, options: shuffle([right, ...picked]) };
    });
  },
  // Glocken-Echo: Fips spielt vor, das Kind spielt nach. Klein drei Glocken, zwei bis drei Töne; Groß vier Glocken, bis zu fünf.
  echo(step) {
    const bells = step >= 2 ? 4 : 3;
    const len = [2, 3, 4, 5][step];
    const out = [];
    for (let i = 0; i < TASKS; i++) {
      const l = Math.max(2, len - (i < 2 ? 1 : 0));
      let seq;
      // nicht nur eine Glocke, und nie dieselbe Folge wie gerade eben
      do seq = Array.from({ length: l }, () => Math.floor(Math.random() * bells));
      while (seq.every(x => x === seq[0]) || (out.length && out[out.length - 1].seq.join() === seq.join()));
      out.push({ kind: 'echo', step, bells, seq });
    }
    return out;
  },
};

function prompt(t) {
  switch (t.kind) {
    case 'konzert': return T.konzert;
    case 'tempo': return T.tempo;
    case 'hoch': return t.contour ? T.rauf : T.hoch;
    case 'rhythmus': return T.rhythmus;
    case 'silben': return t.name ? T.silben_name : T.wort(t.id);
    case 'reime': return VERSES[t.id];
    case 'anlaut': return T.anlaut(t.id);
    case 'echo': return T.echo;
    default: return '';
  }
}

/** Fips wartet, bis ein Klang ganz gespielt ist. Ohne Ton (stumm, Test) dauert es trotzdem so lange. */
async function sounding(notes, source, api) {
  const len = playNotes(notes) || (notes.length ? notes[notes.length - 1].t + 0.5 : 0);
  if (source) notes.forEach(n => setTimeout(() => { if (api.alive()) replay(source, 'ring'); }, (0.06 + n.t) * 1000));
  await wait(len * 1000 + 250);
}

/* ---------- Gartenkonzert ---------- */

const FLAG_MS = 8000;     // so lange Musik (mit Pausen unter 1,5 s) bis zum nächsten Fähnchen
const NOTE_COLORS = ['#e8504f', '#ffd23f', '#4aa3ff', '#5cc96b', '#b98cff'];

function mountKonzert(root, t, api) {
  const s = t.stage;
  s.api = api;
  if (!s.el) {
    const el = document.createElement('div');
    el.className = 'konzert';
    el.innerHTML = `<button class="instr frog" data-s="frog" aria-label="Frosch">${gardenSvg('frosch')}</button>
      <div class="flowers">${[0, 1, 2, 3].map(k => `<button class="instr flower f${k}" data-s="bell${k}" aria-label="Glockenblume">${bellFlowerSvg(['#e8504f', '#ffd23f', '#4aa3ff', '#b98cff'][k])}</button>`).join('')}</div>
      <button class="instr bird" data-s="bird" aria-label="Vogel">${gardenSvg('vogel')}</button>
      <button class="instr stump" data-s="stump" aria-label="Baumstumpf">${stumpSvg()}</button>`;
    s.el = el;
    s.active = 0; s.taps = 0; s.last = 0; s.times = []; s.danced = false; s.color = 0;
    el.addEventListener('click', e => {
      const b = e.target.closest('.instr');
      if (!b) return;
      sfx(b.dataset.s);
      replay(b, 'play');
      // Eine Note fliegt auf
      const r = b.getBoundingClientRect(), box = el.getBoundingClientRect();
      const note = document.createElement('span');
      note.className = 'float-note';
      note.style.left = `${r.left - box.left + r.width / 2}px`;
      note.style.top = `${r.top - box.top}px`;
      note.style.color = NOTE_COLORS[s.color++ % NOTE_COLORS.length];
      note.innerHTML = '<svg viewBox="0 0 40 50" aria-hidden="true"><ellipse cx="13" cy="38" rx="11" ry="8" fill="currentColor" stroke="#3d2b4a" stroke-width="3" transform="rotate(-20 13 38)"/><path d="M23 36 V6 Q32 12 36 20" fill="none" stroke="#3d2b4a" stroke-width="4" stroke-linecap="round"/></svg>';
      el.appendChild(note);
      setTimeout(() => note.remove(), 1300);
      dance(s);
      // Fähnchen: nach FLAG_MS Musik (Pausen über 1,5 s zählen nicht mit)
      const now = performance.now();
      if (s.last && now - s.last < 1500) s.active += now - s.last;
      s.last = now;
      s.taps++;
      s.api.progress();
      if (s.active >= FLAG_MS && s.taps >= 6) { s.active = 0; s.taps = 0; s.api.done(); }
    });
  }
  root.appendChild(s.el);
  api.setAnswer(s.el.querySelector('.flower.f1'));
}

/** Fips wippt bei jedem Ton; trommelt das Kind gleichmäßig, tanzt er in seinem Takt. */
function dance(s) {
  const fips = s.api.fips.el;
  replay(fips, 'bop');
  const now = performance.now();
  s.times = [...s.times.filter(x => now - x < 6000), now].slice(-5);
  clearTimeout(s.stopDance);
  if (s.times.length >= 5) {
    const gaps = s.times.slice(1).map((x, k) => x - s.times[k]);
    const lo = Math.min(...gaps), hi = Math.max(...gaps);
    if (lo >= 280 && hi <= 1100 && hi / lo <= 1.35) {
      const beat = gaps.reduce((a, b) => a + b) / gaps.length;
      fips.style.setProperty('--beat', `${Math.round(beat)}ms`);
      fips.classList.add('dancing');
      if (!s.danced) { s.danced = true; s.api.say(T.konzert_tanz); }
      s.stopDance = setTimeout(() => fips.classList.remove('dancing'), beat * 2.5);
      return;
    }
  }
  s.stopDance = setTimeout(() => fips.classList.remove('dancing'), 1500);
}

/* ---------- Schnecke oder Hase? Vogel oder Frosch? ---------- */

function mountListen(root, t, api) {
  const tempo = t.kind === 'tempo';
  const animals = tempo ? ['schnecke', 'hase'] : t.contour ? ['rauf', 'runter'] : ['frosch', 'vogel'];
  const art = a => (a === 'rauf' || a === 'runter' ? contourSvg(a === 'rauf') : gardenSvg(a));
  root.innerHTML = `<div class="listen-wrap">
    <div class="sound-src">${bellFlowerSvg('#b98cff')}</div>
    <div class="choices n2">${animals.map(a => `<button class="choice card pic-card" data-a="${a}" aria-label="${a}">${art(a)}</button>`).join('')}</div>
  </div>`;
  const wrap = root.querySelector('.listen-wrap');
  const src = root.querySelector('.sound-src');
  const cards = [...root.querySelectorAll('.choice')];
  const card = a => cards.find(c => c.dataset.a === a);
  // Die Melodie der Aufgabe – und wie sie für jede Antwort klingen würde (für die Vorstellung am Anfang)
  const notesFor = a => {
    if (tempo) return tune(t.motif, 67, a === 'hase' ? t.fast : t.slow);
    if (t.contour) return (a === t.answer ? t.notes : t.notes.slice().reverse()).map((m, k) => ({ m, t: k * 0.5, d: 0.45 }));
    const shift = (a === 'vogel' ? t.high : t.low) - (t.answer === 'vogel' ? t.high : t.low);
    return t.notes.map((m, k) => ({ m: m + shift, t: k * 0.45, d: 0.4 }));
  };
  const task = notesFor(t.answer);
  let playId = 0;
  const play = async (notes = task) => {
    const id = ++playId;
    wrap.classList.add('playing');
    await sounding(notes, src, api);
    if (id === playId) wrap.classList.remove('playing');
  };
  const INTRO = tempo ? { schnecke: T.tempo_schnecke, hase: T.tempo_hase } : t.contour ? { rauf: T.rauf_rauf, runter: T.rauf_runter } : { vogel: T.hoch_vogel, frosch: T.hoch_frosch };
  const order = tempo ? ['schnecke', 'hase'] : t.contour ? ['rauf', 'runter'] : ['vogel', 'frosch'];
  // Vorstellung: jede Antwort erscheint, Fips sagt, wie sie klingt, und spielt es vor.
  const intro = async () => {
    for (const a of order) {
      if (!api.alive()) return;
      const c = card(a);
      if (!c.classList.contains('shown')) { c.classList.add('shown'); replay(c, 'pop-in'); }
      c.classList.add('help-count');
      await api.say(INTRO[a]);
      await play(notesFor(a));
      c.classList.remove('help-count');
    }
    await api.say(T.silben_vor);   // „Hör zu!"
  };
  api.setAnswer(card(t.answer), { teach: async () => { await api.say(INTRO[t.answer]); await play(); } });
  api.ready.then(async () => {
    if (!api.alive()) return;
    if (t.intro) await api.listen(intro());
    if (!api.alive()) return;
    await api.listen(play());
  });
  let misses = 0;
  root.querySelector('.choices').addEventListener('click', async e => {
    const c = e.target.closest('.choice');
    if (!c || root.classList.contains('solved')) return;
    if (c.dataset.a === t.answer) {
      root.classList.add('solved');
      const done = tempo ? T.tempo_done : t.contour ? T.rauf_done : T.hoch_done;
      api.correct({ target: c, say: done[t.answer], keep: true }).then(() => api.done());
      return;
    }
    misses++;
    api.wrong({ target: c, say: T.echo_nochmal });
    // Beim zweiten Fehler spielt die Hilfe (teach) vor – dann hier nicht noch einmal.
    if (misses >= 2) return;
    await wait(1400);
    if (api.alive() && !root.classList.contains('solved')) await api.listen(play());
  });
}

/* ---------- Trommel-Echo ---------- */

/** Passt das getrommelte Muster? gaps: Soll-Abstände (1, 0,5, 2), got: Abstände des Kindes in ms. */
export function rhythmOk(gaps, got, step) {
  if (got.length !== gaps.length) return false;
  if (!got.length) return true;
  if (gaps.every(g => g === gaps[0])) return step === 0 || Math.max(...got) / Math.min(...got) <= 2.2;   // gleichmäßig genug
  const unit = got.reduce((a, b) => a + b) / gaps.reduce((a, b) => a + b);
  for (let i = 0; i < gaps.length; i++) {
    const r = got[i] / (gaps[i] * unit);
    if (r < 0.5 || r > 2) return false;
    // Kurze Abstände kürzer als lange – Tempo und Genauigkeit sind egal, das Muster zählt.
    for (let j = 0; j < gaps.length; j++) if (gaps[i] < gaps[j] && !(got[i] * 1.2 < got[j])) return false;
  }
  return true;
}

function mountRhythmus(root, t, api) {
  const at = [0];
  t.gaps.forEach(g => at.push(at[at.length - 1] + g));
  const total = at[at.length - 1] || 1;
  root.innerHTML = `<div class="rhy-wrap wait">
    <div class="rhy-dots">${at.map(x => `<i style="left:${at.length === 1 ? 50 : 6 + (x / total) * 88}%"></i>`).join('')}</div>
    <button class="drum stump-drum" aria-label="Trommel">${stumpSvg()}</button>
  </div>`;
  const wrap = root.querySelector('.rhy-wrap');
  const drum = root.querySelector('.drum');
  const dots = [...root.querySelectorAll('.rhy-dots i')];
  let hits = [], busy = true, solved = false, misses = 0, together = false, playId = 0, stall = 0;
  const hit = () => { sfx('stump'); replay(drum, 'hit'); };
  const clear = () => dots.forEach(d => d.classList.remove('on', 'glow', 'ok'));
  // Fips trommelt vor (der Baumstumpf ist dabei blass: jetzt nur zuhören)
  const play = async () => {
    const id = ++playId;
    busy = true;
    wrap.classList.add('wait');
    clear();
    await wait(350);
    for (let k = 0; k < at.length; k++) {
      if (!api.alive() || id !== playId) return;
      hit();
      dots[k].classList.add('on');
      if (k < at.length - 1) await wait(t.gaps[k] * t.beat * 1000);
    }
    await wait(600);
    if (id !== playId) return;
    clear();
  };
  const yourTurn = () => {
    hits = [];
    busy = false;
    wrap.classList.remove('wait');
    if (together) dots[0].classList.add('glow');
  };
  api.setAnswer(drum, { teach: async () => { await api.say(T.echo_nochmal); await play(); yourTurn(); } });
  api.setDemo([]);   // keine Zeige-Hand: Fips trommelt selbst vor
  api.ready.then(async () => {
    if (!api.alive()) return;
    await api.listen(play());
    if (!api.alive()) return;
    await api.prompt(T.echo_du);
    yourTurn();
  });
  const again = async say => {
    busy = true;
    wrap.classList.add('wait');
    await api.say(say);
    if (!api.alive() || solved) return;
    await api.listen(play());
    yourTurn();
  };
  drum.addEventListener('click', async () => {
    if (busy || solved) return;
    hit();
    const now = performance.now();
    hits.push(now);
    const k = hits.length - 1;
    dots[k].classList.remove('glow');
    dots[k].classList.add('on');
    if (together && dots[k + 1]) dots[k + 1].classList.add('glow');
    api.progress();
    clearTimeout(stall);
    if (hits.length < at.length) {
      // Hört das Kind mittendrin auf: Fips trommelt es noch einmal vor (kein Fehler).
      stall = setTimeout(() => { if (!solved && hits.length && hits.length < at.length) again(T.echo_nochmal); }, 3000);
      return;
    }
    const got = hits.slice(1).map((x, j) => x - hits[j]);
    if (together || rhythmOk(t.gaps, got, t.step)) {
      solved = true;
      busy = true;
      dots.forEach(d => d.classList.add('ok'));
      api.correct({ target: wrap }).then(() => api.done());
      return;
    }
    // Daneben: noch einmal vorspielen. Nach drei Fehlversuchen trommeln beide zusammen: der nächste Punkt leuchtet.
    misses++;
    busy = true;
    if (misses >= 3 && !together) {
      together = true;
      api.help();
      again(T.echo_zusammen);
      return;
    }
    api.wrong({ target: drum, say: T.echo_nochmal });
    if (misses >= 2) return;   // die Hilfe (teach) spielt vor
    await wait(1400);
    if (!api.alive() || solved) return;
    await api.listen(play());
    yourTurn();
  });
}

/* ---------- Wörter trommeln ---------- */

const DRUM_SVG = `<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#3d2b4a" stroke-width="5" stroke-linejoin="round">
  <ellipse cx="60" cy="34" rx="50" ry="16" fill="#fff4dc"/><path d="M10 34 V80 Q60 106 110 80 V34" fill="#e8504f"/><path d="M10 34 Q60 52 110 34" fill="none"/>
  <path d="M24 44 L40 92 M60 50 V100 M96 44 L80 92" stroke="#ffd23f" stroke-width="5"/></g></svg>`;

function mountSilben(root, t, api) {
  const own = !!t.name;
  const caps = settings().nameCaps;
  const label = s => (caps ? s.toUpperCase() : s);
  root.innerHTML = `<div class="syl-wrap">
    ${own ? `<div class="syl-name card">${t.syl.map(s => `<span>${label(s)}</span>`).join('')}</div>` : `<div class="syl-pic card">${picSvg(t.id)}</div>`}
    <div class="syl-arcs"></div>
    <button class="drum" aria-label="Trommel">${DRUM_SVG}</button>
  </div>`;
  fitThumbs(root);
  const drum = root.querySelector('.drum');
  const arcs = root.querySelector('.syl-arcs');
  const parts = [...root.querySelectorAll('.syl-name span')];
  const guided = t.step <= 1;     // Klein: die Bögen stehen schon da, man sieht, wie oft
  const wrapEl = root.querySelector('.syl-wrap');
  let phase, taps = 0, timer = 0, solved = false, misses = 0;
  const setPhase = p => { phase = p; wrapEl.dataset.phase = p; };
  setPhase('wait');
  const hit = () => { sfx('drum'); replay(drum, 'hit'); };
  const arcHtml = cls => `<i class="arc ${cls}"></i>`;
  // Fips spricht Silbe für Silbe und trommelt bei jeder. Beim eigenen Namen spricht er ihn erst ganz
  // (die Silben eines Namens kann er nicht einzeln) und trommelt dann, während die Silben aufleuchten.
  const speakSyllables = async (keep = false) => {
    if (!keep) arcs.innerHTML = '';
    for (let k = 0; k < t.n; k++) {
      if (!api.alive()) return;
      hit();
      if (!keep) arcs.insertAdjacentHTML('beforeend', arcHtml('')); else arcs.children[k] && arcs.children[k].classList.add('lit');
      parts.forEach((p, j) => p.classList.toggle('on', j === k));
      if (own) await wait(650);
      else { await Promise.race([api.talk(t.syl[k]), wait(900)]); await wait(150); }
    }
    parts.forEach(p => p.classList.remove('on'));
  };
  // Zusammen: Fips trommelt das Wort, das Kind trommelt mit (zählt nicht, klingt aber).
  const together = async () => {
    setPhase('together');
    if (own) await api.talk(t.name);
    await api.say(T.silben_mit);
    if (!api.alive()) return;
    await wait(200);
    await speakSyllables();
    await wait(400);
  };
  // Allein: Klein sieht leere Bögen (so oft trommeln), Groß nicht.
  const alone = () => {
    taps = 0;
    arcs.innerHTML = guided ? Array.from({ length: t.n }, () => arcHtml('empty')).join('') : '';
    setPhase('alone');
  };
  const firstTogether = guided || t.demo;
  api.setAnswer(drum, { teach: async () => { await together(); alone(); } });
  api.setDemo([]);   // keine Zeige-Hand: Fips macht es selbst vor
  api.ready.then(async () => {
    if (!api.alive()) return;
    if (firstTogether) await together();
    if (!api.alive()) return;
    await api.prompt(T.echo_du);
    alone();
  });
  const right = async () => {
    solved = true;
    setPhase('done');
    if (!own) markSeen('silben:' + t.id);
    arcs.classList.add('done');
    await speakSyllables(true);
    api.correct({ target: arcs, say: T.getrommelt(t.n), keep: true }).then(() => api.done());
  };
  const wrong = async () => {
    setPhase('wait');
    misses++;
    setTimeout(() => { if (!solved) arcs.innerHTML = ''; }, 500);
    api.wrong({ target: drum, say: T.silben_zusammen });
    if (misses >= 2) return;   // die Hilfe (teach) trommelt zusammen
    await wait(1500);
    if (!api.alive() || solved) return;
    await together();
    if (!api.alive() || solved) return;
    await api.prompt(T.echo_du);
    alone();
  };
  drum.addEventListener('click', () => {
    hit();
    if (phase === 'together') { const a = arcs.lastElementChild; if (a) replay(a, 'pulse'); return; }
    if (phase !== 'alone' || solved) return;
    taps++;
    api.progress();
    clearTimeout(timer);
    if (guided) {
      const a = arcs.children[taps - 1];
      if (a) { a.classList.remove('empty'); a.classList.add('lit'); }
      // Klein: Sind alle Bögen voll, ist es geschafft – sofort, ohne Warten.
      if (taps >= t.n) { right(); return; }
      timer = setTimeout(() => { if (phase === 'alone' && taps < t.n) wrong(); }, 3000);
      return;
    }
    arcs.insertAdjacentHTML('beforeend', arcHtml('lit'));
    // Groß: Hört das Kind auf zu trommeln, wird nachgezählt.
    timer = setTimeout(() => { if (phase === 'alone') (taps === t.n ? right() : wrong()); }, 1600);
  });
}

/* ---------- Reim-Verse und Anfangslaute ---------- */

function mountPick(root, t, api) {
  root.innerHTML = `<div class="hear-wrap">
    <div class="hear-target card">${picSvg(t.id)}</div>
    <div class="choices n${t.options.length}">${t.options.map(id => `<button class="choice card pic-card" data-id="${id}">${picSvg(id)}</button>`).join('')}</div>
  </div>`;
  fitThumbs(root);
  const cards = [...root.querySelectorAll('.choice')];
  const right = cards.find(c => c.dataset.id === t.right);
  // Fips nennt die Bilder, damit jedes Kind dieselben Wörter im Kopf hat (Mütze oder Hut?).
  // Die Frage ist da schon gestellt: Wer die Antwort hört, darf gleich tippen – dann hört Fips auf aufzuzählen.
  let tapped = false;
  const nameAll = async (stopOnTap = true) => {
    for (const c of cards) {
      if (!api.alive() || (stopOnTap && tapped)) return;
      c.classList.add('help-count');
      await Promise.race([api.talk(T.wort(c.dataset.id)), wait(1400)]);
      c.classList.remove('help-count');
    }
  };
  api.ready.then(() => nameAll());
  const hint = t.kind === 'reime' ? T.reim(t.id) : T.wort(t.id);
  api.setAnswer(right, { teach: async () => { await api.say(hint); await nameAll(false); } });
  api.setDemo(() => cards);
  root.querySelector('.choices').addEventListener('click', e => {
    const c = e.target.closest('.choice');
    if (!c || root.classList.contains('solved')) return;
    tapped = true;
    if (c.dataset.id === t.right) {
      root.classList.add('solved');
      markSeen(`${t.kind === 'reime' ? 'reim' : 'anlaut'}:${t.id}`);
      api.correct({ target: c, say: t.kind === 'reime' ? T.reim_done(t.id, t.right) : T.anlaut_done(t.id, t.right), keep: true }).then(() => api.done());
    } else api.wrong({ target: c, say: T.wort(c.dataset.id) });
  });
}

/* ---------- Glocken-Echo ---------- */

const BELL_COLORS = ['#e8504f', '#ffd23f', '#4aa3ff', '#5cc96b'];
const bellSvg = c => `<svg viewBox="0 0 100 110" aria-hidden="true"><g stroke="#3d2b4a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M50 8 V18"/><path d="M18 84 Q20 30 50 22 Q80 30 82 84Z" fill="${c}"/><path d="M10 86 H90" stroke-width="8"/><circle cx="50" cy="96" r="8" fill="#fff4dc"/>
  <path d="M32 70 Q32 46 46 36" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/></g></svg>`;

function mountEcho(root, t, api) {
  root.innerHTML = `<div class="echo-wrap"><div class="bells wait">${Array.from({ length: t.bells }, (_, k) => `<button class="bell" data-k="${k}" aria-label="Glocke">${bellSvg(BELL_COLORS[k])}</button>`).join('')}</div>
    <div class="echo-dots">${t.seq.map(() => '<i></i>').join('')}</div></div>`;
  const bellsEl = root.querySelector('.bells');
  const bells = [...root.querySelectorAll('.bell')];
  const dots = [...root.querySelectorAll('.echo-dots i')];
  let pos = 0, busy = true, solved = false, misses = 0, together = false, playId = 0;
  const ring = k => { sfx('bell' + k); replay(bells[k], 'ring'); };
  // Spielt die Folge vor (die Glocken sind dabei blass: jetzt nur zuhören). Ein neues Vorspielen bricht ein laufendes ab.
  const play = async () => {
    const id = ++playId;
    busy = true;
    bellsEl.classList.add('wait');
    pos = 0;
    dots.forEach(d => d.classList.remove('on'));
    await wait(300);
    for (const k of t.seq) {
      if (!api.alive() || id !== playId) return;
      ring(k);
      await wait(700);
    }
    if (id === playId) { busy = false; bellsEl.classList.remove('wait'); }
  };
  const guide = () => { bells.forEach(b => b.classList.remove('glow')); if (together && pos < t.seq.length) bells[t.seq[pos]].classList.add('glow'); };
  api.setAnswer(bells[t.seq[0]], { teach: async () => { await api.say(T.echo_nochmal); await play(); } });
  api.setDemo([]);   // keine Zeige-Hand: Fips spielt selbst vor
  api.ready.then(async () => {
    if (!api.alive()) return;
    await api.listen(play());
    await api.prompt(T.echo_du);
    busy = false;
    bellsEl.classList.remove('wait');
  });
  bellsEl.addEventListener('click', async e => {
    const b = e.target.closest('.bell');
    if (!b || busy || solved) return;
    const k = Number(b.dataset.k);
    ring(k);
    if (k === t.seq[pos]) {
      dots[pos].classList.add('on');
      pos++;
      api.progress();
      if (pos < t.seq.length) api.setAnswer(bells[t.seq[pos]]);
      guide();
      if (pos === t.seq.length) {
        solved = true;
        api.correct({ target: bellsEl }).then(() => api.done());
      }
      return;
    }
    // Daneben: Fips spielt noch einmal vor. Nach drei Fehlversuchen spielen beide zusammen:
    // Die nächste Glocke leuchtet jeweils, das Kind tippt sie an (zählt als Hilfe).
    misses++;
    busy = true;
    if (misses >= 3 && !together) {
      together = true;
      api.help();
      await api.say(T.echo_zusammen);
      if (!api.alive()) return;
      await api.listen(play());
      guide();
      return;
    }
    api.wrong({ target: b, say: T.echo_nochmal });
    // Beim zweiten Fehler spielt die Hilfe (teach) vor – dann hier nicht noch einmal.
    if (misses >= 2) return;
    await wait(1400);
    if (!api.alive()) return;
    await api.listen(play());
    api.setAnswer(bells[t.seq[0]]);
  });
}

const MOUNT = { konzert: mountKonzert, tempo: mountListen, hoch: mountListen, rhythmus: mountRhythmus, silben: mountSilben, reime: mountPick, anlaut: mountPick, echo: mountEcho };

export const musik = {
  makeTasks,
  sig: t => {
    switch (t.kind) {
      case 'echo': return t.seq.join('');
      case 'konzert': return 'konzert';
      case 'tempo': return `${t.answer}|${t.motif.join()}`;
      case 'hoch': return `${t.answer}|${t.notes.join()}`;
      case 'rhythmus': return `${t.gaps.join()}|${t.beat}`;
      case 'silben': return t.name ? 'name' : t.id;
      default: return `${t.id}|${(t.options || []).slice().sort().join()}`;
    }
  },
  choices: t => (t.options ? t.options.length : t.kind === 'echo' ? t.bells : t.kind === 'tempo' || t.kind === 'hoch' ? 2 : null),
  check: t => {
    if (t.kind === 'reime') {
      if (!VERSES[t.id]) return 'kein Vers';
      if (t.options.filter(id => RHYMES.some(p => p.includes(id) && p.includes(t.id))).length !== 1) return 'nicht genau ein Reim';
      const near = [...(NEAR[t.id] || []), ...(NEAR[t.right] || [])];
      if (t.options.some(id => near.includes(id))) return 'Fast-Reim als falsche Antwort';
    }
    if (t.kind === 'anlaut') {
      if (t.options.filter(id => soundOf(id) === soundOf(t.id)).length !== 1) return 'nicht genau ein gleicher Anfang';
      if (t.options.some(a => t.options.some(b => a !== b && confusable(soundOf(a), soundOf(b)))) || t.options.some(a => confusable(soundOf(a), soundOf(t.id)))) return 'verwechselbare Laute in einer Aufgabe';
    }
    if (t.kind === 'hoch' && !t.contour) {
      // Tief und hoch dürfen sich nicht überschneiden
      if (t.answer === 'frosch' ? Math.max(...t.notes) >= t.high : Math.min(...t.notes) <= t.low + 9) return 'hoch und tief überschneiden sich';
    }
    if (t.kind === 'hoch' && t.contour) {
      const up = t.notes.every((m, k) => !k || m > t.notes[k - 1]), down = t.notes.every((m, k) => !k || m < t.notes[k - 1]);
      if (t.answer === 'rauf' ? !up : !down) return 'Melodie geht nicht eindeutig rauf oder runter';
    }
    if (t.kind === 'tempo' && t.fast * 1.8 > t.slow) return 'langsam und schnell zu ähnlich';
    return null;
  },
  prompt,
  /** Beim Gartenkonzert sagt Fips die Aufgabe nur am Anfang – danach soll man die Musik hören. */
  quiet: t => t.kind === 'konzert' && t.k > 0,
  mount: (root, t, api) => MOUNT[t.kind](root, t, api),
  texts: t => [prompt(t), T.echo_du, T.echo_nochmal, T.echo_zusammen,
    t.kind === 'konzert' ? T.konzert_tanz : '',
    t.kind === 'tempo' ? [T.tempo_schnecke, T.tempo_hase, T.silben_vor, T.tempo_done[t.answer]] : '',
    t.kind === 'hoch' ? (t.contour ? [T.rauf_rauf, T.rauf_runter, T.rauf_done[t.answer]] : [T.hoch_vogel, T.hoch_frosch, T.hoch_done[t.answer]]).concat(T.silben_vor) : '',
    t.kind === 'silben' ? [T.silben_mit, T.silben_zusammen, T.getrommelt(t.n), ...(t.name ? [] : t.syl)] : '',
    t.kind === 'reime' ? [T.reim(t.id), T.reim_done(t.id, t.right)] : '', t.kind === 'anlaut' ? T.anlaut_done(t.id, t.right) : '',
    t.kind === 'reime' || t.kind === 'anlaut' ? [T.wort(t.id), ...t.options.map(T.wort)] : ''].flat().filter(Boolean),
};
