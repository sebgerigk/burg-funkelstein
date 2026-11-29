// Musikgarten: Hören vor dem Lesen. Silben trommeln, Reime, Anfangslaute, Glocken-Echo.
// Keine Buchstaben: Alles läuft über Bilder und das, was Fips sagt.
// Stufen 0, 1 = Klein (etwa 3 Jahre), 2, 3 = Groß (etwa 4–5 Jahre).
import { pick, shuffle, wait } from '../engine/util.js';
import { sfx } from '../engine/audio.js';
import { T } from '../content/texts.js';
import { WORDS, RHYMES, SOUNDS, soundOf } from '../content/words.js';
import { leastSeenFirst, markSeen } from '../engine/storage.js';
import { picSvg } from '../art/wald.js';
import { fitThumbs } from '../screens/castle.js';

const TASKS = 5;
const PICTURED = Object.keys(WORDS);
const rhymesWith = id => (RHYMES.find(p => p.includes(id)) || []).find(x => x !== id);

/* ---------- Aufgaben ---------- */

function makeTasks({ kind }, step) {
  return MAKE[kind](step);
}

const MAKE = {
  // Silben: Klein ein- und zweisilbige Wörter, Fips trommelt auf Stufe 1 vor; Groß auch drei und vier Silben.
  silben(step) {
    const maxSyl = [2, 2, 3, 4][step];
    const minSyl = step >= 2 ? 2 : 1;
    const pool = PICTURED.filter(id => WORDS[id].syl.length <= maxSyl && WORDS[id].syl.length >= minSyl);
    const list = leastSeenFirst(pool, id => 'silben:' + id).slice(0, TASKS);
    return shuffle(list).map(id => ({ kind: 'silben', step, id, n: WORDS[id].syl.length, demo: step === 0 }));
  },
  // Reime: ein Bild oben, darunter 2 (Klein) bis 4 (Groß) Bilder; eins reimt sich. Fips nennt alle Bilder.
  reime(step) {
    const targets = leastSeenFirst(RHYMES.flat(), id => 'reim:' + id).slice(0, TASKS);
    const n = [2, 3, 3, 4][step];
    return targets.map(id => {
      const right = rhymesWith(id);
      // Groß: Ablenker, die gleich ANFANGEN (Haus – Hund), damit man auf das Ende hört.
      let others = PICTURED.filter(x => x !== id && x !== right && !RHYMES.some(p => p.includes(x) && p.includes(id)));
      if (step >= 2) { const same = others.filter(x => soundOf(x) && soundOf(x) === soundOf(id)); others = [...shuffle(same), ...shuffle(others.filter(x => !same.includes(x)))]; }
      else others = shuffle(others);
      return { kind: 'reime', step, id, right, options: shuffle([right, ...others.slice(0, n - 1)]) };
    });
  },
  // Anfangslaut: „Was fängt so an wie Mond?" Klein zwei Bilder mit ganz verschiedenen Lauten, Groß mehr und ähnlichere.
  anlaut(step) {
    const groups = Object.entries(SOUNDS).filter(([, ids]) => ids.length > 1);
    const targets = leastSeenFirst(groups.flatMap(([, ids]) => ids), id => 'anlaut:' + id).slice(0, TASKS);
    const n = [2, 3, 3, 4][step];
    return targets.map(id => {
      const s = soundOf(id);
      const right = pick(SOUNDS[s].filter(x => x !== id));
      const others = shuffle(PICTURED.filter(x => soundOf(x) && soundOf(x) !== s));
      return { kind: 'anlaut', step, id, right, options: shuffle([right, ...others.slice(0, n - 1)]) };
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
  let taps = 0, timer = 0, busy = true, solved = false;
  const arc = () => arcs.insertAdjacentHTML('beforeend', '<i class="arc"></i>');
  // Fips trommelt das Wort vor: erst das Wort, dann für jede Silbe ein Schlag mit einem Bogen.
  const demo = async () => {
    arcs.innerHTML = '';
    await api.say(T.wort(t.id));
    for (let k = 0; k < t.n; k++) {
      if (!api.alive()) return;
      sfx('drum');
      drum.classList.remove('hit'); void drum.offsetWidth; drum.classList.add('hit');
      arc();
      await wait(480);
    }
    await wait(400);
    arcs.innerHTML = '';
  };
  api.setAnswer(drum, { teach: demo });
  api.setDemo([drum]);
  api.ready.then(async () => {
    if (!api.alive()) return;
    // Stufe 1: Fips macht es vor, dann „Jetzt du!". Sonst sagt er nur das Wort.
    if (t.demo) { await api.listen(demo()); await api.prompt(T.echo_du); }
    else await api.listen(api.say(T.wort(t.id)));
    busy = false;
  });
  const check = () => {
    if (solved || !api.alive()) return;
    if (taps === t.n) {
      solved = true;
      markSeen('silben:' + t.id);
      arcs.classList.add('done');
      api.correct({ target: arcs, say: T.wort(t.id), keep: true }).then(() => api.done());
    } else {
      taps = 0;
      setTimeout(() => { arcs.innerHTML = ''; }, 500);
      api.wrong({ target: drum, say: T.silben_nochmal });
    }
  };
  drum.addEventListener('click', () => {
    if (busy || solved) return;
    taps++;
    sfx('drum');
    drum.classList.remove('hit'); void drum.offsetWidth; drum.classList.add('hit');
    arc();
    api.progress();
    clearTimeout(timer);
    // Hört das Kind auf zu trommeln, wird nachgezählt.
    timer = setTimeout(check, 1500);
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
  const nameAll = async () => {
    for (const c of cards) {
      if (!api.alive()) return;
      c.classList.add('help-count');
      await Promise.race([api.talk(T.wort(c.dataset.id)), wait(1400)]);
      c.classList.remove('help-count');
    }
  };
  api.ready.then(() => api.listen(nameAll()));
  api.setAnswer(right, { teach: async () => { await api.say(T.wort(t.id)); await nameAll(); } });
  root.querySelector('.choices').addEventListener('click', e => {
    const c = e.target.closest('.choice');
    if (!c || root.classList.contains('solved')) return;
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
  let pos = 0, busy = true, solved = false;
  const ring = k => { sfx('bell' + k); const b = bells[k]; b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
  const play = async () => {
    busy = true;
    pos = 0;
    dots.forEach(d => d.classList.remove('on'));
    await wait(300);
    for (const k of t.seq) {
      if (!api.alive()) return;
      ring(k);
      await wait(700);
    }
    busy = false;
  };
  api.setAnswer(bells[t.seq[0]], { teach: async () => { await api.say(T.echo_nochmal); await play(); } });
  api.setDemo([bells[t.seq[0]]]);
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
      if (pos === t.seq.length) {
        solved = true;
        api.correct({ target: root.querySelector('.bells') }).then(() => api.done());
      }
    } else {
      // Daneben: Fips spielt die Folge noch einmal vor, dann noch mal von vorn.
      busy = true;
      api.wrong({ target: b, say: T.echo_nochmal });
      await wait(1400);
      if (!api.alive()) return;
      await api.listen(play());
      api.setAnswer(bells[t.seq[0]]);
    }
  });
}

const MOUNT = { silben: mountSilben, reime: mountPick, anlaut: mountPick, echo: mountEcho };

export const musik = {
  makeTasks,
  sig: t => (t.kind === 'echo' ? t.seq.join('') : `${t.id}|${(t.options || []).slice().sort().join()}`),
  choices: t => (t.options ? t.options.length : t.kind === 'echo' ? t.bells : t.kind === 'silben' ? 4 : null),
  check: t => {
    if (t.kind === 'reime' && t.options.filter(id => RHYMES.some(p => p.includes(id) && p.includes(t.id))).length !== 1) return 'nicht genau ein Reim';
    if (t.kind === 'anlaut' && t.options.filter(id => soundOf(id) === soundOf(t.id)).length !== 1) return 'nicht genau ein gleicher Anfang';
    return null;
  },
  prompt,
  mount: (root, t, api) => MOUNT[t.kind](root, t, api),
  texts: t => [prompt(t), T.echo_du, T.echo_nochmal, T.silben_nochmal, t.id ? T.wort(t.id) : '', ...(t.options || []).map(T.wort),
    t.kind === 'reime' ? T.reim_done(t.id, t.right) : '', t.kind === 'anlaut' ? T.anlaut_done(t.id, t.right) : ''].filter(Boolean),
};
