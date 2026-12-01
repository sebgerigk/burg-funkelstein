// Zauberwald: Farben sortieren, Was ist gleich?, Schatten, Memory, Was gehört nicht dazu?,
// Fahnen-Muster, Was kommt zuerst?, Auf – unter – neben. Denkspiele als Vorstufe zum Programmieren.
// Stufen 0, 1 = Klein (etwa 3 Jahre), 2, 3 = Groß (etwa 4–5 Jahre).
import { pick, shuffle, rnd, wait, replay } from '../engine/util.js';
import { sfx } from '../engine/audio.js';
import { T, COLOR_WORDS, SEQ_TEXT, WHERE, nameIt } from '../content/texts.js';
import { WORDS, PASST_GROUPS } from '../content/words.js';
import { leastSeenFirst, markSeen } from '../engine/storage.js';
import { thingSvg } from '../art/things.js';
import { COLORS, EMBLEMS, picSvg, gemSvg, shieldSvg, pennantSvg, cardBack, SEQUENCES, seqSvg } from '../art/wald.js';
import { PICS } from '../art/pics.js';
import { fitThumbs } from '../screens/castle.js';
import { pickAndPlace } from './drag.js';

// Klare Oberbegriffe, die Kinder kennen: Tiere, Blumen, Essen (keine „Dinge", kein Pilz; siehe words.js).
const GROUPS = PASST_GROUPS;
const ALL = [...new Set([...Object.values(GROUPS).flat(), 'huhn', 'ente', 'hase', 'fisch', 'krone', 'brunnen', 'haus', 'turm', 'sonne', 'mond'])];
// Wirklich ähnliche Umrisse für das Schatten-Rätsel auf den höheren Stufen
const SIMILAR = [['rose', 'tulpe'], ['hund', 'katze'], ['ente', 'schwan'], ['hase', 'katze'], ['apfel', 'kuerbis'], ['huhn', 'eule']];
const COLOR_IDS = ['rot', 'blau', 'gelb', 'gruen', 'lila'];
const MORE_COLORS = ['rot', 'blau', 'gelb', 'gruen', 'lila', 'orange', 'rosa', 'braun', 'weiss', 'schwarz'];
// Bildfolgen, die schon Dreijährige sicher ordnen (Frosch, Raupe und Schneemann erst ab „Groß")
const EASY_SEQ = ['ei', 'blume', 'kerze', 'apfel', 'geschenk', 'malen', 'kuchen', 'banane'];
const RAUM_THINGS = ['krone', 'apfel', 'hufeisen', 'edelstein'];

// Wie viele Aufgaben eine Runde hat (Memory und Sortieren dauern länger).
const COUNT = { farben: 4, schatten: 4, memory: 3 };

const take = (list, n, key) => shuffle(leastSeenFirst(list, x => key + x).slice(0, n));

/** Kürzeste Wiederholung in einer Folge (AB AB A -> 2). */
export function period(seq) {
  for (let k = 1; k < seq.length; k++) if (seq.every((x, j) => x === seq[j % k])) return k;
  return seq.length;
}

/* ---------- Aufgaben ---------- */

function makeTasks({ kind }, step) {
  const n = kind === 'farben' && step === 2 ? 5 : COUNT[kind] || 5;
  // Bildfolgen: jede höchstens einmal pro Runde, selten Gesehenes zuerst.
  const order = leastSeenFirst(SEQUENCES, s => 'ablauf:' + s);
  // Nie zweimal hintereinander genau dieselbe Aufgabe
  const out = [];
  for (let i = 0; i < n; i++) {
    let t, guard = 0;
    do t = MAKE[kind](step, i, order); while (out.length && SIG[kind](t) === SIG[kind](out[out.length - 1]) && ++guard < 30);
    out.push(t);
  }
  return out;
}

const MAKE = {
  // Stufe 1 und 2: Steine in Truhen der gleichen Farbe (jede Farbe hat auch ihr Zeichen).
  // Stufe 3: Farbwörter verstehen – „Wo ist der orange Stein?" (zehn Farben, sechs zur Auswahl).
  // Stufe 4: nach zwei Merkmalen sortieren – Farbe UND Form (kantiger Edelstein oder runde Perle).
  farben(step) {
    if (step === 2) {
      // Höchstens zwei der Farben, die bei Farbschwäche verschwimmen (Rot, Grün, Braun, Orange), und nie Rot mit Grün
      let colors;
      do colors = shuffle(MORE_COLORS).slice(0, 6);
      while (colors.filter(c => ['rot', 'gruen', 'braun', 'orange'].includes(c)).length > 2 || (colors.includes('rot') && colors.includes('gruen')));
      return { kind: 'farben', mode: 'wort', colors, want: pick(colors) };
    }
    if (step === 3) {
      const colors = shuffle(COLOR_IDS).slice(0, 2);
      const bins = colors.flatMap(c => [{ c, round: false }, { c, round: true }]);
      const gems = shuffle([...bins, ...Array.from({ length: 4 }, () => pick(bins))]).map(b => ({ ...b }));
      return { kind: 'farben', mode: 'zwei', colors, bins, gems };
    }
    const nColors = [2, 3][step];
    const nGems = [rnd(5, 6), rnd(6, 8)][step];
    const colors = shuffle(COLOR_IDS).slice(0, nColors);
    // Jede Farbe mindestens einmal, der Rest zufällig – so ist nicht jede Farbe gleich oft da.
    const gems = shuffle([...colors, ...Array.from({ length: nGems - nColors }, () => pick(colors))]).map(c => ({ c, round: false }));
    return { kind: 'farben', mode: 'farbe', colors, bins: colors.map(c => ({ c, round: false })), gems };
  },
  // Wappenschild mit Fallen: Jeder falsche Schild unterscheidet sich vom richtigen in GENAU EINER Sache.
  paare(step) {
    const ATTRS = [['color', 'emblem'], ['color', 'emblem', 'ecolor'], ['emblem', 'ecolor', 'count'], ['count', 'stripe', 'ecolor', 'emblem']][step];
    const nChoices = [3, 3, 4, 4][step];
    const SHIELD = ['rot', 'blau', 'gruen', 'lila'];
    const base = {
      color: COLORS[pick(SHIELD)], emblem: pick(EMBLEMS), ecolor: pick(['#fff', '#ffd23f']),
      count: step >= 2 ? rnd(1, 3) : 1, stripe: step === 3 ? Math.random() < 0.5 : false,
    };
    const vary = {
      color: o => { o.color = COLORS[pick(SHIELD.filter(c => COLORS[c] !== base.color))]; },
      emblem: o => { o.emblem = pick(EMBLEMS.filter(e => e !== base.emblem)); },
      ecolor: o => { o.ecolor = base.ecolor === '#fff' ? '#ffd23f' : '#fff'; },
      count: o => { o.count = pick([1, 2, 3].filter(c => c !== base.count)); },
      stripe: o => { o.stripe = !base.stripe; },
    };
    const key = o => JSON.stringify([o.color, o.emblem, o.ecolor, o.count, o.stripe]);
    const others = new Map();
    for (let guard = 0; others.size < nChoices - 1 && guard < 200; guard++) {
      const o = { ...base };
      vary[ATTRS[guard % ATTRS.length]](o);
      if (key(o) !== key(base)) others.set(key(o), o);
    }
    return { kind: 'paare', target: base, choices: shuffle([{ ...base, right: true }, ...others.values()]) };
  },
  // Schatten: Klein 3, Groß 4. Stufe 2 und 4: wirklich ähnliche Umrisse nebeneinander (Rose/Tulpe, Hund/Katze …).
  schatten(step) {
    const n = step < 2 ? 3 : 4;
    const similar = step >= 1;   // ähnliche Umrisse ab Stufe 2, und dann immer (keine leichtere Stufe 3)
    let ids;
    if (similar) {
      const pairs = take(SIMILAR.map(p => p.join('+')), n === 4 ? 2 : 1, 'schatten-paar:').map(p => p.split('+'));
      ids = [...new Set(pairs.flat())];
      for (const id of take(ALL, 8, 'schatten:')) if (ids.length < n && !ids.includes(id)) ids.push(id);
      ids = shuffle(ids.slice(0, n));
    } else ids = take(ALL, n, 'schatten:');
    return { kind: 'schatten', ids, order: shuffle(ids) };
  },
  // Memory: Klein 3–4 Paare, Groß 6–8 Paare. Am Anfang sind die Karten kurz offen (auf Stufe 4 nicht).
  memory(step) {
    const pairs = [3, 4, 6, 8][step];
    const ids = take(ALL, pairs, 'memory:');
    return { kind: 'memory', ids, cards: shuffle([...ids, ...ids]), preview: [2600, 2200, 1600, 0][step] };
  },
  // Was gehört nicht dazu? Stufe 1: zwei gleiche + eins aus einer anderen Gruppe; 2: zwei verschiedene aus
  // einer Gruppe + eins anderes; 3: drei + eins; 4: vier + eins.
  passt(step) {
    const cats = step === 3 ? ['tier', 'essen'] : Object.keys(GROUPS);   // nur drei Blumen: für vier verschiedene zu wenige
    const cat = pick(cats);
    const otherCat = pick(Object.keys(GROUPS).filter(c => c !== cat));
    const group = shuffle(GROUPS[cat]);
    const odd = pick(GROUPS[otherCat]);
    const same = [[group[0], group[0]], group.slice(0, 2), group.slice(0, 3), group.slice(0, 4)][step];
    const pics = shuffle([...same, odd].map(id => ({ id })));
    return { kind: 'passt', pics, odd, cat };
  },
  // Fahnen-Muster: Klein nur AB, mit drei ganzen Wiederholungen; Groß AAB, ABB, ABC mit mindestens zwei.
  muster(step) {
    const cols = shuffle(COLOR_IDS);
    const unit = [['A', 'B'], ['A', 'B'], pick([['A', 'A', 'B'], ['A', 'B', 'B'], ['A', 'B', 'C']]), pick([['A', 'B', 'C'], ['A', 'A', 'B', 'B'], ['A', 'B', 'B', 'C']])][step]
      .map(x => cols['ABC'.indexOf(x)]);
    const reps = step === 0 ? 3 : 2;
    const shown = unit.length * reps + [0, rnd(0, 1), rnd(0, unit.length - 1), rnd(0, unit.length - 1)][step];
    const seq = Array.from({ length: shown + 1 }, (_, k) => unit[k % unit.length]);
    const answer = seq.pop();
    const pool = [...new Set(unit)];
    const options = [answer, ...shuffle(pool.filter(c => c !== answer)), ...cols.filter(c => !pool.includes(c))].slice(0, 3);
    return { kind: 'muster', step, unitLen: unit.length, seq, answer, options: shuffle(options), readAloud: step <= 1 };
  },
  // Was kommt zuerst? Stufe 1: drei Bilder – welches war ganz am Anfang? Ab Stufe 2: alle drei ordnen.
  // Die Karten liegen nie schon in der richtigen Reihenfolge.
  ablauf(step, i, order) {
    const pool = step < 2 ? order.filter(id => EASY_SEQ.includes(id)) : order;
    const id = pool[i % pool.length];
    const frames = [0, 1, 2];
    let shuffled = shuffle(frames);
    while (step > 0 && shuffled.join() === frames.join()) shuffled = shuffle(frames);
    return { kind: 'ablauf', step, id, frames, shuffled, firstOnly: step === 0 };
  },
  // Auf, unter, neben: ein Ding an den richtigen Platz legen. Klein: auf/unter, dann auch in die Kiste; Groß auch neben.
  raum(step, i) {
    const places = [['auf', 'unter'], ['auf', 'unter', 'in'], ['auf', 'unter', 'in', 'neben'], ['auf', 'unter', 'in', 'neben']][step];
    const where = places[(i + rnd(0, places.length - 1)) % places.length];
    return { kind: 'raum', step, thing: pick(RAUM_THINGS), where, places, start: step === 3 ? pick(places.filter(p => p !== where)) : null };
  },
};

function prompt(t) {
  switch (t.kind) {
    case 'farben': return t.mode === 'wort' ? T.farbe_wo(t.want) : t.mode === 'zwei' ? [T.farben2_a, T.farben2] : T.farben;
    case 'paare': return T.paare;
    case 'schatten': return T.schatten;
    case 'memory': return T.memory;
    case 'passt': return T.passt;
    case 'muster': return T.muster;
    case 'ablauf': return t.firstOnly ? T.ablauf1 : T.ablauf3;
    case 'raum': return T.raum(t.thing, t.where);
    default: return '';
  }
}

/** Antippen einer Auswahl: richtig -> Lob und weiter, falsch -> sanfter Tipp. */
function choose(root, sel, isRight, api, { say, before } = {}) {
  root.addEventListener('click', async e => {
    const c = e.target.closest(sel);
    if (!c || root.classList.contains('solved')) return;
    if (isRight(c)) {
      root.classList.add('solved');
      if (before) await before(c);
      api.correct({ target: c, say }).then(() => api.done());
    } else api.wrong({ target: c });
  });
}

/** Tippen ODER ziehen: Ein kurzes Antippen legt sofort hin; Ziehen auf den Platz geht auch. */
function tapOrDrag(root, items, targets, put) {
  pickAndPlace(root, { items, targets, tryPlace: it => put(it) });
  root.addEventListener('click', e => {
    const c = e.target.closest(items);
    if (c && c.classList.contains('lifted')) { c.classList.remove('lifted'); put(c); }
  });
}

/* ---------- Farben sortieren ---------- */

function mountFarben(root, t, api) {
  if (t.mode === 'wort') return mountFarbwort(root, t, api);
  const two = t.mode === 'zwei';
  const half = Math.ceil(t.gems.length / 2);
  const row = list => `<div class="gem-row">${list.map(({ g, k }) => `<button class="gem" data-c="${g.c}" data-r="${g.round ? 1 : 0}" data-k="${k}">${gemSvg(g.c, { round: g.round })}</button>`).join('')}</div>`;
  const items = t.gems.map((g, k) => ({ g, k }));
  // Zwei Reihen Steine mit viel Abstand – so erwischt der Finger nicht den Nachbarn.
  root.innerHTML = `<div class="sort-wrap">
    <div class="gem-rows">${row(items.slice(0, half))}${row(items.slice(half))}</div>
    <div class="chest-row">${t.bins.map(b => `<button class="color-chest" data-c="${b.c}" data-r="${b.round ? 1 : 0}" style="--c:${COLORS[b.c]}">
      <span class="chest-inside"></span><span class="chest-front">${gemSvg(b.c, { round: b.round })}</span></button>`).join('')}</div>
  </div>`;
  let left = t.gems.length;
  const nextGem = () => root.querySelector('.gem:not(.placed)');
  const binOf = gem => root.querySelector(`.color-chest[data-c="${gem.dataset.c}"][data-r="${gem.dataset.r}"]`);
  api.setAnswer(nextGem());
  api.setDemo(() => [nextGem(), binOf(nextGem())]);
  pickAndPlace(root, {
    items: '.gem:not(.placed)', targets: '.color-chest',
    tryPlace(gem, chest) {
      if (chest !== binOf(gem)) { api.wrong({ target: chest }); api.setAnswer(binOf(gem)); return false; }
      gem.classList.add('placed');
      chest.querySelector('.chest-inside').insertAdjacentHTML('beforeend', gemSvg(gem.dataset.c, { round: gem.dataset.r === '1' }));
      root.querySelectorAll('.glow').forEach(g => g.classList.remove('glow'));
      sfx('place');
      api.count(COLOR_WORDS[gem.dataset.c][0]);
      api.progress();
      if (--left === 0) api.correct({ target: root.querySelector('.chest-row') }).then(() => api.done());
      else api.setAnswer(nextGem());
      return true;
    },
  });
}

/** Stufe 3: Farbwörter – „Wo ist der orange Stein?" */
function mountFarbwort(root, t, api) {
  root.innerHTML = `<div class="sort-wrap"><div class="gem-row word">${t.colors.map(c => `<button class="gem choice" data-c="${c}">${gemSvg(c, { mark: false })}</button>`).join('')}</div></div>`;
  api.setAnswer(root.querySelector(`.gem[data-c="${t.want}"]`), {
    teach: async () => { root.querySelectorAll(`.gem:not([data-c="${t.want}"])`).forEach(g => g.classList.add('tried')); await api.say(T.farbe_wo(t.want)); },
  });
  choose(root, '.gem', c => c.dataset.c === t.want, api, { say: COLOR_WORDS[t.want][0] });
}

/* ---------- Was ist gleich? ---------- */

function mountPaare(root, t, api) {
  root.innerHTML = `<div class="same-wrap">
    <div class="target-shield">${shieldSvg(t.target)}</div>
    <div class="choices">${t.choices.map((c, k) => `<button class="choice card shield-card" data-k="${k}">${shieldSvg(c)}</button>`).join('')}</div>
  </div>`;
  const right = t.choices.findIndex(c => c.right);
  api.setAnswer(root.querySelector(`.choice[data-k="${right}"]`), { teach: async () => { replay(root.querySelector('.target-shield'), 'blink-once'); await api.say(T.paare_tipp); } });
  choose(root, '.choice', c => Number(c.dataset.k) === right, api);
}

/* ---------- Schatten-Rätsel ---------- */

function mountSchatten(root, t, api) {
  root.innerHTML = `<div class="shadow-wrap">
    <div class="pic-row">${t.ids.map(id => `<button class="pic-item" data-id="${id}">${picSvg(id)}</button>`).join('')}</div>
    <div class="pic-row">${t.order.map(id => `<button class="shadow-slot" data-id="${id}">${picSvg(id)}</button>`).join('')}</div>
  </div>`;
  fitThumbs(root);
  let left = t.ids.length;
  const next = () => root.querySelector('.pic-item:not(.placed)');
  const slotOf = it => root.querySelector(`.shadow-slot[data-id="${it.dataset.id}"]`);
  api.setAnswer(next());
  api.setDemo(() => [next(), slotOf(next())]);
  pickAndPlace(root, {
    items: '.pic-item:not(.placed)', targets: '.shadow-slot:not(.filled)',
    tryPlace(item, slot) {
      if (item.dataset.id !== slot.dataset.id) { api.wrong({ target: slot }); api.setAnswer(slotOf(item)); return false; }
      item.classList.add('placed');
      slot.classList.add('filled');
      root.querySelectorAll('.glow').forEach(g => g.classList.remove('glow'));
      sfx('place');
      api.count(nameIt(item.dataset.id));
      api.progress();
      if (--left === 0) api.correct({ target: root.querySelector('.shadow-wrap') }).then(() => api.done());
      else api.setAnswer(next());
      return true;
    },
  });
}

/* ---------- Memory ---------- */

function mountMemory(root, t, api) {
  const n = t.cards.length;
  const cols = n <= 4 ? n : n <= 8 ? n / 2 : 4;
  root.innerHTML = `<div class="memory n${n}" style="--cols:${cols}">${t.cards.map((id, k) => `<button class="mem-card" data-id="${id}" data-k="${k}">
    <span class="mem-back">${cardBack()}</span><span class="mem-front">${picSvg(id)}</span></button>`).join('')}</div>`;
  fitThumbs(root);
  const cards = [...root.querySelectorAll('.mem-card')];
  let open = [], busy = true, found = 0, tries = 0;
  api.setDemo(() => [cards[0]]);
  (async () => {
    await api.ready;
    if (t.preview) {
      cards.forEach(c => c.classList.add('up'));
      api.say(T.memory_look);
      await wait(t.preview);
      if (!api.alive()) return;
      cards.forEach(c => c.classList.remove('up'));
    }
    busy = false;
  })();
  root.addEventListener('click', async e => {
    const c = e.target.closest('.mem-card');
    if (!c || busy || c.classList.contains('up')) return;
    sfx('tap');
    c.classList.add('up');
    open.push(c);
    api.progress();
    if (open.length < 2) return;
    const [a, b] = open;
    open = [];
    tries++;
    if (a.dataset.id === b.dataset.id) {
      a.classList.add('matched'); b.classList.add('matched');
      a.classList.remove('glow'); b.classList.remove('glow');
      sfx('sparkle');
      api.count(nameIt(a.dataset.id));
      found++;
      if (found === t.ids.length) {
        markSeen('memory:' + t.ids.join());
        api.correct({ target: root.querySelector('.memory') }).then(() => api.done());
      }
      return;
    }
    // Kein Paar: kurz offen lassen, dann wieder umdrehen. Kein „falsch" – das gehört zum Spiel.
    busy = true;
    await wait(1100);
    a.classList.remove('up'); b.classList.remove('up');
    busy = false;
    // Viele Versuche: ein passendes Paar leuchtet als Hilfe (zählt als Hilfe).
    if (tries >= t.ids.length * 3) {
      const rest = cards.filter(x => !x.classList.contains('matched'));
      const id = rest[0] && rest[0].dataset.id;
      api.setAnswer(rest[0]);
      if (id && tries === t.ids.length * 3) { api.help(); rest.filter(x => x.dataset.id === id).forEach(x => x.classList.add('glow')); }
    }
  });
}

/* ---------- Was gehört nicht dazu? ---------- */

function mountPasst(root, t, api) {
  root.innerHTML = `<div class="odd-wrap choices n${t.pics.length}">${t.pics.map((p, k) => `<button class="choice card pic-card" data-k="${k}">${picSvg(p.id)}</button>`).join('')}</div>`;
  fitThumbs(root);
  const right = t.pics.findIndex(p => p.id === t.odd);
  api.setAnswer(root.querySelector(`.choice[data-k="${right}"]`), { teach: () => api.say(T.passt_tipp(t.cat)) });
  // Fips sagt, warum – und das stimmt immer: „Der Apfel! Die anderen sind Tiere."
  choose(root, '.choice', c => t.pics[Number(c.dataset.k)].id === t.odd, api, { say: T.passt_why(t.odd, t.cat) });
}

/* ---------- Fahnen-Muster ---------- */

function mountMuster(root, t, api) {
  root.innerHTML = `<div class="pattern-wrap">
    <div class="garland n${t.seq.length}"><span class="garland-rope"></span>${t.seq.map(c => `<span class="flag-slot">${pennantSvg(c)}</span>`).join('')}<span class="flag-slot empty"></span></div>
    <div class="choices">${t.options.map(c => `<button class="choice card flag-choice" data-c="${c}">${pennantSvg(c)}</button>`).join('')}</div>
  </div>`;
  const flags = [...root.querySelectorAll('.flag-slot:not(.empty)')];
  const slot = root.querySelector('.flag-slot.empty');
  const right = root.querySelector(`.choice[data-c="${t.answer}"]`);
  // Fips liest das Muster vor („Rot, blau, rot, blau …") – auf Stufe 1 und 2 immer, sonst als Hilfe.
  const read = async () => {
    for (let k = 0; k < flags.length; k++) {
      if (!api.alive()) return;
      flags[k].classList.add('help-count');
      await Promise.race([api.talk(COLOR_WORDS[t.seq[k]][0]), wait(1100)]);
      flags[k].classList.remove('help-count');
    }
  };
  if (t.readAloud) api.ready.then(() => api.listen(read()));
  api.setAnswer(right, { teach: read });
  api.setDemo(() => [right, slot]);
  const put = choice => {
    if (root.classList.contains('solved')) return false;
    if (choice.dataset.c !== t.answer) { api.wrong({ target: choice }); return false; }
    root.classList.add('solved');
    slot.classList.remove('empty');
    slot.innerHTML = pennantSvg(t.answer);
    slot.classList.add('pop');
    choice.classList.add('placed');
    sfx('place');
    api.correct({ target: slot, say: T.muster_done(t.answer), keep: true }).then(() => api.done());
    return true;
  };
  tapOrDrag(root, '.flag-choice:not(.placed)', '.flag-slot.empty', put);
}

/* ---------- Was kommt zuerst? ---------- */

function mountAblauf(root, t, api) {
  // Plätze ohne Zahlen: eine Fußspur von links nach rechts zeigt die Richtung.
  const steps = '<i class="seq-steps"><b></b><b></b></i>';
  const slotsHtml = t.firstOnly ? '' : `<div class="seq-slots">${t.frames.map((_, k) => `<span class="seq-slot" data-k="${k}"></span>`).join(steps)}</div>`;
  root.innerHTML = `<div class="seq-wrap">
    ${slotsHtml}
    <div class="choices">${t.shuffled.map(f => `<button class="choice card seq-card" data-f="${f}">${seqSvg(t.id, f)}</button>`).join('')}</div>
  </div>`;
  const finish = target => {
    root.classList.add('solved');
    markSeen('ablauf:' + t.id);
    api.correct({ target, say: SEQ_TEXT[t.id], keep: true }).then(() => api.done());
  };
  // Stufe 1: nur das erste Bild antippen.
  if (t.firstOnly) {
    api.setAnswer(root.querySelector('.seq-card[data-f="0"]'));
    root.querySelector('.choices').addEventListener('click', e => {
      const c = e.target.closest('.seq-card');
      if (!c || root.classList.contains('solved')) return;
      if (c.dataset.f === '0') { sfx('place'); finish(c); } else api.wrong({ target: c });
    });
    return;
  }
  const slots = [...root.querySelectorAll('.seq-slot')];
  let placed = 0;
  const nextFrame = () => t.frames[placed];
  const cardOf = f => root.querySelector(`.seq-card[data-f="${f}"]`);
  api.setAnswer(cardOf(nextFrame()));
  api.setDemo(() => [cardOf(nextFrame()), slots[placed]]);
  const put = c => {
    if (!c || c.classList.contains('placed') || root.classList.contains('solved')) return false;
    if (Number(c.dataset.f) !== nextFrame()) { api.wrong({ target: c }); return false; }
    root.querySelectorAll('.glow').forEach(g => g.classList.remove('glow'));
    c.classList.add('placed');
    slots[placed].innerHTML = seqSvg(t.id, nextFrame());
    slots[placed].classList.add('filled');
    placed++;
    sfx('place');
    api.progress();
    if (placed === t.frames.length) finish(root.querySelector('.seq-slots'));
    else api.setAnswer(cardOf(nextFrame()));
    return true;
  };
  tapOrDrag(root, '.seq-card:not(.placed)', '.seq-slot:not(.filled)', put);
}

/* ---------- Auf, unter, neben ---------- */

function mountRaum(root, t, api) {
  // „Neben" gilt auf beiden Seiten des Tisches; die Kiste steht deutlich davon weg.
  const zone = z => (z === 'neben'
    ? `<button class="raum-zone z-neben" data-z="neben" aria-label="${WHERE.neben}"></button><button class="raum-zone z-neben2" data-z="neben" aria-label="${WHERE.neben}"></button>`
    : `<button class="raum-zone z-${z}" data-z="${z}" aria-label="${WHERE[z]}"></button>`);
  root.innerHTML = `<div class="raum-wrap">
    <div class="raum-scene">
      <svg class="raum-art" viewBox="0 0 600 340" aria-hidden="true"><g stroke="#3d2b4a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
        <path d="M10 330 H590" stroke-width="7"/>
        <rect x="110" y="150" width="220" height="22" rx="6" fill="#c27a3e"/><path d="M132 172 V328 M308 172 V328" stroke-width="16"/><path d="M132 172 V328 M308 172 V328" stroke="#c27a3e" stroke-width="6"/>
        ${t.places.includes('in') ? '<path d="M474 236 H586 L578 328 H482Z" fill="#a8683a"/><path d="M470 236 H590" stroke-width="10"/><path d="M482 270 H578" stroke="#8a5428" stroke-width="4"/>' : ''}
      </g></svg>
      ${t.places.map(zone).join('')}
    </div>
    <div class="raum-start">${t.start ? '' : `<button class="raum-thing">${thingSvg(t.thing, '#4aa3ff')}</button>`}</div>
  </div>`;
  const scene = root.querySelector('.raum-scene');
  // Stufe 4: das Ding liegt schon irgendwo und muss umgelegt werden.
  // (Es liegt ÜBER dem Platz, nicht darin – sonst würde Antippen als „hierhin gelegt" zählen.)
  if (t.start) scene.insertAdjacentHTML('beforeend', `<span class="raum-at z-${t.start}"><button class="raum-thing">${thingSvg(t.thing, '#4aa3ff')}</button></span>`);
  const thing = root.querySelector('.raum-thing');
  const right = scene.querySelector(`.raum-zone[data-z="${t.where}"]`);
  api.setAnswer(right, { teach: () => api.say(T.raum(t.thing, t.where)) });
  api.setDemo(() => [thing, right]);
  pickAndPlace(root, {
    items: '.raum-thing', targets: '.raum-zone',
    tryPlace(it, z) {
      if (root.classList.contains('solved')) return false;
      if (z.dataset.z !== t.where) { api.wrong({ target: z }); return false; }
      root.classList.add('solved');
      (it.closest('.raum-at') || it).remove();
      z.insertAdjacentHTML('beforeend', `<span class="raum-in">${thingSvg(t.thing, '#4aa3ff')}</span>`);
      sfx('place');
      api.correct({ target: z, say: T.raum_done(t.thing, t.where), keep: true }).then(() => api.done());
      return true;
    },
  });
}

const MOUNT = { farben: mountFarben, paare: mountPaare, schatten: mountSchatten, memory: mountMemory, passt: mountPasst, muster: mountMuster, ablauf: mountAblauf, raum: mountRaum };

const SIG = {
  farben: t => (t.mode === 'wort' ? t.colors.slice().sort().join() + '>' + t.want : t.bins.map(b => b.c + (b.round ? 'o' : '')).sort().map(c => c + t.gems.filter(g => g.c + (g.round ? 'o' : '') === c).length).join()),
  paare: t => JSON.stringify([t.target, t.choices.map(c => JSON.stringify({ ...c, right: undefined })).sort()]),
  schatten: t => t.ids.slice().sort().join(),
  memory: t => t.ids.slice().sort().join(),
  passt: t => t.pics.map(p => p.id).sort().join(),
  muster: t => t.seq.join() + '>' + t.answer,
  ablauf: t => t.id + t.shuffled.join(),
  raum: t => t.thing + t.where + (t.start || ''),
};
const CHOICES = {
  farben: t => (t.mode === 'wort' ? t.colors.length : t.bins.length), paare: t => t.choices.length, schatten: t => t.ids.length, memory: t => t.cards.length,
  passt: t => t.pics.length, muster: t => t.options.length, ablauf: t => t.frames.length, raum: t => t.places.length,
};

const GIFT_PICS = ['pony', 'hund', 'katze', 'huhn', 'ente', 'schwan', 'eule', 'igel', 'hase', 'rose', 'tulpe', 'sonnenblume', 'kuerbis', 'brunnen', 'krone', 'apfel'];
const hasPic = id => GIFT_PICS.includes(id) || !!PICS[id];

// Für tools/audit.mjs: Regeln, die eine Aufgabe erfüllen muss, damit sie nicht zu leicht (oder falsch) ist.
const CHECK = {
  // Jeder falsche Schild unterscheidet sich in genau einer Sache vom richtigen (sonst sieht man es sofort).
  paare: t => {
    const keys = ['color', 'emblem', 'ecolor', 'count', 'stripe'];
    const bad = t.choices.filter(c => !c.right).find(c => keys.filter(k => c[k] !== t.target[k]).length !== 1);
    return bad ? 'ein falscher Schild unterscheidet sich in mehr als einer Sache' : null;
  },
  // Die Karten liegen nie schon richtig (Stufe 1 fragt nur nach dem ersten Bild – das darf überall liegen).
  ablauf: t => (!t.firstOnly && t.shuffled.join() === t.frames.join() ? 'Bildfolge liegt schon richtig' : null),
  // Mindestens zwei ganze Wiederholungen des Musters (Klein drei), und das Muster ist eindeutig
  muster: t => (t.seq.length < t.unitLen * (t.step === 0 ? 3 : 2) ? 'zu wenige Wiederholungen im Muster'
    : period([...t.seq, t.answer]) !== period(t.seq) ? 'Muster nicht eindeutig' : null),
  // Klare Gruppen: keine „Dinge", kein Pilz, kein Hufeisen; das falsche Bild gehört wirklich nicht dazu
  passt: t => (t.pics.some(p => ['pilz', 'hufeisen', 'fisch', 'huhn', 'ente', 'hase', 'ei'].includes(p.id)) ? 'mehrdeutiges Bild in „Was gehört nicht dazu?"'
    : GROUPS[t.cat].includes(t.odd) ? 'das falsche Bild gehört doch dazu'
      : t.pics.filter(p => p.id !== t.odd).some(p => !GROUPS[t.cat].includes(p.id)) ? 'Gruppe gemischt' : null),
  // Alle Bilder gibt es wirklich
  schatten: t => (t.ids.some(id => !hasPic(id)) ? 'Bild fehlt' : null),
  memory: t => (t.ids.some(id => !hasPic(id)) ? 'Bild fehlt' : null),
};

export const wald = {
  makeTasks,
  check: t => (CHECK[t.kind] ? CHECK[t.kind](t) : null),
  sig: t => t.kind + ':' + SIG[t.kind](t),
  choices: t => CHOICES[t.kind](t),
  prompt,
  mount: (root, t, api) => MOUNT[t.kind](root, t, api),
  texts: t => [prompt(t), T.memory_look, ...Object.values(COLOR_WORDS).map(c => c[0]),
    t.kind === 'ablauf' ? SEQ_TEXT[t.id] : '', t.kind === 'passt' ? [T.passt_why(t.odd, t.cat), T.passt_tipp(t.cat)] : '', t.kind === 'muster' ? T.muster_done(t.answer) : '',
    t.kind === 'raum' ? T.raum_done(t.thing, t.where) : '', t.kind === 'paare' ? T.paare_tipp : '', t.kind === 'farben' && t.mode === 'zwei' ? T.farben2_a : '',
    ...(t.ids || []).map(nameIt)].filter(Boolean),
};
