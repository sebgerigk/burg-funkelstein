// Schreibturm: Wege, Wellen, Formen, Buchstaben und der eigene Name.
// Stufe 1: Fips wird über einen breiten Weg gezogen. Wer daneben tippt, hört „Fang bei mir an!".
//          Die letzte Aufgabe jeder Runde ist eine Probe der nächsten Stufe (mit Punktlinie);
//          erst wenn die ohne Hilfe klappt, geht es weiter.
// Ab Stufe 2 wird wirklich gemalt – mit immer weniger Hilfe: Punktlinie, dann ein blasser Schatten,
// bei Formen auf Stufe 4 ein leeres Feld neben einer großen Vorlage. Bewertet wird die Form (drawing.js),
// auf Stufe 2 und 3 auch, ob am Punkt angefangen wurde. Wellen und Zinnen ab Stufe 3 werden nach Rhythmus
// bewertet (rhythm.js): gleichmäßig, von links nach rechts, die ganze Länge. Nach drei Fehlversuchen malt Fips mit.
import { shuffle, INK, wait } from '../engine/util.js';
import { sfx } from '../engine/audio.js';
import { T, LETTER_WORDS, LETTER_LIST } from '../content/texts.js';
import { SPUREN, WIDTH, NOT_FREE } from '../content/paths.js';
import { LETTERS } from '../content/letters.js';
import { NAME_LETTERS } from '../content/nameletters.js';
import { thingG, GEM_COLORS } from '../art/things.js';
import { picSvg } from '../art/wald.js';
import { fitThumbs } from '../screens/castle.js';
import { leastSeenFirst, markSeen, seenCount, settings } from '../engine/storage.js';
import { scoreDrawing, ruleFor, letterRule, passes, samplePath } from './drawing.js';
import { rhythmModel, scoreRhythm, strokeReversed, inBand } from './rhythm.js';
import { penInput } from './pen.js';

const TASKS = 5;
const STEP = 4;          // Abstand der Prüfpunkte entlang des Weges
const LOOKAHEAD = 14;    // so viele Prüfpunkte darf der Finger vorauseilen (schnelle Bewegungen bleiben nicht hängen)
const GOALS = ['apfel', 'edelstein', 'krone'];
const MAX_NAME = 12;

// Buchstaben gibt es erst ab „Groß" (Stufe 3 und 4). Erst die Selbstlaute und häufige Mitlaute,
// die man lang sprechen kann (M L S R N T), dann die übrigen. Die Buchstaben des eigenen Namens kommen zuerst dran.
// C Q V X Y J und die Umlaute fehlen: Sie kommen in deutschen Wörtern selten vor oder werden anders gesprochen.
export const LETTER_STEPS = [
  [], [],
  ['A', 'E', 'I', 'O', 'U', 'M', 'L', 'S', 'R', 'N', 'T'],
  LETTER_LIST,
];

/** Buchstaben eines Namens: É wird E (die Eltern sehen einen Hinweis), höchstens zwölf. */
export function cleanName(raw) {
  const map = { 'É': 'E', 'È': 'E', 'Ê': 'E', 'À': 'A', 'Á': 'A', 'Â': 'A', 'Ç': 'C', 'Ñ': 'N', 'Ó': 'O', 'Ô': 'O', 'Í': 'I', 'Ú': 'U', 'é': 'e', 'è': 'e', 'ê': 'e', 'à': 'a', 'á': 'a', 'â': 'a', 'ç': 'c', 'ñ': 'n', 'ó': 'o', 'ô': 'o', 'í': 'i', 'ú': 'u' };
  // Buchstaben bleiben, ein Bindestrich zwischen zwei Namensteilen auch (Mia-Sophie); höchstens zwölf Buchstaben
  const out = [];
  for (const c0 of String(raw || '')) {
    const c = map[c0] || c0;
    if (/[A-Za-zÄÖÜäöüß]/.test(c)) { if (out.filter(x => x !== '-').length < MAX_NAME) out.push(c); }
    else if (c === '-' && out.length && out[out.length - 1] !== '-') out.push('-');
  }
  while (out[out.length - 1] === '-') out.pop();
  return out;
}

/** Der Name zum Schreiben: „Lena" (Schulschrift, Standard) oder „LENA" (wenn die Eltern das wählen). */
export function nameLetters(name = settings().name, caps = settings().nameCaps) {
  const chars = cleanName(name);
  const out = [];
  let sep = false;
  chars.forEach((c, i) => {
    if (c === '-') { sep = true; return; }
    let l;
    if (caps) { const C = c === 'ß' ? 'S' : c.toUpperCase(); l = { ch: C, strokes: LETTERS[C] }; }
    else {
      // Großer Anfangsbuchstabe – auch nach dem Bindestrich (Mia-Sophie)
      const ch = i === 0 || sep ? c.toUpperCase() : c.toLowerCase();
      l = { ch, strokes: NAME_LETTERS[ch] || NAME_LETTERS[ch.toLowerCase()] };
    }
    if (l.strokes) out.push({ ...l, sepBefore: sep });
    sep = false;
  });
  return out;
}

function pickFrom(pool, keyOf) {
  let list = leastSeenFirst(pool, keyOf);
  while (list.length < TASKS) list = list.concat(shuffle(pool));
  return list.slice(0, TASKS);
}

/** Wie viel Hilfe beim Malen zu sehen ist (nach Art und Stufe). */
function guideOf(kind, step, id) {
  if (step === 0) return 'road';
  if (kind === 'formen' && step === 3 && NOT_FREE.includes(id)) return 'faint';
  if (kind === 'buchstaben') return step === 2 ? 'dotted' : 'faint';
  if (kind === 'name') return step <= 2 ? 'dotted' : 'faint';
  if (kind === 'formen') return ['road', 'dotted', 'faint', 'free'][step];
  return ['road', 'dotted', 'faint', 'faint'][step];   // Wege und Wellen: nie ganz frei
}

function makeTasks({ kind, name }, step) {
  const extra = i => ({ goal: GOALS[i % GOALS.length], color: GEM_COLORS[i % GEM_COLORS.length] });
  if (kind === 'buchstaben') {
    const own = new Set(nameLetters(name, true).map(l => l.ch));
    const pool = LETTER_STEPS[step].length ? LETTER_STEPS[step] : LETTER_STEPS[2];
    // Buchstaben aus dem eigenen Namen zuerst (je Runde höchstens zwei davon), dann selten Geübtes.
    const mine = shuffle(pool.filter(L => own.has(L))).slice(0, 2);
    const rest = pickFrom(pool.filter(L => !mine.includes(L)), L => 'b:' + L);
    const list = [...mine, ...rest].slice(0, TASKS);
    return list.map((L, i) => ({ kind, step, guide: guideOf(kind, step), letter: L, strokes: LETTERS[L], key: 'b:' + L, ...extra(i) }));
  }
  if (kind === 'name') {
    const letters = nameLetters(name);
    if (!letters.length) return [];
    // Klein: drei Buchstaben je Runde, Groß: bis zu sechs – immer zusammenhängend, lange Namen Stück für Stück
    // über mehrere Runden (Cha – rlo – tte). Die schon geschriebenen stehen in der Reihe darüber.
    const per = step <= 1 ? 3 : 6;
    const chunks = Math.ceil(letters.length / per);
    const round = seenCount('name:round') % chunks;
    // gleich große Stücke (Ma-xi-mi-li-an in 4 Stücken: Max imi li an), nie ein einzelner Buchstabe allein
    const from = Math.round(round * letters.length / chunks), to = Math.round((round + 1) * letters.length / chunks);
    let idx = Array.from({ length: to - from }, (_, k) => from + k);
    // Immer in der Reihenfolge des Namens (nie L, a, e)
    idx = [...new Set(idx)].filter(i => i < letters.length).sort((a, b) => a - b);
    // „Das ist dein Name!" nur, wenn in dieser Runde wirklich der ganze Name geschrieben wurde
    const whole = idx.length === letters.length;
    const end = whole ? T.name_done : idx[0] === 0 && idx.every((v, k) => v === k) ? T.name_start : T.name_more;
    return idx.map((li, i) => ({
      kind, step, guide: guideOf(kind, step), letter: letters[li].ch, strokes: letters[li].strokes, key: `n:${li}:${letters[li].ch}`,
      index: li, first: i === 0, last: i === idx.length - 1, end, word: letters.map(l => l.ch), seps: letters.map(l => l.sepBefore), ...extra(i),
    }));
  }
  const pool = SPUREN[kind][step].map((p, i) => ({ ...p, key: `${kind}:${step}:${p.id || i}` }));
  const tasks = pickFrom(pool, p => p.key).map((p, i) => ({ kind, step, guide: guideOf(kind, step, p.id), ...p, ...extra(i) }));
  // Stufe 1: die letzte Aufgabe ist eine Probe der nächsten Stufe (malen mit Punktlinie).
  if (step === 0) {
    const pool1 = SPUREN[kind][1].map((p, i) => ({ ...p, key: `${kind}:1:${p.id || i}` }));
    const probe = leastSeenFirst(pool1, p => p.key)[0];
    tasks[TASKS - 1] = { kind, step: 1, guide: 'dotted', trial: true, ...probe, ...extra(TASKS - 1) };
  }
  return tasks;
}

function prompt(t) {
  if (t.kind === 'formen') return t.guide === 'free' ? [T.formen[t.shape], T.nachmalen] : T.formen[t.shape];
  if (t.kind === 'buchstaben') return t.step >= 3 ? T.buchstabe_schreib : T.buchstabe_nach;
  if (t.kind === 'name') return t.first ? T.name : T.name_next;
  return t.guide === 'road' ? T.weg : T.linie;
}

function doneText(t) {
  if (t.kind === 'formen') return T.formen_done[t.shape];
  if (t.kind === 'buchstaben') return T.buchstabe_done(t.letter);
  if (t.kind === 'name' && t.last) return t.end;
  return undefined;
}

const fipsHead = () => `<g class="token-art" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round">
  <path d="M-12 -14 L-16 -26 L-6 -17Z M12 -14 L16 -26 L6 -17Z" fill="#fff4dc"/>
  <circle r="19" fill="#5cc96b"/>
  <ellipse cx="-7" cy="-3" rx="5" ry="6" fill="#fff"/><ellipse cx="7" cy="-3" rx="5" ry="6" fill="#fff"/>
  <circle cx="-6" cy="-2" r="3" fill="${INK}" stroke="none"/><circle cx="6" cy="-2" r="3" fill="${INK}" stroke="none"/>
  <path d="M-6 8 Q0 13 6 8" fill="none"/></g>`;

const isLetterKind = t => t.kind === 'buchstaben' || t.kind === 'name';
// Die Farbe der eigenen Linie muss sich vom hellen Papier abheben: helle Füllfarben (Ei, Haus, Turm, Mond)
// würden fast unsichtbar – dann malt das Kind in Lila.
const light = c => {
  const n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 175;
};
function inkColorOf(t) {
  const fills = t.fill || [];
  const firstFill = fills[0] && fills[0][1];
  if (t.kind === 'formen') return firstFill && !light(firstFill) ? firstFill : '#9067e0';
  return isLetterKind(t) ? '#2f7fd6' : '#9067e0';
}
const nameRow = t => (t.kind === 'name' ? `<div class="name-row">${t.word.map((L, i) => `${t.seps && t.seps[i] ? '<i class="name-sep">-</i>' : ''}<span class="${i < t.index ? 'done' : i === t.index ? 'now' : ''}">${L}</span>`).join('')}</div>` : '');
const letterPic = t => {
  const word = t.kind === 'buchstaben' && LETTER_WORDS[t.letter];
  return word ? `<div class="letter-pic card">${picSvg(word[1])}<b>${t.letter}</b></div>` : '';
};

/** Punkte eines SVG-Pfades in Bildschirm-Koordinaten (für die Zeige-Hand). */
function screenPoints(svg, d, n = 10) {
  const pts = samplePath(d, 6);
  const m = svg.getScreenCTM();
  if (!m || !pts.length) return [];
  const pick = Array.from({ length: Math.min(n, pts.length) }, (_, k) => pts[Math.round(k * (pts.length - 1) / Math.max(1, Math.min(n, pts.length) - 1))]);
  return pick.map(p => ({ x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f }));
}

function markNameDone(root, t) {
  if (t.kind !== 'name') return;
  const span = root.querySelectorAll('.name-row span')[t.index];
  span.classList.remove('now');
  span.classList.add('done');
  if (t.last) markSeen('name:round');
}

/* ---------- Stufe 1: Fips über den Weg ziehen ---------- */

function mountRoad(root, t, api) {
  const width = WIDTH[0];
  const tol = width * 0.85;
  const strokes = t.strokes;
  const fills = t.fill || [];
  const inkColor = inkColorOf(t);
  root.innerHTML = `<div class="trace-layout">
    ${nameRow(t)}
    <div class="trace-row">
    <div class="trace-wrap panel">
    <svg class="trace-svg" viewBox="0 0 400 260">
      ${fills.map(([i, c]) => `<path class="fill" d="${strokes[i]}" fill="${c}"/>`).join('')}
      <g class="road">${strokes.map(d => `<path d="${d}" stroke-width="${width + 8}" class="road-edge"/><path d="${d}" stroke-width="${width}" class="road-top"/>`).join('')}</g>
      <g class="guide">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
      <g class="ink">${strokes.map(d => `<path d="${d}" stroke-width="${width * 0.5}" stroke="${inkColor}"/>`).join('')}</g>
      <g class="starts"></g>
      <g class="goal"></g>
      <g class="token"><circle class="ring" r="26"/>${fipsHead()}</g>
    </svg>
    </div>
    ${letterPic(t)}
    </div>
  </div>`;
  fitThumbs(root);

  const svg = root.querySelector('.trace-svg');
  const inks = [...root.querySelectorAll('.ink path')];
  const guides = [...root.querySelectorAll('.guide path')];
  const token = root.querySelector('.token');
  const starts = root.querySelector('.starts');
  const goal = root.querySelector('.goal');

  inks.forEach(p => { const l = p.getTotalLength(); p.style.strokeDasharray = `${l} ${l}`; p.style.strokeDashoffset = l; });

  // Ziel am Ende (bei Wegen und Wellen) und Startnummern bei mehreren Strichen.
  const lastPath = guides[guides.length - 1];
  if (t.kind === 'wege' || t.kind === 'wellen') {
    const end = lastPath.getPointAtLength(lastPath.getTotalLength());
    goal.innerHTML = thingG(t.goal, end.x, end.y, 0.42, t.color);
  }
  if (strokes.length > 1) {
    starts.innerHTML = guides.map((g, k) => {
      const p = g.getPointAtLength(0);
      return `<g class="start-num" data-k="${k}"><circle cx="${p.x}" cy="${p.y}" r="13"/><text x="${p.x}" y="${p.y + 5}" text-anchor="middle">${k + 1}</text></g>`;
    }).join('');
  }

  let cur = -1, samples = [], idx = 0, len = 0, active = false, finished = false, toldNext = false;
  let off = null, offCount = 0, lastOff = 0;   // eine Berührung weit weg von Fips

  function setStroke(k) {
    cur = k;
    const path = guides[k];
    len = path.getTotalLength();
    samples = [];
    for (let l = 0; l < len; l += STEP) samples.push(path.getPointAtLength(l));
    samples.push(path.getPointAtLength(len));
    idx = 0;
    active = false;
    guides.forEach((g, i) => g.classList.toggle('now', i === k));
    root.querySelectorAll('.start-num').forEach(n => n.classList.toggle('done', Number(n.dataset.k) < k));
    moveToken();
  }

  function moveToken() {
    const p = samples[idx];
    token.setAttribute('transform', `translate(${p.x} ${p.y})`);
    inks[cur].style.strokeDashoffset = Math.max(0, len - idx * STEP);
  }

  function toSvg(e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function track(e, down) {
    if (finished) return;
    const p = toSvg(e);
    if (!active) {
      if (dist(p, samples[idx]) > tol * 1.5) {
        // Weit weg von Fips: erst beim Loslassen entscheiden, ob das ein echter Versuch war (nicht die Hand).
        if (down) off = { x: p.x, y: p.y, moved: 0 };
        else if (off) off.moved = Math.max(off.moved, dist(p, off));
        return;
      }
      off = null;
      active = true;
      token.classList.add('held');
    }
    // Ein Punkt (Ä, Ö, Ü) ist geschafft, sobald der Finger dort ist.
    if (len < 4) { idx = samples.length - 1; moveToken(); strokeDone(); return; }
    let moved = false;
    for (;;) {
      let best = -1;
      const max = Math.min(idx + LOOKAHEAD, samples.length - 1);
      for (let j = idx + 1; j <= max; j++) if (dist(p, samples[j]) <= tol) best = j;
      if (best < 0) break;
      idx = best;
      moved = true;
    }
    if (!moved) return;
    moveToken();
    api.progress();
    if (idx >= samples.length - 1) strokeDone();
  }

  async function strokeDone() {
    inks[cur].style.strokeDashoffset = 0;
    inks[cur].classList.add('done');
    active = false;
    token.classList.remove('held');
    if (cur + 1 < strokes.length) {
      sfx('pop');
      setStroke(cur + 1);
      // „Und jetzt hier weiter" nur beim ersten Mal – sonst redet Fips bei jedem Strich dazwischen.
      if (!toldNext) { toldNext = true; api.say(T.weiter); }
      return;
    }
    finished = true;
    root.querySelectorAll('.start-num').forEach(n => n.classList.add('done'));
    markSeen(t.key);
    root.querySelectorAll('.fill').forEach(f => f.classList.add('show'));
    if (t.kind === 'wege' || t.kind === 'wellen') { goal.classList.add('got'); token.classList.add('eat'); }
    else token.classList.add('away');
    const pic = root.querySelector('.letter-pic');
    if (pic) pic.classList.add('show');
    markNameDone(root, t);
    await api.correct({ target: t.kind === 'wege' || t.kind === 'wellen' ? goal : svg, say: doneText(t), keep: true });
    api.done();
  }

  // Daneben angefangen: Beim ersten Mal wackelt Fips nur und sagt, wo es losgeht; erst danach zählt es als Fehlversuch.
  function offTouch() {
    const o = off;
    off = null;
    if (!o || finished || Date.now() - lastOff < 3000) return;
    lastOff = Date.now();
    offCount++;
    if (offCount === 1) { token.classList.remove('cue'); void token.getBBox(); token.classList.add('cue'); sfx('boing'); api.say(T.weg_start); }
    else api.wrong({ target: token, say: T.weg_start });
  }
  const end = () => { active = false; token.classList.remove('held'); };
  penInput(svg, {
    down: e => track(e, true),
    move: e => track(e, false),
    up: () => { end(); if (off) offTouch(); },
    cancel: () => { end(); off = null; },
  });

  setStroke(0);
  api.setAnswer(token);
  // Die Hand zeigt, wie man Fips am Kopf nimmt und den Weg entlangzieht.
  api.setDemo(() => screenPoints(svg, strokes[cur], 12));
  Promise.resolve(api.ready).then(() => { if (api.alive() && !finished) token.classList.add('cue'); });
}

/* ---------- Malen ohne Weg (ab Stufe 2) ---------- */

function mountDraw(root, t, api) {
  const free = t.guide === 'free';
  const rule = t.kind === 'buchstaben' ? letterRule(t.step) : ruleFor(t.step, free);
  // Wellen und Zinnen ab „Groß": bewertet wird das Muster – gleichmäßig, von links nach rechts, die ganze Länge –,
  // nicht, ob jede Spitze auf dem Schatten liegt (rhythm.js).
  const rhythm = t.kind === 'wellen' && t.step >= 2 && t.pattern ? rhythmModel(t.strokes[0], t.pattern.type) : null;
  const strokes = t.strokes;
  const fills = t.fill || [];
  const color = inkColorOf(t);
  // Beim freien Malen steht eine große Vorlage daneben; vor dem Malen ist sie kurz groß im Feld zu sehen.
  const model = free
    ? `<div class="draw-model card"><svg viewBox="0 0 400 260">${strokes.map(d => `<path d="${d}" fill="none" stroke="${color}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg></div>` : '';
  root.innerHTML = `<div class="trace-layout">
    ${nameRow(t)}
    <div class="trace-row">
    <div class="trace-wrap panel draw-mode g-${free ? 'hidden g-preview' : t.guide}">
    <svg class="trace-svg" viewBox="0 0 400 260">
      ${free ? '<rect class="draw-frame" x="40" y="12" width="320" height="236" rx="18"/>' : ''}
      ${fills.map(([i, c]) => `<path class="fill" d="${strokes[i]}" fill="${c}"/>`).join('')}
      <g class="guide" style="--c:${color}">${strokes.map(d => `<path d="${d}"/>`).join('')}</g>
      <g class="starts"></g>
      <g class="clean">${strokes.map(d => `<path d="${d}" stroke="${color}"/>`).join('')}</g>
      <g class="userink" stroke="${color}"></g>
      <g class="demo"></g>
    </svg>
    </div>
    ${model || letterPic(t)}
    </div>
  </div>`;
  fitThumbs(root);

  const svg = root.querySelector('.trace-svg');
  const wrap = root.querySelector('.trace-wrap');
  const ink = root.querySelector('.userink');
  const guides = [...root.querySelectorAll('.guide path')];
  const cleans = [...root.querySelectorAll('.clean path')];
  const starts = root.querySelector('.starts');
  const demo = root.querySelector('.demo');
  const templ = strokes.map(d => samplePath(d, 5));

  // Startpunkte mit Nummern (nicht beim freien Malen – da steht nur die Vorlage daneben)
  if (!free) {
    // Fangen zwei Striche am selben Punkt an, rückt die zweite Nummer etwas zur Seite.
    const placed = [];
    starts.innerHTML = guides.map((g, k) => {
      const p = g.getPointAtLength(0);
      let x = p.x, y = p.y;
      while (placed.some(q => Math.hypot(q.x - x, q.y - y) < 24)) x += 26;
      placed.push({ x, y });
      return `<g class="start-num" data-k="${k}"><circle cx="${x}" cy="${y}" r="12"/>${guides.length > 1 ? `<text x="${x}" y="${y + 5}" text-anchor="middle">${k + 1}</text>` : ''}</g>`;
    }).join('');
  }
  api.setAnswer(free ? root.querySelector('.draw-model') : starts.firstElementChild);
  api.setDemo(() => screenPoints(svg, strokes[0], 10));

  const user = [];       // gemalte Striche (Punktlisten in Einheiten der Zeichenfläche)
  let cur = null, curPath = null, finished = false, fails = 0, judgeTimer = 0, toldStart = false, toldMore = false;

  function toSvg(e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    return { x: p.x, y: p.y };
  }
  // Weich gezeichnet: Kurven durch die Mitten der Punkte statt einer eckigen Linie
  const draw = pts => {
    const f = p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    if (pts.length < 3) return 'M' + pts.map(f).join(' L');
    let d = 'M' + f(pts[0]);
    for (let i = 1; i < pts.length - 1; i++) d += ` Q${f(pts[i])} ${f({ x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 })}`;
    return d + ' L' + f(pts[pts.length - 1]);
  };
  const moveDot = (d, rep = 2) => {
    const len = samplePath(d, 5).length * 5;
    if (len > 4) demo.innerHTML = `<circle r="8"><animateMotion dur="${Math.max(1.4, len / 120).toFixed(2)}s" repeatCount="${rep}" path="${d}"/></circle>`;
  };

  // Nach der Ansage: freies Malen – die große Vorlage im Feld verblasst; Punktlinie – ein Punkt zeigt den ersten Strich.
  Promise.resolve(api.ready).then(() => {
    if (!api.alive() || finished) return;
    if (free) setTimeout(() => wrap.classList.remove('g-preview'), 600);
    else if (t.guide === 'dotted' && !user.length) moveDot(strokes[0]);
  });

  function removeStroke(k) {
    user.splice(k, 1);
    const el = ink.children[k];
    if (el) { el.classList.add('fade'); setTimeout(() => el.remove(), 350); }
  }

  /** Welche Vorlage-Linie trifft ein Strich am besten – und wurde sie andersherum gemalt? */
  const area = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p.x * q.y - q.x * p.y; } return a / 2; };
  function reversed(stroke) {
    if (free || stroke.length < 6) return false;
    let best = -1, bestCov = 0;
    templ.forEach((part, i) => {
      const cov = part.filter(p => stroke.some(q => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 <= rule.tol * rule.tol)).length / part.length;
      if (cov > bestCov) { bestCov = cov; best = i; }
    });
    if (best < 0 || bestCov < 0.6) return false;
    const part = templ[best];
    const s = part[0], e = part[part.length - 1];
    // Geschlossene Form (O, Kreis): andersherum gemalt, wenn der Umlaufsinn nicht stimmt
    if (Math.hypot(s.x - e.x, s.y - e.y) < 60) return bestCov > 0.75 && Math.sign(area(stroke)) !== Math.sign(area(part)) && Math.abs(area(stroke)) > 400;
    const a = stroke[0], b = stroke[stroke.length - 1];
    const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    return d(a, e) < d(a, s) && d(b, s) < d(b, e);
  }

  // Nach jedem Strich: Passt die Form schon, ist es geschafft. Sonst malt das Kind in Ruhe weiter –
  // nichts verschwindet und niemand redet dazwischen. Erst wenn es eine Weile nicht weitermalt, schaut Fips hin.
  const pulseStart = k => {
    const dot = starts.querySelector(`.start-num[data-k="${k}"]`) || starts.firstElementChild;
    if (dot) { dot.classList.remove('pulse'); void dot.getBBox(); dot.classList.add('pulse'); }
  };

  function afterStroke() {
    if (rhythm) return afterRhythm();
    const last = user[user.length - 1];
    // Andersherum gemalt: einmal je Aufgabe ein Hinweis, der Startpunkt pulsiert. Der Strich bleibt stehen.
    if (!toldStart && reversed(last)) {
      toldStart = true;
      pulseStart(Math.min(user.length - 1, strokes.length - 1));
      api.say(T.start_punkt);
    }
    const enoughStrokes = t.kind !== 'buchstaben' || user.length >= strokes.length;
    if (enoughStrokes && passes(scoreDrawing(strokes, user, rule), rule)) return success();
    api.progress();
    clearTimeout(judgeTimer);
    judgeTimer = setTimeout(judge, 1600);
  }

  // Wellen nach Rhythmus: Ein Strich von rechts nach links verschwindet gleich (beim ersten Mal nur ein Hinweis,
  // danach zählt er als Fehlversuch) – die Schreibrichtung gehört bei Schwungübungen dazu.
  function afterRhythm() {
    const k = user.length - 1;
    if (strokeReversed(user[k], rhythm)) {
      removeStroke(k);
      pulseStart(0);
      if (!toldStart) { toldStart = true; api.say(T.start_punkt); } else miss(T.start_punkt);
      return;
    }
    if (scoreRhythm(rhythm, user, t.step).ok) return success();
    api.progress();
    clearTimeout(judgeTimer);
    judgeTimer = setTimeout(judge, 1600);
  }

  /** Pause beim Wellenmalen: noch nicht fertig -> zeigen, wo es weitergeht; fertig, aber nicht gleichmäßig -> noch mal. */
  function judgeRhythm() {
    const sc = scoreRhythm(rhythm, user, t.step);
    if (sc.ok) return success();
    if (sc.reason === 'short') {
      if (!toldMore && sc.next && user.length) {
        toldMore = true;
        demo.innerHTML = `<circle class="more-dot" cx="${sc.next.x}" cy="${sc.next.y}" r="11"/>`;
        api.say(T.weiter);
      }
      return;
    }
    if (sc.reason === 'off') {
      // Was nicht auf der Höhe der Vorlage liegt, verschwindet (der Rest bleibt stehen)
      const far = user.map((u, k) => ({ k, inside: u.filter(p => inBand(rhythm, p)).length / Math.max(1, u.length) })).filter(x => x.inside < 0.55);
      (far.length ? far : user.map((_, k) => ({ k }))).reverse().forEach(x => removeStroke(x.k));
      return miss();
    }
    // Bis zum Ende gemalt, aber das Muster passt nicht (sehr ungleichmäßig, viel zu klein, ein anderes Muster): noch mal von vorn
    for (let k = user.length - 1; k >= 0; k--) removeStroke(k);
    miss();
  }

  /** Das Kind hat aufgehört zu malen, und es passt noch nicht: nur, was klar daneben liegt, zählt als Fehlversuch. */
  function judge() {
    if (finished || cur || !api.alive()) return;
    if (rhythm) return judgeRhythm();
    const far = user.map((u, k) => ({ k, p: scoreDrawing(strokes, [u], rule).precision, n: u.length })).filter(x => !free && x.n > 6 && x.p < 0.55);
    if (far.length) { far.reverse().forEach(x => removeStroke(x.k)); return miss(); }
    if (!free && user.length >= strokes.length + 3) {
      let worst = 0, worstP = 2;
      user.forEach((u, k) => { const p = scoreDrawing(strokes, [u], rule).precision; if (p < worstP) { worstP = p; worst = k; } });
      removeStroke(worst);
      return miss();
    }
    // Sonst ist es nur noch nicht fertig: Ein Punkt pulsiert dort, wo es weitergeht, und Fips sagt einmal „Und jetzt hier weiter!".
    if (!free && !toldMore) {
      const sc = scoreDrawing(strokes, user, rule);
      if (sc.coverage > 0.2) {
        const uncovered = templ.flat().find(p => !user.flat().some(q => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 <= rule.tol * rule.tol));
        if (uncovered) {
          toldMore = true;
          demo.innerHTML = `<circle class="more-dot" cx="${uncovered.x}" cy="${uncovered.y}" r="11"/>`;
          api.say(T.weiter);
        }
      }
    }
  }

  function miss(say) {
    fails++;
    // Nach drei Fehlversuchen malt Fips mit dem Kind zusammen – dann ist die Aufgabe geschafft (zählt als Hilfe).
    if (fails >= 3) return together();
    api.wrong({ target: wrap, say });
    // Nach zwei Fehlversuchen kommt die Punktlinie wieder (auch beim freien Malen).
    if (fails >= 2) wrap.classList.add('g-help');
  }

  async function together() {
    finished = true;
    api.help();
    wrap.classList.add('g-help', 'guided');
    sfx('chime');
    await api.say(T.zusammen);
    if (!api.alive()) return;
    ink.classList.add('fade');
    for (let k = 0; k < cleans.length; k++) {
      const p = cleans[k];
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len} ${len}`;
      p.style.strokeDashoffset = len;
      p.style.opacity = 1;
      p.getBoundingClientRect();
      const ms = Math.max(700, Math.min(1600, len * 4));
      p.style.transition = `stroke-dashoffset ${ms}ms linear`;
      p.style.strokeDashoffset = 0;
      demo.innerHTML = `<circle r="9"><animateMotion dur="${ms}ms" repeatCount="1" fill="freeze" path="${strokes[k]}"/></circle>`;
      sfx('trace');
      await wait(ms + 150);
      if (!api.alive()) return;
    }
    success(true);
  }

  async function success(guided = false) {
    finished = true;
    clearTimeout(judgeTimer);
    demo.innerHTML = '';
    markSeen(t.key);
    // Selbst gemalt: Das eigene Bild bleibt stehen (nur Hilfslinien und Startpunkte gehen weg).
    // Gemeinsam gemalt: Die saubere Form von Fips bleibt.
    if (guided) { ink.classList.add('fade'); wrap.classList.add('drawn'); } else wrap.classList.add('drawn-own');
    root.querySelectorAll('.fill').forEach(f => f.classList.add('show'));
    const pic = root.querySelector('.letter-pic');
    if (pic) pic.classList.add('show');
    markNameDone(root, t);
    // Gemalte Formen kommen an die Burgmauer (nur, was das Kind selbst geschafft hat).
    if (!guided && t.kind === 'formen' && api.keepDrawing) api.keepDrawing({ shape: t.shape, strokes: user.map(s => draw(s.filter((_, k) => k % 2 === 0))), color });
    await api.correct({ target: svg, say: doneText(t), keep: true });
    api.done();
  }

  penInput(svg, {
    down(e) {
      if (finished) return;
      clearTimeout(judgeTimer);
      demo.innerHTML = '';
      cur = [toSvg(e)];
      curPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      curPath.setAttribute('d', `M${cur[0].x} ${cur[0].y} L${cur[0].x + 0.1} ${cur[0].y}`);
      ink.appendChild(curPath);
    },
    move(e) {
      if (!cur || finished) return;
      const p = toSvg(e);
      const q = cur[cur.length - 1];
      if (Math.hypot(p.x - q.x, p.y - q.y) < 1.5) return;
      cur.push(p);
      curPath.setAttribute('d', draw(cur));
    },
    up() {
      if (!cur || finished) return;
      user.push(cur);
      cur = null;
      curPath = null;
      afterStroke();
    },
    // Ungültige Berührung (Hand): der angefangene Strich verschwindet still
    cancel() {
      if (curPath) curPath.remove();
      cur = null;
      curPath = null;
    },
  });
}

function mount(root, t, api) {
  return t.guide === 'road' ? mountRoad(root, t, api) : mountDraw(root, t, api);
}

export const spuren = {
  makeTasks,
  sig: t => t.key,
  choices: () => null,
  prompt,
  mount,
  texts: t => [prompt(t), T.weiter, T.weg_start, T.start_punkt, T.zusammen, doneText(t), T.name_done, T.name_start, T.name_more].flat().filter(Boolean),
};
