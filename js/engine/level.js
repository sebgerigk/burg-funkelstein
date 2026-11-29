// Stufen: Jede Station hat vier feine Stufen. 0 und 1 gehören zu „Klein" (etwa 3 Jahre),
// 2 und 3 zu „Groß" (etwa 4–5 Jahre). Wo ein Kind anfängt, richtet sich nach dem Alter,
// das die Eltern beim ersten Start angeben (3 -> Stufe 1, 4 -> Stufe 3, 5 -> Stufe 4).
// Danach passt die App die Stufe behutsam an:
//   zwei Runden hintereinander mit (fast) allem auf Anhieb richtig -> eine Stufe schwerer,
//   zwei Runden hintereinander mit viel Hilfe (oder abgebrochen, nachdem es schwer war) -> eine Stufe leichter.
// Hilfe, die nur kam, weil eine Weile nichts passiert ist, zählt nicht als „schwer".
// Legen die Eltern „Klein" oder „Groß" fest, bewegt sie sich nur innerhalb dieses Bereichs.
import { getState, settings, save } from './storage.js';
import { PLACES } from '../content/places.js';

const BANDS = { auto: [0, 3], klein: [0, 1], gross: [2, 3] };
const UP_AFTER = 2;
const DOWN_AFTER = 2;
const START_BY_AGE = { 3: 0, 4: 2, 5: 3 };

const band = () => BANDS[settings().stufe] || BANDS.auto;
const stationMin = id => MIN_STEP[id] || 0;

// Stationen, die es erst ab „Groß" gibt (minStep: 2) – ihre Stufe beginnt dort.
const MIN_STEP = Object.fromEntries(Object.values(PLACES).flatMap(p => p.stations).filter(s => s.minStep).map(s => [s.id, s.minStep]));

/** Stufe, mit der eine neue Station beginnt. */
export function startStep() {
  const s = START_BY_AGE[settings().alter];
  return s === undefined ? 0 : s;
}

/** Aktuelle Stufe einer Station (0–3). */
export function stepOf(id) {
  const [lo, hi] = band();
  const st = getState();
  const s = st.step[id] ?? startStep();
  return Math.min(hi, Math.max(lo, stationMin(id), s));
}

/** Ist das Kind (nach Einstellung, Alter oder Spiel) schon bei „Groß"? */
export function isGross() {
  const { stufe, alter } = settings();
  if (stufe === 'gross') return true;
  if (stufe === 'klein') return false;
  return (alter || 0) >= 4 || Object.values(getState().step).some(s => s >= 2);
}

/** Ist die Station mit der aktuellen Einstellung überhaupt zu sehen? */
export function stationVisible(station) {
  // „Mein Name" erst, wenn die Eltern einen Namen eingetragen haben
  if (station.needsName && !/[A-Za-zÄÖÜäöüß]/.test(settings().name || '')) return false;
  if (station.minStep >= 2) return isGross();
  return true;
}

/**
 * Nach einer Runde: res = 'e' (leicht: fast alles auf Anhieb), 'm' (mittel) oder 'h' (schwer: viel Hilfe).
 * Gibt die Veränderung zurück (-1, 0, 1).
 */
export function adapt(id, res) {
  const st = getState();
  const [lo, hi] = band();
  const low = Math.max(lo, stationMin(id));
  const now = stepOf(id);
  const recent = [...(st.recent[id] || []), res].slice(-Math.max(UP_AFTER, DOWN_AFTER));
  let change = 0;
  if (recent.length >= UP_AFTER && recent.slice(-UP_AFTER).every(r => r === 'e') && now < hi) change = 1;
  else if (recent.length >= DOWN_AFTER && recent.slice(-DOWN_AFTER).every(r => r === 'h') && now > low) change = -1;
  st.step[id] = now + change;
  st.recent[id] = change ? [] : recent;
  save();
  return change;
}
