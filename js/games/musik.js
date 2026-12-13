// Musikgarten: Hören vor dem Lesen. Silben trommeln, Reime, Anfangslaute, Glocken-Echo.
// Keine Buchstaben: Alles läuft über Bilder und das, was Fips sagt.
// Stufen 0, 1 = Klein (etwa 3 Jahre), 2, 3 = Groß (etwa 4–5 Jahre). Reime und Anfangslaute gibt es erst ab „Groß".
import { pick, shuffle, wait } from '../engine/util.js';
import { sfx } from '../engine/audio.js';
import { T } from '../content/texts.js';
import { WORDS, RHYMES, NEAR, SOUNDS, SOUND_CONFUSE, SYL_WORDS, soundOf } from '../content/words.js';
import { leastSeenFirst, markSeen } from '../engine/storage.js';
import { picSvg } from '../art/wald.js';
import { fitThumbs } from '../screens/castle.js';

const TASKS = 5;
const PICTURED = Object.keys(WORDS);
const rhymesWith = id => (RHYMES.find(p => p.includes(id)) || []).find(x => x !== id);
const confusable = (a, b) => SOUND_CONFUSE.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

/* ---------- Aufgaben ---------- */

function makeTasks({ kind }, step) {
  return MAKE[kind](step);
}

// Silben je Runde: gemischt, damit „immer zweimal trommeln" nicht klappt
const SYL_MIX = [[1, 1, 2, 2, 2], [1, 2, 2, 3, 1], [1, 2, 3, 3, 2], [1, 2, 3, 4, 3]];

const MAKE = {
  // Silben: Jede Runde beginnt damit, dass Fips ein Wort vortrommelt und dabei die Silben spricht.
  silben(step) {
    const bySyl = n => leastSeenFirst(SYL_WORDS.filter(id => WORDS[id].syl.length === n), id => 'silben:' + id);
    const used = new Set();
    const list = SYL_MIX[step].map(n => {
      const id = bySyl(n).find(x => !used.has(x)) || bySyl(2).find(x => !used.has(x));
      used.add(id);
      return id;
    });
    // Erst ein zweisilbiges Wort zum Vormachen, dann gemischt
    const first = list.findIndex(id => WORDS[id].syl.length === 2);
    const ordered = [list[first], ...shuffle(list.filter((_, k) => k !== first))];
    return ordered.map((id, i) => ({ kind: 'silben', step, id, n: WORDS[id].syl.length, demo: i === 0 }));
  },
  // Reime (ab Groß): ein Bild oben, darunter 3–4 Bilder; eins reimt sich. Fips nennt alle Bilder.
  // Keine Fast-Reime als falsche Antwort (Kanne – Fahne, Mund – Mond).
  reime(step) {
    const targets = leastSeenFirst(RHYMES.flat(), id => 'reim:' + id).slice(0, TASKS);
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
  // Anfangslaut (ab Groß): „Was fängt so an wie Mond?" Nie Laute, die man leicht verwechselt, in einer Aufgabe (F/W, M/N, T/D …).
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
    case 'silben': return T.silben;
    case 'reime': return T.reim(t.id);
    case 'anlaut': return T.anlaut(t.id);
    case 'echo': return T.echo;
    default: return '';
  }
}

/* ---------- Silben trommeln ---------- */

function mountSilben(root, t, api) {
  root.innerHTML = `<div class="syl-wrap">
    <div class="syl-pic card">${picSvg(t.id)}</div>
    <div class="syl-arcs"></div>
    <button class="drum" aria-label="Trommel"><svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#3d2b4a" stroke-width="5" stroke-linejoin="round">
      <ellipse cx="60" cy="34" rx="50" ry="16" fill="#fff4dc"/><path d="M10 34 V80 Q60 106 110 80 V34" fill="#e8504f"/><path d="M10 34 Q60 52 110 34" fill="none"/>
      <path d="M24 44 L40 92 M60 50 V100 M96 44 L80 92" stroke="#ffd23f" stroke-width="5"/></g></svg></button>
  </div>`;
  fitThumbs(root);
  const drum = root.querySelector('.drum');
  const arcs = root.querySelector('.syl-arcs');
  const syl = WORDS[t.id].syl;
  let taps = 0, timer = 0, busy = true, solved = false;
  const hit = () => { sfx('drum'); drum.classList.remove('hit'); void drum.offsetWidth; drum.classList.add('hit'); };
  const arc = () => arcs.insertAdjacentHTML('beforeend', '<i class="arc"></i>');
  // Fips spricht Silbe für Silbe und trommelt bei jeder – ein Bogen erscheint.
  const speakSyllables = async (keep = false) => {
    if (!keep) arcs.innerHTML = '';
    for (let k = 0; k < syl.length; k++) {
      if (!api.alive()) return;
      hit();
      if (!keep) arc(); else arcs.children[k] && arcs.children[k].classList.add('lit');
      await Promise.race([api.talk(syl[k]), wait(900)]);
      await wait(150);
    }
  };
  const demo = async () => { await api.say(T.silben_vor); await speakSyllables(); await wait(400); arcs.innerHTML = ''; };
  api.setAnswer(drum, { teach: demo });
  api.setDemo([]);   // keine Zeige-Hand: Fips macht es selbst vor
  api.ready.then(async () => {
    if (!api.alive()) return;
    // Die erste Aufgabe jeder Runde macht Fips vor, dann „Jetzt du!". Sonst sagt er nur das Wort.
    if (t.demo) { await api.listen(demo()); await api.prompt(T.echo_du); }
    else await api.listen(api.say(T.wort(t.id)));
    busy = false;
  });
  const check = async () => {
    if (solved || !api.alive()) return;
    if (taps === t.n) {
      solved = true;
      busy = true;
      markSeen('silben:' + t.id);
      arcs.classList.add('done');
      await speakSyllables(true);
      api.correct({ target: arcs, say: T.getrommelt(t.n), keep: true }).then(() => api.done());
    } else {
      taps = 0;
      setTimeout(() => { arcs.innerHTML = ''; }, 500);
      api.wrong({ target: drum, say: T.silben_nochmal });
    }
  };
  drum.addEventListener('click', () => {
    if (busy || solved) return;
    taps++;
    hit();
    arc();
    api.progress();
    clearTimeout(timer);
    // Hört das Kind eine Weile auf zu trommeln, wird nachgezählt.
    timer = setTimeout(check, 2400);
  });
}

/* ---------- Reime und Anfangslaute ---------- */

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
  api.setAnswer(right, { teach: async () => { await api.say(T.wort(t.id)); await nameAll(false); } });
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
  root.innerHTML = `<div class="echo-wrap"><div class="bells">${Array.from({ length: t.bells }, (_, k) => `<button class="bell" data-k="${k}" aria-label="Glocke">${bellSvg(BELL_COLORS[k])}</button>`).join('')}</div>
    <div class="echo-dots">${t.seq.map(() => '<i></i>').join('')}</div></div>`;
  const bells = [...root.querySelectorAll('.bell')];
  const dots = [...root.querySelectorAll('.echo-dots i')];
  let pos = 0, busy = true, solved = false, misses = 0, together = false, playId = 0;
  const ring = k => { sfx('bell' + k); const b = bells[k]; b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
  // Spielt die Folge vor. Ein neues Vorspielen bricht ein laufendes ab (nie zwei Melodien übereinander).
  const play = async () => {
    const id = ++playId;
    busy = true;
    pos = 0;
    dots.forEach(d => d.classList.remove('on'));
    await wait(300);
    for (const k of t.seq) {
      if (!api.alive() || id !== playId) return;
      ring(k);
      await wait(700);
    }
    if (id === playId) busy = false;
  };
  const guide = () => { bells.forEach(b => b.classList.remove('glow')); if (together && pos < t.seq.length) bells[t.seq[pos]].classList.add('glow'); };
  api.setAnswer(bells[t.seq[0]], { teach: async () => { await api.say(T.echo_nochmal); await play(); } });
  api.setDemo([]);   // keine Zeige-Hand: Fips spielt selbst vor
  api.ready.then(async () => {
    if (!api.alive()) return;
    await api.listen(play());
    await api.prompt(T.echo_du);
    busy = false;
  });
  root.querySelector('.bells').addEventListener('click', async e => {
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
        api.correct({ target: root.querySelector('.bells') }).then(() => api.done());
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

const MOUNT = { silben: mountSilben, reime: mountPick, anlaut: mountPick, echo: mountEcho };

export const musik = {
  makeTasks,
  sig: t => (t.kind === 'echo' ? t.seq.join('') : `${t.id}|${(t.options || []).slice().sort().join()}`),
  choices: t => (t.options ? t.options.length : t.kind === 'echo' ? t.bells : t.kind === 'silben' ? 4 : null),
  check: t => {
    if (t.kind === 'reime') {
      if (t.options.filter(id => RHYMES.some(p => p.includes(id) && p.includes(t.id))).length !== 1) return 'nicht genau ein Reim';
      const near = [...(NEAR[t.id] || []), ...(NEAR[t.right] || [])];
      if (t.options.some(id => near.includes(id))) return 'Fast-Reim als falsche Antwort';
    }
    if (t.kind === 'anlaut') {
      if (t.options.filter(id => soundOf(id) === soundOf(t.id)).length !== 1) return 'nicht genau ein gleicher Anfang';
      if (t.options.some(a => t.options.some(b => a !== b && confusable(soundOf(a), soundOf(b)))) || t.options.some(a => confusable(soundOf(a), soundOf(t.id)))) return 'verwechselbare Laute in einer Aufgabe';
    }
    return null;
  },
  prompt,
  mount: (root, t, api) => MOUNT[t.kind](root, t, api),
  texts: t => [prompt(t), T.echo_du, T.echo_nochmal, T.echo_zusammen, T.silben_nochmal, T.silben_vor, t.id ? T.wort(t.id) : '', ...(t.options || []).map(T.wort),
    t.kind === 'silben' ? [...WORDS[t.id].syl, T.getrommelt(t.n)] : '',
    t.kind === 'reime' ? T.reim_done(t.id, t.right) : '', t.kind === 'anlaut' ? T.anlaut_done(t.id, t.right) : ''].flat().filter(Boolean),
};
