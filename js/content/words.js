// Wörter zu den Bildern: wie Fips sie nennt, ihr Geschlecht, Silben und Reime.
// Gebraucht von Buchstaben (Anlaut-Wort), Musikgarten (Silben, Reime, Anlaut) und Zauberwald (Rückmeldung).
// Kein DOM: wird auch von Node gelesen (tools/list-texts.mjs).

// word: das Wort; g: m/f/n; syl: Silben (wie beim Klatschen); cat: Oberbegriff für „Was gehört nicht dazu?"
export const WORDS = {
  // Tiere
  pony: { word: 'Pony', g: 'n', syl: ['Po', 'ny'], cat: 'tier' },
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
  uhu: { word: 'Uhu', g: 'm', syl: ['U', 'hu'], cat: 'tier' },
  drache: { word: 'Drache', g: 'm', syl: ['Dra', 'che'], cat: 'tier' },
  // Blumen
  rose: { word: 'Rose', g: 'f', syl: ['Ro', 'se'], cat: 'blume' },
  tulpe: { word: 'Tulpe', g: 'f', syl: ['Tul', 'pe'], cat: 'blume' },
  sonnenblume: { word: 'Sonnenblume', g: 'f', syl: ['Son', 'nen', 'blu', 'me'], cat: 'blume' },
  // Essen
  apfel: { word: 'Apfel', g: 'm', syl: ['Ap', 'fel'], cat: 'essen' },
  banane: { word: 'Banane', g: 'f', syl: ['Ba', 'na', 'ne'], cat: 'essen' },
  kuerbis: { word: 'Kürbis', g: 'm', syl: ['Kür', 'bis'], cat: 'essen' },
  kuchen: { word: 'Kuchen', g: 'm', syl: ['Ku', 'chen'], cat: 'essen' },
  ei: { word: 'Ei', g: 'n', syl: ['Ei'], cat: 'essen' },
  nuss: { word: 'Nuss', g: 'f', syl: ['Nuss'], cat: 'essen' },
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
  geschenk: { word: 'Geschenk', g: 'n', syl: ['Ge', 'schenk'] },
  mund: { word: 'Mund', g: 'm', syl: ['Mund'] },
  oma: { word: 'Oma', g: 'f', syl: ['O', 'ma'] },
};

const DER = { m: 'der', f: 'die', n: 'das' };
const cap = s => s[0].toUpperCase() + s.slice(1);
/** „der Hund", „die Maus" */
export const the = id => `${DER[WORDS[id].g]} ${WORDS[id].word}`;
/** „Der Hund!" */
export const nameIt = id => `${cap(the(id))}!`;

/** Reimpaare (beide Bilder gibt es). */
export const RHYMES = [
  ['haus', 'maus'], ['rose', 'hose'], ['tanne', 'kanne'], ['tisch', 'fisch'], ['turm', 'wurm'], ['hund', 'mund'],
];

/**
 * Anlaut-Gruppen: Wörter, die gleich anfangen (nur klare Einzellaute am Anfang, keine Br-, Kr-, Schw-).
 * Vokale nur, wenn sie lang und deutlich sind.
 */
export const SOUNDS = {
  m: ['mond', 'maus', 'mund'],
  h: ['hund', 'haus', 'hose', 'hase', 'huhn'],
  t: ['tisch', 'turm', 'tanne', 'tulpe'],
  k: ['katze', 'kanne', 'kuchen', 'kuerbis'],
  f: ['fisch', 'fahne'],
  w: ['wal', 'wurm'],
  s: ['sonne'],
  i: ['igel'],
  o: ['oma'],
  e: ['ente'],
  a: ['apfel'],
  p: ['pony'],
  b: ['banane'],
  l: ['loewe'],
  z: ['zebra'],
  n: ['nuss'],
  r: ['rose'],
};
export const soundOf = id => Object.keys(SOUNDS).find(k => SOUNDS[k].includes(id));
