// Schatzkammer: Zählen, In die Kiste, Auf einen Blick, Zahlen kennen, Wo sind mehr?, Einer kommt dazu,
// Turmtreppe, Formen erkennen, Groß und klein.
// Mengen über fünf werden auch in der Zehner-Kiste (2 × 5) gezeigt. Keine Rechenzeichen.
// Hilfe bringt etwas bei: Fips zählt noch einmal mit, bevor die Antwort leuchtet.
import { pick, rnd, shuffle, scatter, wait, shake, popIn } from '../engine/util.js';
import { sfx } from '../engine/audio.js';
import { T, NUM } from '../content/texts.js';
import { thingSvg, dieSvg, basketSvg, basketFrontSvg, seesawSvg, clothSvg, fingersSvg, shapeSvg, stairsSvg, GEM_COLORS } from '../art/things.js';
import { PIPS } from '../art/things.js';
import { leastSeenFirst, markSeen } from '../engine/storage.js';
import { oneFinger } from './drag.js';

/** Antworten, die erst nach einer Frage erscheinen („Wie viele sind es?“): Sie hüpfen herein, wenn Fips fertig ist. */
const showChoices = el => { el.hidden = false; popIn([...el.querySelectorAll('.choice')]); };

const KINDS = ['edelstein', 'apfel', 'krone', 'hufeisen'];
const TASKS = 5;

// Zahlenräume je Stufe (0, 1 = Klein; 2, 3 = Groß)
const RANGE = {
  zaehlen: [[2, 4], [3, 6], [5, 10], [8, 20]],
  einpacken: [[2, 3], [3, 5], [4, 8], [6, 10]],
  blick: [[1, 4], [1, 5], [2, 6], [3, 6]],
  mehr: [[1, 5], [1, 6], [2, 10], [2, 10]],
  ziffer: [[1, 3], [1, 5], [2, 7], [4, 10]],   // nur Groß (Stufe 3 und 4)
  dazu: [[1, 4], [1, 5], [2, 7], [3, 8]],     // Startmenge; dazu oder weg kommen 1 (Groß auch 2)
  treppe: [[1, 6], [1, 6], [1, 6], [3, 10]],  // erste Zahl der Treppe (fünf Stufen): bis 10, dann bis 14
};
// Immer mindestens drei Antworten – bei zweien rät man zu leicht richtig.
const CHOICES = [3, 3, 3, 3];

/** Verschiedene Zahlen aus einem Bereich, selten Geübtes zuerst; bei kleinem Bereich auch doppelt. */
function numbers(kind, [lo, hi], count) {
  const all = [];
  for (let n = lo; n <= hi; n++) all.push(n);
  let out = leastSeenFirst(all, n => `${kind}:${n}`);
  while (out.length < count) out = out.concat(shuffle(all));
  return out.slice(0, count);
}

/**
 * Falsche Auswahl-Zahlen: nicht zu nah (Klein: Abstand 2), nicht kleiner als 1, nicht größer als max.
 * Reicht das nicht, wird der Bereich etwas erweitert. Die nächstgelegenen Zahlen kommen zuerst dran.
 */
function distractors(n, count, gap, max) {
  const near = (g, m) => {
    const out = [];
    for (let d = g; d <= g + 4; d++) shuffle([n - d, n + d]).forEach(v => { if (v >= 1 && v <= m) out.push(v); });
    return out;
  };
  let pool = near(gap, max);
  if (pool.length < count) pool = [...new Set([...pool, ...near(gap, Math.min(20, max + 3)), ...near(1, Math.min(20, max + 3))])];
  return pool.slice(0, count);
}

/* ---------- Aufgaben ---------- */

function makeTasks({ kind }, step) {
  if (kind === 'formen') return makeFormen(step);
  if (kind === 'groesse') return makeGroesse(step);
  const range = RANGE[kind][step];
  const nums = numbers(kind, range, TASKS);
  const things = shuffle([...KINDS, ...KINDS]);
  // Wo sind mehr? Ab „Groß" gibt es „gleich viele" – an zufälligen Stellen, auf Stufe 4 zweimal.
  const equalAt = kind === 'mehr' && step >= 2 ? shuffle([0, 1, 2, 3, 4]).slice(0, step === 3 ? 2 : 1) : [];
  return nums.map((n, i) => {
    const thing = things[i];
    const color = pick(GEM_COLORS);
    if (kind === 'zaehlen') {
      const gap = step === 0 ? 2 : 1;
      const max = Math.min(20, range[1] + 2);
      const others = distractors(n, CHOICES[step] - 1, gap, max);
      // Antworten als Mengen in der Kiste (bis 20 in zwei Zehnerfeldern – zweistellige Zahlen lesen ist Schulstoff).
      // Groß zählt allein (Fips ist still).
      return { kind, step, n, thing, color, options: shuffle([n, ...others]), digits: false, alone: step >= 2 };
    }
    if (kind === 'blick') {
      const others = distractors(n, CHOICES[step] - 1, step === 0 ? 2 : 1, 6);
      // Verschiedene Darstellungen: Würfelbild, Reihe, Finger, durcheinander. Auf Stufe 4 nur kurz zu sehen.
      // Nie dasselbe Würfelbild auf den Karten – sonst ist es Bilder-Vergleichen statt Mengen-Erkennen.
      const layout = [['row', 'fingers'], ['row', 'fingers', 'scatter'], ['scatter', 'fingers'], ['scatter', 'fingers', 'row']][step][i % [2, 3, 2, 3][step]];
      return { kind, step, n, thing, color, options: shuffle([n, ...others]), layout, flash: step === 3 };
    }
    // In die Kiste: Das Kind muss selbst aufhören und auf den grünen Knopf tippen. Auf Stufe 1 zeigen Punkte, wie viele.
    // Die Kiste hat immer Platz für mehr, als hineingehört – man kann also auch zu viele hineinlegen.
    if (kind === 'einpacken') return { kind, step, n, thing, color, slots: n >= 8 ? 20 : n >= 4 ? 10 : 5, pile: Math.min(12, n + rnd(2, 4)), dots: step === 0, first: i === 0, alone: step >= 2 };
    // Zahlen kennen: Menge -> Zahl, oder Zahl -> Menge (abwechselnd)
    if (kind === 'ziffer') {
      const others = distractors(n, 2, 1, range[1]);
      return { kind, step, n, thing, color, mode: i % 2 ? 'menge' : 'zahl', options: shuffle([n, ...others]) };
    }
    // Einer kommt dazu / geht weg. Groß: Ein Tuch deckt die Kiste zu – dann muss man im Kopf weiterzählen.
    if (kind === 'dazu') {
      const by = step === 3 && Math.random() < 0.4 ? 2 : 1;
      const plus = step === 0 || Math.random() < 0.55 || n - by < 1;
      const result = plus ? n + by : n - by;
      const others = distractors(result, 2, step <= 1 ? 2 : 1, 10);
      return { kind, step, n, by, plus, result, thing, color, options: shuffle([result, ...others]), cover: step >= 2 };
    }
    // Turmtreppe: fünf Stufen mit Zahlen, eine fehlt. Fips liest bis zur Lücke vor.
    // Die falschen Karten stehen NICHT auf der Treppe – sonst findet man die richtige ohne Zahlen (die einzige, die fehlt).
    if (kind === 'treppe') {
      const start = n;
      const missing = step === 3 ? rnd(1, 4) : rnd(1, 3);
      const want = start + missing;
      const onStairs = new Set(Array.from({ length: 5 }, (_, k) => start + k));
      const pool = shuffle([...new Set([want - 2, want + 2, want - 3, want + 3, start - 1, start + 5, start - 2, start + 6])].filter(v => v >= 1 && v <= 20 && v !== want && !onStairs.has(v)));
      return { kind, step, start, missing, n: want, options: shuffle([want, ...pool.slice(0, 2)]), readAloud: true };
    }
    // Wo sind mehr? Zwei Mengen mit Abstand (Klein mindestens 2). Klein fragt nur „mehr".
    const gap = step === 3 ? 1 : 2;
    const [lo, hi] = range;
    const small = Math.min(Math.max(lo, n - gap), hi - gap);
    const withEqual = step >= 2;
    const equal = equalAt.includes(i);
    const big = equal ? small : rnd(small + gap, Math.min(hi, small + gap + 3));
    const [a, b] = Math.random() < 0.5 ? [small, big] : [big, small];
    const q = step <= 1 ? 'mehr' : pick(['mehr', 'weniger']);
    const fruit = step === 0 ? 'apfel' : pick(['apfel', 'apfel', 'edelstein', 'krone']);
    return { kind, step, q, a, b, thing: fruit, equal, withEqual, introEqual: withEqual && i === 0 };
  });
}

// Formen erkennen: Klein Kreis, Dreieck, Quadrat; Groß mehr Formen, gedreht, mit ähnlichen daneben.
const SHAPE_SETS = [['kreis', 'dreieck', 'quadrat'], ['kreis', 'dreieck', 'quadrat', 'herz', 'stern'],
  ['kreis', 'dreieck', 'quadrat', 'rechteck', 'herz', 'stern'], ['kreis', 'dreieck', 'quadrat', 'rechteck', 'herz', 'stern']];
// Ähnliche Form daneben (Stufe 4) – aber nie Quadrat neben dem gesuchten Rechteck: Ein Quadrat IST ein Rechteck.
const CONFUSE = { quadrat: 'rechteck', dreieck: 'stern', stern: 'dreieck', kreis: 'herz', herz: 'kreis' };
function makeFormen(step) {
  const set = SHAPE_SETS[step];
  const n = step >= 2 ? 4 : 3;
  const targets = leastSeenFirst(set, s => 'form:' + s);
  return Array.from({ length: TASKS }, (_, i) => {
    const target = targets[i % targets.length];
    let others = shuffle(set.filter(s => s !== target && !(target === 'rechteck' && s === 'quadrat')));
    if (step === 3 && set.includes(CONFUSE[target])) others = [CONFUSE[target], ...others.filter(s => s !== CONFUSE[target])];
    const shapes = shuffle([target, ...others.slice(0, n - 1)]);
    const colors = shuffle(GEM_COLORS);
    // Gedreht wird erst ab „Groß"; ein Quadrat höchstens leicht (stark gedreht sieht es aus wie eine Raute).
    const rotOf = s => (step < 2 ? 0 : s === 'quadrat' ? pick([0, 10, -15, 20]) : pick([0, 15, 30, -20, 45, 90]));
    return {
      kind: 'formen', step, target, intro: step <= 1 && i === 0,
      cards: shapes.map((s, k) => ({ s, color: colors[k % colors.length], rot: rotOf(s), size: step >= 1 ? pick([0.7, 0.85, 1]) : 1 })),
    };
  });
}

// Groß und klein: Stufe 1 zwei Dinge (groß/klein), dann drei und vier (größte/kleinste), Stufe 4 vier ordnen.
function makeGroesse(step) {
  const n = [2, 3, 4, 4][step];
  const SIZES = { 2: [1, 0.55], 3: [1, 0.74, 0.5], 4: [1, 0.84, 0.68, 0.52] };
  return Array.from({ length: TASKS }, (_, i) => {
    const thing = KINDS[(i + rnd(0, 3)) % KINDS.length];
    const sizes = shuffle(SIZES[n]);
    const ask = step === 0 ? pick(['gross', 'klein']) : step === 3 ? 'ordnen' : pick(['groesste', 'kleinste']);
    return { kind: 'groesse', step, thing, color: pick(GEM_COLORS), sizes, ask };
  });
}

function prompt(t) {
  switch (t.kind) {
    case 'zaehlen': return t.alone ? T.zaehlen_allein : T.zaehlen;
    case 'einpacken': return t.first ? [T.einpacken(t.n, t.thing), T.fertig] : T.einpacken(t.n, t.thing);
    case 'blick': return t.flash ? T.blick_schnell : T.blick;
    case 'mehr': {
      if (!t.withEqual) return T.mehr;
      const q = t.q === 'mehr' ? T.mehr_gleich : T.weniger_gleich;
      return t.introEqual ? [q, T.gleich_hier] : q;
    }
    case 'ziffer': return t.mode === 'zahl' ? T.zahl_welche : T.zahl_zeigen(t.n);
    case 'dazu': return T.dazu_look;
    case 'treppe': return t.missing === 4 ? T.treppe_weiter : T.treppe;
    case 'formen': return T.form_wo(t.target);
    case 'groesse': return t.ask === 'ordnen' ? T.ordnen_groesse : T.groesse(t.thing, t.ask);
    default: return '';
  }
}

/* ---------- Bausteine ---------- */

/** Zehner-Kiste (oder Fünfer, Zwanziger) als HTML: Fächer, die gefüllt sein können. */
function frameHtml(slots, filled, thing, color) {
  if (slots > 10) return `<span class="frame-pair">${frameHtml(10, Math.min(10, filled), thing, color)}${frameHtml(10, Math.max(0, filled - 10), thing, color)}</span>`;
  const rows = slots > 5 ? 2 : 1;
  let cells = '';
  for (let i = 0; i < slots; i++) cells += `<span class="slot">${i < filled ? thingSvg(thing, color) : ''}</span>`;
  return `<span class="frame rows-${rows}">${cells}</span>`;
}
const slotsFor = max => (max > 10 ? 20 : max > 5 ? 10 : 5);

/** Ein Ding als Knopf an einer Stelle (Prozent). */
const itemHtml = (t, p, size, i) => `<button class="item" data-i="${i}" style="left:${p.x}%;top:${p.y}%;--size:${size}vmin">${thingSvg(t.thing, t.thing === 'edelstein' ? GEM_COLORS[i % GEM_COLORS.length] : t.color)}<b class="badge"></b></button>`;

/** Positionen für n Dinge in einem Feld (Prozent), ohne Überlappung. */
function positions(n, w, hgt, size) {
  return scatter(n, w, hgt, size * 1.25).map(p => ({ x: (p.x / w) * 100, y: (p.y / hgt) * 100 }));
}

const digitCard = v => `<span class="digit">${v}</span>`;

/** Fips zählt mit und zeigt dabei auf jedes Ding (Hilfe, die etwas beibringt). */
async function countAlong(api, nodes, from = 0) {
  for (let k = 0; k < nodes.length; k++) {
    if (!api.alive()) return;
    const n = nodes[k];
    n.classList.add('help-count');
    sfx('count');
    await Promise.race([api.talk(NUM[from + k + 1]), wait(1200)]);
    n.classList.remove('help-count');
  }
}

/** Auswahl-Karten: tippen, richtig oder falsch. */
function choose(root, choices, want, api, { say, seen, onRight } = {}) {
  choices.addEventListener('click', e => {
    const c = e.target.closest('.choice');
    if (!c || root.classList.contains('solved')) return;
    if (Number(c.dataset.v) === want) {
      root.classList.add('solved');
      if (seen) markSeen(seen);
      if (onRight) onRight();
      api.correct({ target: c, say: say || T.genau(want) }).then(() => api.done());
    } else api.wrong({ target: c, say: Math.abs(Number(c.dataset.v) - want) === 1 ? T.close : undefined });   // „Fast!" nur, wenn es knapp war
  });
}

/* ---------- Edelsteine zählen ---------- */

function mountZaehlen(root, t, api) {
  // Das Feld ist 78 vmin breit: 1 Einheit = 0,78 vmin. Viele Dinge -> etwas kleiner, aber nie winzig.
  const size = t.n <= 5 ? 13 : t.n <= 10 ? 10.5 : 8;
  const pos = positions(t.n, 100, 58, size / 0.78 * (t.n <= 10 ? 1.25 : 1.12));   // bis zehn: mindestens etwa 40 px Abstand
  const slots = slotsFor(Math.max(...t.options));
  const choice = v => (t.digits ? digitCard(v) : frameHtml(slots, v, t.thing, t.color));
  root.innerHTML = `<div class="count-wrap">
    <div class="field panel">${pos.map((p, i) => itemHtml(t, p, size, i)).join('')}</div>
    <div class="choices n${t.options.length} ${t.digits ? 'digits' : ''} s${slots}" hidden>${t.options.map(v => `<button class="choice card" data-v="${v}">${choice(v)}</button>`).join('')}</div>
  </div>`;
  const items = [...root.querySelectorAll('.item')];
  const choices = root.querySelector('.choices');
  api.setDemo([items[0]]);
  let counted = 0;
  items.forEach(it => it.addEventListener('click', () => {
    if (it.classList.contains('counted')) { it.classList.add('again'); setTimeout(() => it.classList.remove('again'), 400); return; }
    counted++;
    it.classList.add('counted');
    // Klein: die Zahl steht am Ding und Fips zählt mit. Groß: nur ein Haken-Punkt, das Kind zählt selbst.
    it.querySelector('.badge').textContent = t.alone ? '' : counted;
    if (!t.alone) api.count(NUM[counted]); else sfx('count');
    api.progress();
    if (counted === t.n) ask();
  }));

  async function ask() {
    await wait(700);
    if (!api.alive()) return;
    const right = choices.querySelector(`[data-v="${t.n}"]`);
    api.setAnswer(right, {
      teach: async () => {
        await api.say(T.nochmal_zaehlen);
        await countAlong(api, items);
      },
    });
    choose(root, choices, t.n, api, { seen: `zaehlen:${t.n}` });
    // Erst die Frage, dann die Antworten (wie bei jeder Aufgabe)
    await api.prompt(t.digits ? T.wieviele_zahl : T.wieviele);
    if (!api.alive()) return;
    showChoices(choices);
  }
}

/* ---------- In die Kiste ---------- */
// Echtes Zählen: Die Kiste schließt nicht von selbst, und niemand sagt „fertig". Das Kind legt hinein,
// hört auf und tippt auf den grünen Knopf. Zu viele? Antippen in der Kiste holt eins wieder heraus.

function mountEinpacken(root, t, api) {
  // Der Haufen ist 44 vmin breit und hoch: 1 Einheit = 0,44 vmin.
  const size = t.pile > 7 ? 8 : 9.5;
  const pos = positions(t.pile, 100, 100, size / 0.5 * 1.2);
  root.innerHTML = `<div class="pack-wrap">
    <div class="pile panel">${pos.map((p, i) => itemHtml(t, p, size, i)).join('')}</div>
    <div class="box">${t.dots ? `<div class="box-target">${Array.from({ length: t.n }, () => '<i></i>').join('')}</div>` : ''}
      <div class="crate">${frameHtml(t.slots, 0, t.thing, t.color)}</div>
      <button class="round-btn green check" aria-label="Fertig">${closeBoxIcon()}</button>
    </div>
  </div>`;
  const pile = root.querySelector('.pile');
  const box = root.querySelector('.box');
  const check = root.querySelector('.check');
  const slots = [...root.querySelectorAll('.slot')];
  const items = [...pile.querySelectorAll('.item')];
  const inBox = [];   // Indizes der Dinge in der Kiste, in Reihenfolge der Fächer
  let finished = false;
  const colorOf = i => (t.thing === 'edelstein' ? GEM_COLORS[i % GEM_COLORS.length] : t.color);
  api.setDemo(() => [items[0], slots[0]]);

  function redraw() {
    slots.forEach((slot, k) => {
      const i = inBox[k];
      slot.innerHTML = i === undefined ? '' : thingSvg(t.thing, colorOf(i));
      slot.dataset.i = i === undefined ? '' : i;
      slot.classList.toggle('filled', i !== undefined);
    });
    const answer = inBox.length === t.n ? check : inBox.length > t.n ? slots[inBox.length - 1] : pile.querySelector('.item:not(.placed)');
    api.setAnswer(answer, {
      teach: async () => {
        // Was ist schon drin? Fips zählt die Fächer, dann sagt er, wie viele es sein sollen.
        if (inBox.length) await countAlong(api, slots.slice(0, inBox.length));
        if (inBox.length !== t.n) await api.say(inBox.length > t.n ? T.zuviel : inBox.length === 0 ? T.leer(t.n) : T.brauchen(inBox.length, t.n));
      },
    });
  }

  function put(it) {
    if (finished || it.classList.contains('placed')) return;
    if (inBox.length >= slots.length) { sfx('wrong'); shake(box); return; }
    const from = it.getBoundingClientRect();
    inBox.push(Number(it.dataset.i));
    it.classList.add('placed');
    redraw();
    // Fliegen lassen: das Ding im Fach startet dort, wo es angetippt wurde.
    const slot = slots[inBox.length - 1];
    const to = slot.getBoundingClientRect();
    const svg = slot.firstElementChild;
    svg.style.transform = `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${from.top + from.height / 2 - (to.top + to.height / 2)}px)`;
    svg.getBoundingClientRect();
    svg.style.transition = 'transform .35s cubic-bezier(.3,1.4,.6,1)';
    svg.style.transform = '';
    sfx('place');
    // Klein zählt Fips mit, Groß zählt das Kind selbst.
    if (!t.alone) api.count(NUM[inBox.length]);
    api.progress();
  }

  function takeOut(slot) {
    if (finished || slot.dataset.i === '') return;
    const i = Number(slot.dataset.i);
    inBox.splice(inBox.indexOf(i), 1);
    items[i].classList.remove('placed');
    items[i].style.visibility = '';
    sfx('pop');
    redraw();
    if (inBox.length && !t.alone) api.count(NUM[inBox.length]);
    api.progress();
  }

  box.addEventListener('click', e => {
    const slot = e.target.closest('.slot');
    if (slot) { takeOut(slot); return; }
    if (!e.target.closest('.check') || finished) return;
    if (inBox.length === t.n) {
      finished = true;
      box.classList.add('full');
      markSeen(`einpacken:${t.n}`);
      api.correct({ target: box, say: T.eingepackt(t.n, t.thing) }).then(() => api.done());
    } else {
      const say = inBox.length > t.n ? T.zuviel : inBox.length === 0 ? T.leer(t.n) : T.brauchen(inBox.length, t.n);
      api.wrong({ target: box, say });
    }
  });

  // Antippen legt ein Ding hinein; Ziehen geht auch. Immer nur ein Finger, die aufgelegte Hand zählt nicht (drag.js).
  // Das Ding ist per CSS mittig gesetzt (translate: -50% -50%) – beim Ziehen bleibt es so unter dem Finger.
  const free = it => { it.classList.remove('dragging'); it.style.translate = ''; };
  oneFinger(pile, {
    items: '.item',
    canStart: it => !finished && !it.classList.contains('placed'),
    onDragStart: it => it.classList.add('dragging'),
    onDrag: (it, dx, dy) => { it.style.translate = `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`; },
    onTap: it => { if (!finished && !it.classList.contains('placed')) put(it); },
    onCancel: it => { free(it); it.classList.add('back'); setTimeout(() => it.classList.remove('back'), 300); },
    onDrop(it, ev) {
      free(it);
      const r = box.getBoundingClientRect();
      const inside = ev.clientX > r.left - 40 && ev.clientX < r.right + 40 && ev.clientY > r.top - 40 && ev.clientY < r.bottom + 40;
      if (inside) put(it); else { it.classList.add('back'); setTimeout(() => it.classList.remove('back'), 300); }
    },
  });
  redraw();
}

/** Der „Fertig"-Knopf zeigt eine Kiste, deren Deckel zugeht – kein Haken. */
const closeBoxIcon = () => `<svg class="icon box-icon" viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M7 20 H33 V34 H7Z" fill="currentColor" fill-opacity=".25"/><path d="M5 15 L35 11 L35 16 L5 20Z" fill="currentColor"/><path d="M20 4 V9 M16 6 L20 9 L24 6"/></g></svg>`;

/* ---------- Zahlen kennen ---------- */

function mountZiffer(root, t, api) {
  const slots = slotsFor(t.n);
  const shown = t.mode === 'zahl'
    ? `<div class="show-amount panel">${frameHtml(slots, t.n, t.thing, t.color)}</div>`
    : `<div class="show-digit panel">${digitCard(t.n)}</div>`;
  const choice = v => (t.mode === 'zahl' ? digitCard(v) : cardHtml(v, { color: t.color, layout: 'scatter', thing: t.thing }));
  root.innerHTML = `<div class="look-wrap">${shown}
    <div class="choices n3">${t.options.map(v => `<button class="choice card square" data-v="${v}">${choice(v)}</button>`).join('')}</div></div>`;
  const choices = root.querySelector('.choices');
  const right = choices.querySelector(`[data-v="${t.n}"]`);
  api.setAnswer(right, {
    teach: async () => {
      // Menge -> Zahl: Fips zählt die Kiste. Zahl -> Menge: Fips zählt bis zur Zahl, die Dinge der richtigen Karte leuchten mit.
      if (t.mode === 'zahl') await countAlong(api, [...root.querySelectorAll('.show-amount .slot')].slice(0, t.n));
      else await countAlong(api, [...right.querySelectorAll('.dot')]);
    },
  });
  choose(root, choices, t.n, api, { seen: `ziffer:${t.n}` });
}

/* ---------- Einer kommt dazu ---------- */

function mountDazu(root, t, api) {
  const slots = slotsFor(Math.max(t.n, t.result));
  // Klein: Antworten als Mengen (durcheinander, also wirklich zählen); Groß: als Zahlen.
  const choice = v => (t.step >= 2 ? digitCard(v) : cardHtml(v, { color: t.color, layout: 'scatter', thing: t.thing }));
  root.innerHTML = `<div class="look-wrap">
    <div class="show-amount panel dazu">${frameHtml(slots, t.n, t.thing, t.color)}${t.cover ? `<span class="tuch">${clothSvg()}</span>` : ''}</div>
    <div class="choices n3" hidden>${t.options.map(v => `<button class="choice card square" data-v="${v}">${choice(v)}</button>`).join('')}</div></div>`;
  const amount = root.querySelector('.show-amount');
  const cells = [...root.querySelectorAll('.show-amount .slot')];
  const choices = root.querySelector('.choices');
  const uncover = () => amount.classList.remove('covered');
  (async () => {
    await api.ready;
    await wait(t.cover ? 1600 : 500);   // Groß: erst in Ruhe ansehen, dann kommt das Tuch
    if (!api.alive()) return;
    if (t.cover) {
      await api.say(T.zudecken);
      if (!api.alive()) return;
      amount.classList.add('covered');
      sfx('whoosh');
      await wait(700);
    }
    if (!api.alive()) return;
    api.say(T.dazu(t.thing, t.by, t.plus));
    for (let k = 0; k < t.by; k++) {
      if (t.plus) {
        const cell = cells[t.n + k];
        cell.innerHTML = thingSvg(t.thing, t.color);
        cell.firstElementChild.classList.add('fly-in');
      } else {
        const cell = cells[t.n - 1 - k];
        cell.firstElementChild && cell.firstElementChild.classList.add('fly-out');
      }
      sfx(t.plus ? 'place' : 'whoosh');
      await wait(800);
      if (!api.alive()) return;
    }
    await wait(700);
    if (!api.alive()) return;
    await api.prompt(T.jetzt);
    if (!api.alive()) return;
    showChoices(choices);
  })();
  api.setAnswer(choices.querySelector(`[data-v="${t.result}"]`), {
    teach: async () => {
      uncover();
      await wait(500);
      await countAlong(api, cells.filter(c => c.firstElementChild && !c.firstElementChild.classList.contains('fly-out')));
    },
  });
  choose(root, choices, t.result, api, { seen: `dazu:${t.n}${t.plus ? '+' : '-'}${t.by}`, onRight: uncover });
}

/* ---------- Auf einen Blick ---------- */

/** Eine Menge auf einer Karte: Würfelbild, Reihe, Finger oder durcheinander. */
function cardHtml(v, t) {
  if (t.layout === 'fingers') return `<span class="mini fingers">${fingersSvg(v)}</span>`;
  // Mehr als fünf lose verstreut kann man kaum zählen: dann im Zehnerfeld
  if (t.layout === 'scatter' && v > 5) return `<span class="mini framed">${frameHtml(10, v, t.thing || 'edelstein', t.color)}</span>`;
  let pts;
  if (t.layout === 'pips' && PIPS[v]) pts = PIPS[v].map(([x, y]) => ({ x, y }));
  else if (t.layout === 'row') {
    const per = v > 5 ? Math.ceil(v / 2) : v;
    pts = Array.from({ length: v }, (_, k) => ({ x: per === 1 ? 50 : 14 + (k % per) * 72 / (per - 1), y: v > 5 ? (k < per ? 34 : 68) : 50 }));
  } else pts = positions(v, 100, 100, v > 6 ? 21 : 26);
  return `<span class="mini">${pts.map(p => `<span class="dot" style="left:${p.x}%;top:${p.y}%">${thingSvg(t.thing || 'edelstein', t.color)}</span>`).join('')}</span>`;
}

function mountBlick(root, t, api) {
  root.innerHTML = `<div class="look-wrap">
    <div class="die-holder">${'<div class="big-die">' + dieSvg(t.n) + '</div>'}${t.flash ? `<span class="tuch die-tuch">${clothSvg()}</span>` : ''}</div>
    <div class="choices">${t.options.map(v => `<button class="choice card square" data-v="${v}">${cardHtml(v, t)}</button>`).join('')}</div>
  </div>`;
  const holder = root.querySelector('.die-holder');
  const choices = root.querySelector('.choices');
  // Stufe 4: Der Würfel ist erst nach der Ansage zu sehen, und nur kurz – auf einen Blick erkennen statt abzählen.
  if (t.flash) {
    holder.classList.add('covered');
    api.ready.then(() => wait(300)).then(() => {
      if (!api.alive()) return;
      holder.classList.remove('covered');
      setTimeout(() => { if (api.alive() && !root.classList.contains('solved')) { holder.classList.add('covered'); sfx('whoosh'); } }, 1300);
    });
  }
  api.setAnswer(choices.querySelector(`[data-v="${t.n}"]`), {
    teach: async () => {
      holder.classList.remove('covered');
      await wait(400);
      await countAlong(api, [...holder.querySelectorAll('circle')].filter(c => c.getAttribute('r') === '9'));
    },
  });
  choose(root, choices, t.n, api, { seen: `blick:${t.n}`, onRight: () => holder.classList.remove('covered') });
}

/* ---------- Wo sind mehr? ---------- */

/**
 * Dinge liegen als Haufen IM Korb: Reihen von unten nach oben, leicht versetzt.
 * Maße in vmin (Korb innen etwa 34 breit); zurück kommen Prozent des Bereichs (34 × 30 vmin).
 */
function heap(n, size, jitter) {
  const out = [];
  const per = Math.max(2, Math.floor(34 / (size * 1.06)));
  for (let k = 0; k < n; k++) {
    const row = Math.floor(k / per), col = k % per, inRow = Math.min(per, n - row * per);
    const x = 17 + (col - (inRow - 1) / 2) * size * 1.06 + (row % 2 ? size * 0.3 : 0) + (Math.random() - 0.5) * jitter;
    const yb = size * 0.5 + row * size * 0.8 + (Math.random() - 0.5) * jitter * 0.5;
    out.push({ x: (x / 34) * 100, y: 100 - (yb / 30) * 100 });
  }
  return out;
}

function mountMehr(root, t, api) {
  // Gleich große Dinge auf beiden Seiten – die Größe verrät nichts.
  const max = Math.max(t.a, t.b);
  const size = max <= 4 ? 10 : max <= 6 ? 8.5 : 7;
  // Die untere Reihe steckt etwa zu 40 % im Korb (der Korbrand liegt 14 vmin über dem Boden).
  const bottom = 14 - size * 0.4;
  const side = (n, key) => `<button class="side" data-k="${key}">
      <span class="apples" style="bottom:${bottom}vmin">${heap(n, size, t.step >= 2 ? 1.6 : 0.8).map((p, i) => `<span class="apple" data-i="${i}" style="left:${p.x}%;top:${p.y}%;--size:${size}vmin">${thingSvg(t.thing, GEM_COLORS[i % GEM_COLORS.length])}</span>`).join('')}</span>
      <span class="ordered" hidden>${frameHtml(n > 5 ? 10 : 5, n, t.thing, GEM_COLORS[1])}</span>
      ${basketSvg()}${basketFrontSvg()}
    </button>`;
  const eq = t.withEqual ? `<button class="side equal ${t.introEqual ? 'intro' : ''}" data-k="eq" aria-label="Gleich viele">${seesawSvg(t.thing)}</button>` : '';
  root.innerHTML = `<div class="more-wrap">${side(t.a, 'a')}${eq}${side(t.b, 'b')}</div>`;
  const wrap = root.querySelector('.more-wrap');
  const want = t.equal ? 'eq' : (t.q === 'mehr') === (t.a > t.b) ? 'a' : 'b';
  if (t.introEqual) api.ready.then(() => wrap.querySelector('.equal').classList.remove('intro'));
  // Hilfe: Die Dinge ordnen sich in die Kiste, dann sieht man, wo Plätze frei bleiben.
  const order = () => {
    wrap.querySelectorAll('.side:not(.equal)').forEach(s => { s.querySelector('.apples').hidden = true; s.querySelector('.ordered').hidden = false; });
    sfx('pop');
  };
  api.setAnswer(wrap.querySelector(`[data-k="${want}"]`));
  let ordered = false;
  wrap.addEventListener('click', e => {
    const c = e.target.closest('.side');
    if (!c || root.classList.contains('solved')) return;
    if (c.dataset.k === want) {
      root.classList.add('solved');
      markSeen(`mehr:${Math.max(t.a, t.b)}`);
      api.correct({ target: c, say: t.equal ? T.gleich : undefined }).then(() => api.done());
    } else {
      api.wrong({ target: c });
      // Schon nach dem ersten Fehler: Fips legt die Dinge ordentlich in Reihen – das zählt als Hilfe.
      if (!ordered) {
        ordered = true;
        api.help();
        setTimeout(() => { if (api.alive() && !root.classList.contains('solved')) { order(); api.say(T.ordnen); } }, 900);
      }
    }
  });
}

/* ---------- Turmtreppe ---------- */

function mountTreppe(root, t, api) {
  const nums = Array.from({ length: 5 }, (_, k) => t.start + k);
  root.innerHTML = `<div class="stairs-wrap">
    <div class="stairs">${stairsSvg(nums, t.missing)}</div>
    <div class="choices n3" ${t.readAloud ? 'hidden' : ''}>${t.options.map(v => `<button class="choice card square" data-v="${v}">${digitCard(v)}</button>`).join('')}</div>
  </div>`;
  const choices = root.querySelector('.choices');
  const steps = [...root.querySelectorAll('.stair')];
  // Stufe 3: Fips liest die Treppe bis zur Lücke vor („eins, zwei, drei …"), dann fragt er.
  if (t.readAloud) {
    api.ready.then(async () => {
      await countAlong(api, steps.slice(0, t.missing), t.start - 1);
      if (!api.alive()) return;
      await api.prompt(T.treppe);
      if (!api.alive()) return;
      showChoices(choices);
    });
  }
  api.setAnswer(choices.querySelector(`[data-v="${t.n}"]`), { teach: () => countAlong(api, steps.slice(0, t.missing), t.start - 1) });
  // Daneben: Fips sagt, welche Zahl das war – so lernt das Kind die Zahlen bis 20 kennen.
  choices.addEventListener('click', e => {
    const c = e.target.closest('.choice');
    if (c && Number(c.dataset.v) !== t.n && !root.classList.contains('solved')) api.say(T.zahl_ist(Number(c.dataset.v)));
  }, true);
  choose(root, choices, t.n, api, {
    seen: `treppe:${t.n}`,
    onRight: () => {
      const gap = root.querySelector('.stair.gap text');
      if (gap) gap.textContent = t.n;
      root.querySelector('.stairs').classList.add('climb');
    },
  });
}

/* ---------- Formen erkennen ---------- */

function mountFormen(root, t, api) {
  root.innerHTML = `<div class="shapes-wrap"><div class="choices n${t.cards.length}">${t.cards.map((c, k) => `<button class="choice card square shape-card" data-k="${k}" data-s="${c.s}">${shapeSvg(c.s, c.color, c.rot, c.size)}</button>`).join('')}</div></div>`;
  const choices = root.querySelector('.choices');
  const cards = [...choices.querySelectorAll('.choice')];
  // Klein, erste Aufgabe: Fips stellt die Formen erst vor („Der Kreis! Das Dreieck! …").
  if (t.intro) api.ready.then(() => api.listen((async () => {
    for (const c of cards) { if (!api.alive()) return; c.classList.add('help-count', 'shown'); popIn([c]); await Promise.race([api.talk(T.form_done(c.dataset.s)), wait(1400)]); c.classList.remove('help-count'); }
    await api.say(T.form_wo(t.target));
  })()));
  // Hilfe: Fips sagt, was die Form ausmacht („Ein Dreieck hat drei Ecken.").
  api.setAnswer(choices.querySelector(`[data-s="${t.target}"]`), { teach: () => api.say(T.form_info(t.target)) });
  const card = t.cards.find(c => c.s === t.target);
  choices.addEventListener('click', e => {
    const c = e.target.closest('.choice');
    if (!c || root.classList.contains('solved')) return;
    if (c.dataset.s === t.target) {
      root.classList.add('solved');
      markSeen('form:' + t.target);
      const say = t.target === 'quadrat' && Math.abs(card.rot) >= 10 ? T.form_gedreht : T.form_done(t.target);
      api.correct({ target: c, say, keep: true }).then(() => api.done());
    } else api.wrong({ target: c });
  });
}

/* ---------- Groß und klein ---------- */

function mountGroesse(root, t, api) {
  const ranked = t.sizes.map((s, k) => ({ s, k })).sort((a, b) => a.s - b.s);   // klein -> groß
  root.innerHTML = `<div class="size-wrap"><div class="size-row">${t.sizes.map((s, k) => `<button class="choice size-item" data-k="${k}" style="--s:${s}">${thingSvg(t.thing, t.color)}</button>`).join('')}</div>
    ${t.ask === 'ordnen' ? `<div class="size-line">${ranked.map(() => '<span class="size-slot"></span>').join('')}</div>` : ''}</div>`;
  const row = root.querySelector('.size-row');
  const items = [...row.querySelectorAll('.size-item')];
  // Hilfe: Die Dinge hüpfen nacheinander vom kleinsten bis zum größten, Fips sagt „klein, größer, am größten".
  const teach = async () => {
    api.say(T.groesse_tipp);
    for (const r of ranked) { if (!api.alive()) return; const it = items[r.k]; it.classList.add('help-count'); sfx('pop'); await wait(650); it.classList.remove('help-count'); }
  };
  if (t.ask !== 'ordnen') {
    const want = (t.ask === 'gross' || t.ask === 'groesste') ? ranked[ranked.length - 1].k : ranked[0].k;
    api.setAnswer(items[want], { teach });
    row.addEventListener('click', e => {
      const c = e.target.closest('.size-item');
      if (!c || root.classList.contains('solved')) return;
      if (Number(c.dataset.k) === want) {
        root.classList.add('solved');
        api.correct({ target: c, say: T.groesse_done(t.thing, t.ask), keep: true }).then(() => api.done());
      } else api.wrong({ target: c });
    });
    return;
  }
  // Ordnen: vom kleinsten bis zum größten antippen; jedes rückt in die Reihe unten.
  const line = [...root.querySelectorAll('.size-slot')];
  let next = 0;
  const setNext = () => api.setAnswer(items[ranked[next].k], { teach });
  setNext();
  row.addEventListener('click', e => {
    const c = e.target.closest('.size-item');
    if (!c || c.classList.contains('placed') || root.classList.contains('solved')) return;
    if (Number(c.dataset.k) === ranked[next].k) {
      sfx('place');
      const clone = c.cloneNode(true);
      clone.classList.remove('glow', 'tried');
      line[next].appendChild(clone);
      c.classList.add('placed');
      c.classList.remove('glow');
      next++;
      api.progress();
      if (next === ranked.length) {
        root.classList.add('solved');
        api.correct({ target: line[line.length - 1], say: T.ordnen_done, keep: true }).then(() => api.done());
      } else setNext();
    } else api.wrong({ target: c });
  });
}

export const zaehlen = {
  makeTasks,
  /** Für tools/audit.mjs: was eine Aufgabe ausmacht, und wie viele Antworten zur Auswahl stehen. */
  sig: t => {
    if (t.kind === 'mehr') return `${t.a}/${t.b}/${t.q}/${t.thing}`;
    if (t.kind === 'dazu') return `${t.n}${t.plus ? '+' : '-'}${t.by}|${t.thing}|${t.options.slice().sort()}`;
    if (t.kind === 'formen') return `${t.target}|${t.cards.map(c => c.s).join()}`;
    if (t.kind === 'groesse') return `${t.thing}|${t.sizes.join()}|${t.ask}`;
    if (t.kind === 'treppe') return `${t.start}|${t.missing}|${t.options.slice().sort()}`;
    return `${t.kind}|${t.n}|${t.thing}|${t.mode || t.layout || ''}|${(t.options || []).slice().sort().join()}`;
  },
  // Für tools/audit.mjs: Wo „gleich viele" die Antwort sein kann, muss die Frage es auch sagen.
  check: t => {
    if (t.kind === 'mehr' && (t.equal || t.withEqual) && ![prompt(t)].flat().some(x => /genauso viele/.test(x))) return 'genauso viele möglich, aber nicht gefragt';
    if (t.kind === 'treppe') { const on = Array.from({ length: 5 }, (_, k) => t.start + k); if (t.options.some(v => v !== t.n && on.includes(v))) return 'falsche Karte steht auf der Treppe'; }
    if (t.kind === 'blick' && t.layout === 'pips') return 'Würfelbild auf den Karten';
    if (t.kind === 'mehr' && t.step <= 1 && (t.withEqual || t.q !== 'mehr')) return 'Klein fragt nur nach „mehr"';
    if (t.options && new Set(t.options).size !== t.options.length) return 'doppelte Antwort';
    if (t.kind === 'blick' && t.options.some(v => v > 6)) return 'mehr als ein Würfel zeigt';
    return null;
  },
  choices: t => (t.options ? t.options.length : t.kind === 'mehr' ? (t.withEqual ? 3 : 2) : t.cards ? t.cards.length : t.sizes ? t.sizes.length : null),
  prompt,
  mount(root, t, api) {
    const M = { zaehlen: mountZaehlen, einpacken: mountEinpacken, blick: mountBlick, ziffer: mountZiffer, dazu: mountDazu, treppe: mountTreppe, formen: mountFormen, groesse: mountGroesse };
    return (M[t.kind] || mountMehr)(root, t, api);
  },
  /** Alles, was in den Aufgaben gesprochen wird (zum Vorladen). */
  texts: t => [prompt(t), ...NUM.slice(1, 21), T.wieviele, T.wieviele_zahl, T.nochmal_zaehlen, T.zuviel, t.n ? T.leer(Math.min(10, t.n)) : '', T.jetzt, T.zudecken, T.ordnen, T.gleich,
    t.kind === 'formen' ? [T.form_info(t.target), T.form_gedreht] : '', t.kind === 'groesse' ? [T.groesse_tipp, T.ordnen_done, t.ask !== 'ordnen' ? T.groesse_done(t.thing, t.ask) : ''] : '',
    t.kind === 'treppe' ? t.options.map(T.zahl_ist) : '',
    t.n ? T.genau(t.result || t.n) : '', t.kind === 'einpacken' ? T.eingepackt(t.n, t.thing) : '',
    t.kind === 'dazu' ? T.dazu(t.thing, t.by, t.plus) : '', t.kind === 'formen' ? T.form_done(t.target) : ''].flat(),
};
