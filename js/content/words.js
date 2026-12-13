// Wörter zu den Bildern: wie Fips sie nennt, ihr Geschlecht, Silben und Reime.
// Gebraucht von Buchstaben (Anlaut-Wort), Musikgarten (Silben, Reime, Anlaut) und Zauberwald (Rückmeldung).
// Kein DOM: wird auch von Node gelesen (tools/list-texts.mjs).

// word: das Wort; g: m/f/n; syl: Silben (wie beim Klatschen); cat: Oberbegriff für „Was gehört nicht dazu?"
// say: wie die Silben einzeln gesprochen werden, wenn die Schreibweise die Computerstimme verwirrt (Po-ny -> Po-ni)
// noSyl: nicht zum Silben-Trommeln (unbetonte Vorsilbe wie Ge-, die man beim Klatschen nicht gut hört)
export const WORDS = {
  // Tiere
  pony: { word: 'Pony', g: 'n', syl: ['Po', 'ny'], say: ['Po', 'ni'], cat: 'tier' },
  hund: { word: 'Hund', g: 'm', syl: ['Hund'], cat: 'tier' },
  katze: { word: 'Katze', g: 'f', syl: ['Kat', 'ze'], cat: 'tier' },
  huhn: { word: 'Huhn', g: 'n', syl: ['Huhn'], cat: 'tier' },
  ente: { word: 'Ente', g: 'f', syl: ['En', 'te'], cat: 'tier' },
  schwan: { word: 'Schwan', g: 'm', syl: ['Schwan'], cat: 'tier' },
  eule: { word: 'Eule', g: 'f', syl: ['Eu', 'le'], cat: 'tier' },
  igel: { word: 'Igel', g: 'm', syl: ['I', 'gel'], cat: 'tier' },
  hase: { word: 'Hase', g: 'm', syl: ['Ha', 'se'], cat: 'tier' },
  maus: { word: 'Maus', g: 'f', syl: ['Maus'], cat: 'tier' },
  fisch: { word: 'Fisch', g: 'm', syl: ['Fisch'], cat: 'tier' },
  wurm: { word: 'Wurm', g: 'm', syl: ['Wurm'], cat: 'tier' },
  wal: { word: 'Wal', g: 'm', syl: ['Wal'], cat: 'tier' },
  loewe: { word: 'Löwe', g: 'm', syl: ['Lö', 'we'], cat: 'tier' },
  zebra: { word: 'Zebra', g: 'n', syl: ['Ze', 'bra'], cat: 'tier' },
  dino: { word: 'Dino', g: 'm', syl: ['Di', 'no'], cat: 'tier' },
  elefant: { word: 'Elefant', g: 'm', syl: ['E', 'le', 'fant'], cat: 'tier' },
  krokodil: { word: 'Krokodil', g: 'n', syl: ['Kro', 'ko', 'dil'], cat: 'tier' },
  giraffe: { word: 'Giraffe', g: 'f', syl: ['Gi', 'raf', 'fe'], cat: 'tier' },
  schmetterling: { word: 'Schmetterling', g: 'm', syl: ['Schmet', 'ter', 'ling'], cat: 'tier' },
  // Blumen
  rose: { word: 'Rose', g: 'f', syl: ['Ro', 'se'], cat: 'blume' },
  tulpe: { word: 'Tulpe', g: 'f', syl: ['Tul', 'pe'], cat: 'blume' },
  sonnenblume: { word: 'Sonnenblume', g: 'f', syl: ['Son', 'nen', 'blu', 'me'], cat: 'blume' },
  // Essen
  apfel: { word: 'Apfel', g: 'm', syl: ['Ap', 'fel'], cat: 'essen' },
  banane: { word: 'Banane', g: 'f', syl: ['Ba', 'na', 'ne'], cat: 'essen' },
  kuerbis: { word: 'Kürbis', g: 'm', syl: ['Kür', 'bis'], cat: 'essen' },
  kuchen: { word: 'Kuchen', g: 'm', syl: ['Ku', 'chen'], cat: 'essen' },
  tomate: { word: 'Tomate', g: 'f', syl: ['To', 'ma', 'te'], cat: 'essen' },
  ananas: { word: 'Ananas', g: 'f', syl: ['A', 'na', 'nas'], cat: 'essen' },
  mandarine: { word: 'Mandarine', g: 'f', syl: ['Man', 'da', 'ri', 'ne'], cat: 'essen' },
  schokolade: { word: 'Schokolade', g: 'f', syl: ['Scho', 'ko', 'la', 'de'], cat: 'essen' },
  bohne: { word: 'Bohne', g: 'f', syl: ['Boh', 'ne'], cat: 'essen' },
  ei: { word: 'Ei', g: 'n', syl: ['Ei'] },

  // Dinge
  krone: { word: 'Krone', g: 'f', syl: ['Kro', 'ne'] },
  edelstein: { word: 'Edelstein', g: 'm', syl: ['E', 'del', 'stein'] },
  hufeisen: { word: 'Hufeisen', g: 'n', syl: ['Huf', 'ei', 'sen'] },
  brunnen: { word: 'Brunnen', g: 'm', syl: ['Brun', 'nen'] },
  haus: { word: 'Haus', g: 'n', syl: ['Haus'] },
  hose: { word: 'Hose', g: 'f', syl: ['Ho', 'se'] },
  kanne: { word: 'Kanne', g: 'f', syl: ['Kan', 'ne'] },
  tanne: { word: 'Tanne', g: 'f', syl: ['Tan', 'ne'] },
  tisch: { word: 'Tisch', g: 'm', syl: ['Tisch'] },
  turm: { word: 'Turm', g: 'm', syl: ['Turm'] },
  mond: { word: 'Mond', g: 'm', syl: ['Mond'] },
  sonne: { word: 'Sonne', g: 'f', syl: ['Son', 'ne'] },
  fahne: { word: 'Fahne', g: 'f', syl: ['Fah', 'ne'] },
  geschenk: { word: 'Geschenk', g: 'n', syl: ['Ge', 'schenk'], noSyl: true },
  mund: { word: 'Mund', g: 'm', syl: ['Mund'] },
  nase: { word: 'Nase', g: 'f', syl: ['Na', 'se'] },
  oma: { word: 'Oma', g: 'f', syl: ['O', 'ma'] },
  nest: { word: 'Nest', g: 'n', syl: ['Nest'] },
  ufo: { word: 'Ufo', g: 'n', syl: ['U', 'fo'] },
  gabel: { word: 'Gabel', g: 'f', syl: ['Ga', 'bel'] },
  schal: { word: 'Schal', g: 'm', syl: ['Schal'] },
  tonne: { word: 'Tonne', g: 'f', syl: ['Ton', 'ne'] },
  spiegel: { word: 'Spiegel', g: 'm', syl: ['Spie', 'gel'] },
  tatze: { word: 'Tatze', g: 'f', syl: ['Tat', 'ze'] },
};

/**
 * „Was gehört nicht dazu?": klare Gruppen. Tiere, die man auch isst (Fisch, Huhn, Ente, Hase), und das Ei
 * sind nicht dabei – sonst stimmt „Die anderen kann man essen." nicht, oder Huhn und Ei gehören doch zusammen.
 */
export const PASST_GROUPS = {
  tier: ['pony', 'hund', 'katze', 'eule', 'igel', 'maus', 'loewe', 'zebra', 'elefant', 'giraffe', 'krokodil', 'schwan'],
  blume: ['rose', 'tulpe', 'sonnenblume'],
  essen: ['apfel', 'banane', 'kuerbis', 'kuchen', 'tomate', 'ananas', 'mandarine'],
};

/** Wörter zum Silben-Trommeln (mit Bild, ohne unbetonte Vorsilbe). */
export const SYL_WORDS = Object.keys(WORDS).filter(id => !WORDS[id].noSyl);

/** Wie eine Silbe einzeln gesprochen wird (für die Sprach-Clips). */
export const sylSay = (id, k) => (WORDS[id].say || WORDS[id].syl)[k];

const DER = { m: 'der', f: 'die', n: 'das' };
const cap = s => s[0].toUpperCase() + s.slice(1);
/** „der Hund", „die Maus" */
export const the = id => `${DER[WORDS[id].g]} ${WORDS[id].word}`;
/** „Der Hund!" */
export const nameIt = id => `${cap(the(id))}!`;

/** Reimpaare (beide Bilder gibt es). */
export const RHYMES = [
  ['haus', 'maus'], ['rose', 'hose'], ['tanne', 'kanne'], ['tisch', 'fisch'], ['turm', 'wurm'], ['hund', 'mund'],
  ['hase', 'nase'], ['wal', 'schal'], ['sonne', 'tonne'], ['igel', 'spiegel'], ['katze', 'tatze'], ['krone', 'bohne'],
];
/** Fast-Reime: klingen ähnlich, sind aber keine Reime – nie als falsche Antwort neben diese Wörter stellen. */
export const NEAR = {
  tanne: ['fahne', 'banane', 'sonne', 'tonne'], kanne: ['fahne', 'banane', 'sonne', 'tonne'],
  sonne: ['tanne', 'kanne'], tonne: ['tanne', 'kanne'],
  hund: ['mond'], mund: ['mond'], hose: ['nase', 'hase', 'oma'], rose: ['nase', 'hase'],
  hase: ['hose', 'rose'], nase: ['hose', 'rose'], katze: ['tasse'], tatze: [], krone: ['sonne', 'tonne'], bohne: ['sonne', 'tonne'],
};

/**
 * Anlaut-Gruppen: Wörter, die gleich anfangen (nur klare Einzellaute am Anfang, keine Br-, Kr-, Schw-).
 * Vokale nur, wenn sie gleich klingen (Apfel/Ananas, Ente/Elefant).
 */
export const SOUNDS = {
  m: ['mond', 'maus', 'mund', 'mandarine'],
  h: ['hund', 'haus', 'hose', 'hase', 'huhn'],
  t: ['tisch', 'turm', 'tanne', 'tulpe', 'tomate', 'tonne', 'tatze'],
  k: ['katze', 'kanne', 'kuchen', 'kuerbis'],
  f: ['fisch', 'fahne'],
  w: ['wal', 'wurm'],
  n: ['nest', 'nase'],
  g: ['gabel', 'giraffe'],
  b: ['banane', 'bohne'],
  e: ['ente', 'elefant'],
  a: ['apfel', 'ananas'],
  sch: ['schal', 'schokolade'],
  s: ['sonne'],
  i: ['igel'],
  o: ['oma'],
  u: ['ufo'],
  p: ['pony'],
  l: ['loewe'],
  z: ['zebra'],
  d: ['dino'],
  r: ['rose'],
};
/** Laute, die Kinder leicht verwechseln – nie zusammen in einer Aufgabe. */
export const SOUND_CONFUSE = [['f', 'w'], ['m', 'n'], ['t', 'd'], ['b', 'p'], ['g', 'k'], ['s', 'sch']];
export const soundOf = id => Object.keys(SOUNDS).find(k => SOUNDS[k].includes(id));

/**
 * Silben eines Vornamens (zum Trommeln): „Lena" -> Le|na, „Maximilian" -> Ma|xi|mi|li|an, „Paul" -> Paul.
 * Faustregel wie beim Klatschen: jeder Vokal-Klang ist eine Silbe (ei, ai, au, eu, äu, ie, aa, ee, oo, ou zählen als einer;
 * „ia", „ea", „io", „ue" sind zwei: Mi|a, Le|a, Mi|o, Sa|mu|el). Zwischen zwei Vokal-Klängen geht ein Mitlaut zur
 * nächsten Silbe, bei mehreren bleibt der erste (Han|na, Char|lot|te); ch, sch, ck, ph, th bleiben zusammen.
 */
export function nameSyllables(name) {
  // Doppelnamen (Anna-Lena): jeder Teil für sich
  const words = String(name).trim().split(/[\s-]+/).filter(Boolean);
  if (words.length > 1) return words.flatMap(nameSyllables);
  const w = words[0] || '';
  if (!w) return [];
  const low = w.toLowerCase();
  const isV = c => 'aeiouyäöü'.includes(c);
  const ONE = ['ei', 'ai', 'au', 'eu', 'äu', 'ie', 'aa', 'ee', 'oo', 'ou', 'ey', 'ay'];
  // Vokal-Klänge finden: [Anfang, Ende)
  const nuclei = [];
  for (let i = 0; i < low.length;) {
    if (!isV(low[i])) { i++; continue; }
    const two = low.slice(i, i + 2);
    const len = ONE.includes(two) ? 2 : 1;
    nuclei.push([i, i + len]);
    i += len;
  }
  if (nuclei.length <= 1) return [w];
  const UNITS = ['sch', 'ch', 'ck', 'ph', 'th'];
  const cuts = [];
  for (let k = 0; k < nuclei.length - 1; k++) {
    const from = nuclei[k][1], to = nuclei[k + 1][0];
    const cons = low.slice(from, to);
    // Mitlaute in Einheiten zerlegen (sch, ch … zusammen)
    const units = [];
    for (let i = 0; i < cons.length;) {
      const u = UNITS.find(x => cons.startsWith(x, i)) || cons[i];
      units.push(u);
      i += u.length;
    }
    const keep = units.length <= 1 ? 0 : units[0].length;
    cuts.push(from + keep);
  }
  const out = [];
  let start = 0;
  for (const c of cuts) { out.push(w.slice(start, c)); start = c; }
  out.push(w.slice(start));
  return out.filter(Boolean);
}
