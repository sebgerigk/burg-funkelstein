// Alles, was Fips sagt. Kurze Sätze, höchstens acht Wörter.
// Aus dieser Datei erzeugt tools/list-texts.mjs die Liste für die Sprach-Clips –
// deshalb steht hier jeder Satz, der je gesprochen wird, auch die zusammengesetzten.
// Kein DOM, kein Browser: wird auch von Node gelesen.
// Wortwahl wie in der Kita: „Tipp …", „genauso viele", „Was gehört nicht dazu?".
import { WORDS, the, nameIt, RHYMES, SOUNDS } from './words.js';

export const NUM = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben',
  'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn',
  'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];
// Die Zahl als Name: „die Vier"
const ZAHL = ['', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn',
  'Elf', 'Zwölf', 'Dreizehn', 'Vierzehn', 'Fünfzehn', 'Sechzehn', 'Siebzehn', 'Achtzehn', 'Neunzehn', 'Zwanzig'];

// Zahlwort vor einem Nomen: „ein Apfel", „zwei Äpfel"
const ART = { m: 'ein', n: 'ein', f: 'eine' };
const ART_AKK = { m: 'einen', n: 'ein', f: 'eine' };
const DER = { m: 'der', f: 'die', n: 'das' };

/** Dinge zum Zählen. g: Geschlecht, one/many: Einzahl/Mehrzahl. */
export const THINGS = {
  edelstein: { g: 'm', one: 'Edelstein', many: 'Edelsteine' },
  apfel: { g: 'm', one: 'Apfel', many: 'Äpfel' },
  hufeisen: { g: 'n', one: 'Hufeisen', many: 'Hufeisen' },
  krone: { g: 'f', one: 'Krone', many: 'Kronen' },
};

const amount = (n, thing, akk = false) => {
  const t = THINGS[thing];
  if (n === 1) return `${(akk ? ART_AKK : ART)[t.g]} ${t.one}`;
  return `${NUM[n]} ${t.many}`;
};
const cap = s => s[0].toUpperCase() + s.slice(1);

// Groß und klein: „der große Apfel", „die größte Krone"
const ADJ = { gross: 'große', klein: 'kleine', groesste: 'größte', kleinste: 'kleinste' };
// Raum-Lage: wohin das Ding soll
export const WHERE = { auf: 'auf den Tisch', unter: 'unter den Tisch', neben: 'neben den Tisch', in: 'in die Kiste' };
// Farben (Adjektiv: „der rote Stein"; lila, rosa, orange bleiben unverändert)
export const COLOR_WORDS = {
  rot: ['Rot!', 'rote'], blau: ['Blau!', 'blaue'], gelb: ['Gelb!', 'gelbe'], gruen: ['Grün!', 'grüne'], lila: ['Lila!', 'lila'],
  orange: ['Orange!', 'orange'], rosa: ['Rosa!', 'rosa'], braun: ['Braun!', 'braune'], weiss: ['Weiß!', 'weiße'], schwarz: ['Schwarz!', 'schwarze'],
};
// Formen erkennen
export const SHAPES = {
  kreis: { g: 'm', word: 'Kreis' }, dreieck: { g: 'n', word: 'Dreieck' }, quadrat: { g: 'n', word: 'Quadrat' },
  rechteck: { g: 'n', word: 'Rechteck' }, herz: { g: 'n', word: 'Herz' }, stern: { g: 'm', word: 'Stern' },
};
// Zauberwald, „Was gehört nicht dazu?": Oberbegriff, verneint
const NOT_CAT = { tier: { m: 'kein Tier', f: 'kein Tier', n: 'kein Tier' }, blume: { m: 'keine Blume', f: 'keine Blume', n: 'keine Blume' }, essen: { m: 'nichts zum Essen', f: 'nichts zum Essen', n: 'nichts zum Essen' } };
const ER = { m: 'Er', f: 'Sie', n: 'Es' };

/** Buchstaben mit Bildwort (alle im Spiel). Vokale werden als Laut = Name gesprochen. */
export const LETTER_WORDS = {
  A: ['Apfel', 'apfel'], B: ['Banane', 'banane'], D: ['Drache', 'drache'], E: ['Ente', 'ente'], F: ['Fahne', 'fahne'],
  G: ['Geschenk', 'geschenk'], H: ['Hund', 'hund'], I: ['Igel', 'igel'], K: ['Katze', 'katze'], L: ['Löwe', 'loewe'],
  M: ['Mond', 'mond'], N: ['Nest', 'nest'], O: ['Oma', 'oma'], P: ['Pony', 'pony'], R: ['Rose', 'rose'],
  S: ['Sonne', 'sonne'], T: ['Turm', 'turm'], U: ['Uhu', 'uhu'], W: ['Wal', 'wal'], Z: ['Zebra', 'zebra'],
};
export const LETTER_LIST = Object.keys(LETTER_WORDS);
const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const T = {
  // Start und Figur
  // Was zusammengehört, steht in EINEM Satz-Clip: dann klingt es wie gesprochen statt zusammengestückelt.
  intro: 'Hallo! Ich bin Fips, der kleine Drache. Wer möchtest du sein? Tipp auf ein Bild!',
  story: 'Bald feiern wir ein großes Burgfest! Hilfst du mir? Dann bekommst du Geschenke.',

  // Karte
  map: 'Wohin gehen wir? Tipp auf ein Bild!',
  map_again: 'Wohin gehen wir jetzt?',

  // Orte
  place_again: 'Was spielen wir jetzt?',

  // In der Runde
  praise: ['Super!', 'Genau!', 'Toll gemacht!', 'Prima!', 'Klasse!', 'Juhu!'],
  retry: ['Hm, schau noch mal!', 'Noch mal gucken!', 'Schau genau hin!'],
  close: 'Fast! Probier es noch mal.',
  hint: 'Schau mal, hier!',
  ack: ['Ja, da ist es.', 'Ja, das ist es.'],
  slow: 'Langsam! Schau mal genau.',
  practice: 'Das üben wir bald noch mal!',

  // Schatztruhe
  chest: 'Eine Schatztruhe! Such dir ein Geschenk aus.',
  chest_one: 'Probier doch mal was anderes!',
  chest_first: 'Ein Geschenk für deinen ersten Besuch!',
  chest_next: 'Zur Burg, noch mal oder weiter?',
  gem: 'Ein Edelstein für deine Kiste!',

  // Burg
  castle_go: 'Deine Burg!',
  castle: 'Das ist deine Burg!',
  castle_empty: 'Das ist deine Burg! Noch ist sie leer. Spiel und sammle Geschenke!',
  castle_many: 'So viele Edelsteine!',
  gallery: 'Das hast du gemalt!',
  feast: 'Jetzt feiern wir das Burgfest!',
  feast_soon: 'Bald ist das Burgfest!',

  // Abschied
  pause: 'Ich bin müde. Ich gehe jetzt schlafen. Bis morgen!',

  // Schatzkammer
  zaehlen: 'Tipp alle an. Wir zählen zusammen!',
  zaehlen_allein: 'Tipp alle an und zähl leise mit!',
  wieviele: 'Wie viele sind es?',
  wieviele_zahl: 'Wie viele sind es? Tipp auf die Zahl!',
  nochmal_zaehlen: 'Wir zählen noch mal zusammen.',
  genau: n => `Genau, ${NUM[n]}!`,
  einpacken: (n, thing) => `Leg ${amount(n, thing, true)} in die Kiste.`,
  eingepackt: (n, thing) => `Super, ${amount(n, thing)}!`,
  fertig: 'Fertig? Dann tipp auf den grünen Knopf!',
  zuviel: 'Zu viele! Tipp eins an, dann hüpft es wieder raus.',
  leer: 'Die Kiste ist noch leer.',
  brauchen: (have, want) => `Das sind ${NUM[have]}. Wir brauchen ${NUM[want]}.`,
  zahl_welche: 'Wie viele sind das? Tipp auf die Zahl!',
  zahl_zeigen: n => `Das ist die ${ZAHL[n]}. Wo sind genauso viele?`,
  dazu_look: 'Schau gut zu!',
  zudecken: 'Jetzt kommt das Tuch drüber.',
  dazu: (thing, by, plus) => {
    const t = THINGS[thing];
    const who = by === 1 ? `${ART[t.g]} ${t.one}` : `${NUM[by]} ${t.many}`;
    const verb = plus ? (by === 1 ? 'kommt dazu' : 'kommen dazu') : (by === 1 ? 'geht weg' : 'gehen weg');
    return `${cap(who)} ${verb}!`;
  },
  jetzt: 'Wie viele sind es jetzt?',
  blick: 'Wo sind genauso viele?',
  blick_schnell: 'Schau schnell! Wo sind genauso viele?',
  mehr: 'Wo sind mehr?',
  mehr_gleich: 'Wo sind mehr? Oder sind es gleich viele?',
  weniger_gleich: 'Wo sind weniger? Oder sind es gleich viele?',
  gleich_hier: 'Gleich viele? Dann tipp hier!',
  gleich: 'Gleich viele!',
  ordnen: 'Ich lege sie ordentlich hin.',
  treppe: 'Welche Zahl fehlt auf der Treppe?',
  treppe_weiter: 'Welche Zahl kommt als Nächstes?',
  form_wo: s => `Wo ist ${DER[SHAPES[s].g]} ${SHAPES[s].word}?`,
  form_done: s => `${cap(DER[SHAPES[s].g])} ${SHAPES[s].word}!`,
  groesse: (thing, adj) => `Wo ist ${DER[THINGS[thing].g]} ${ADJ[adj]} ${THINGS[thing].one}?`,
  ordnen_groesse: 'Tipp vom kleinsten bis zum größten!',

  // Schreibturm
  weg: 'Fahr den Weg mit dem Finger nach.',
  linie: 'Mal die Linie mit dem Finger nach.',
  weg_start: 'Fang bei mir an!',
  start_punkt: 'Fang am Punkt an!',
  weiter: 'Und jetzt hier weiter!',
  zusammen: 'Komm, wir malen es zusammen!',
  nachmalen: 'Mal das hier nach!',
  formen: {
    kreis: 'Mal einen Kreis!', kreuz: 'Mal ein Kreuz!', ei: 'Mal ein Ei!', bogen: 'Mal einen Regenbogen!', bogen2: 'Mal ein Lächeln!', mond: 'Mal einen Mond!',
    sonne: 'Mal eine Sonne!', ballon: 'Mal einen Luftballon!', schneemann: 'Mal einen Schneemann!', apfel: 'Mal einen Apfel!',
    quadrat: 'Mal ein Quadrat!', dreieck: 'Mal ein Dreieck!', rechteck: 'Mal eine Tür!', haus: 'Mal ein Haus!', fahne: 'Mal eine Fahne!',
    turm: 'Mal einen Turm!', herz: 'Mal ein Herz!', tanne: 'Mal eine Tanne!',
  },
  formen_done: {
    kreis: 'Ein Kreis!', kreuz: 'Ein Kreuz!', ei: 'Ein Ei!', bogen: 'Ein Regenbogen!', bogen2: 'Ein Lächeln!', mond: 'Ein Mond!', sonne: 'Eine Sonne!',
    ballon: 'Ein Luftballon!', schneemann: 'Ein Schneemann!', apfel: 'Ein Apfel!', quadrat: 'Ein Quadrat!', dreieck: 'Ein Dreieck!',
    rechteck: 'Eine Tür!', haus: 'Ein Haus!', fahne: 'Eine Fahne!', turm: 'Ein Turm!', herz: 'Ein Herz!', tanne: 'Eine Tanne!',
  },
  // Buchstaben: nie den Namen („Em"), sondern den Laut über das Bildwort – wie in der Schule.
  buchstabe_nach: 'Fahr diesen Buchstaben nach!',
  buchstabe_schreib: 'Schreib diesen Buchstaben!',
  buchstabe_done: L => (VOWELS.includes(L) ? `${L} wie ${LETTER_WORDS[L][0]}!` : `So fängt ${LETTER_WORDS[L][0]} an!`),
  name: 'Wir schreiben deinen Namen!',
  name_start: 'So fängt dein Name an!',
  name_next: 'Und jetzt der nächste Buchstabe!',
  name_done: 'Das ist dein Name!',

  // Zauberwald
  farben: 'Leg jeden Stein zu seiner Farbe!',
  farbe_wo: c => `Wo ist der ${COLOR_WORDS[c][1]} Stein?`,
  farben2: 'Leg jeden Stein in seine Truhe!',
  paare: 'Welcher Schild sieht aus wie der große?',
  schatten: 'Zieh jedes Bild auf seinen Schatten!',
  memory: 'Finde zwei gleiche Bilder!',
  memory_look: 'Schau gut hin!',
  passt: 'Was gehört nicht dazu?',
  passt_not: (id, cat) => `${nameIt(id)} ${ER[WORDS[id].g]} ist ${NOT_CAT[cat][WORDS[id].g]}.`,
  muster: 'Welches Fähnchen kommt jetzt?',
  ablauf1: 'Was war ganz am Anfang? Tipp drauf!',
  ablauf2: 'Was war zuerst?',
  ablauf3: 'Leg die Bilder der Reihe nach!',
  raum: (thing, where) => `Leg ${DER[THINGS[thing].g] === 'der' ? 'den' : DER[THINGS[thing].g]} ${THINGS[thing].one} ${WHERE[where]}!`,

  // Musikgarten
  silben: 'Hör gut zu und trommel mit!',
  silben_nochmal: 'Hör noch mal zu und trommel mit!',
  reim: id => `Was reimt sich auf ${WORDS[id].word}?`,
  reim_done: (a, b) => `${WORDS[a].word}, ${WORDS[b].word}!`,
  anlaut: id => `Was fängt so an wie ${WORDS[id].word}?`,
  anlaut_done: (a, b) => `${WORDS[a].word} und ${WORDS[b].word}!`,
  wort: id => `${WORDS[id].word}!`,
  echo: 'Hör gut zu! Dann spielst du nach.',
  echo_du: 'Jetzt du!',
  echo_nochmal: 'Hör noch mal zu.',
};

/** Fips benennt die Bildfolge nach dem Ordnen: „Ei, Küken, Huhn." */
export const SEQ_TEXT = {
  ei: 'Ei, Küken, Huhn.',
  blume: 'Samen, Pflanze, Blume.',
  apfel: 'Ganz, angebissen, aufgegessen.',
  schneemann: 'Schneemann, Matsch, weg.',
  kerze: 'Lange Kerze, kurze Kerze, aus.',
  frosch: 'Laich, Kaulquappe, Frosch.',
  raupe: 'Raupe, Puppe, Schmetterling.',
  malen: 'Leeres Blatt, malen, fertiges Bild.',
  geschenk: 'Eingepackt, aufgemacht, ein Teddy!',
  kuchen: 'Ganzer Kuchen, ein Stück weg, leer.',
  banane: 'Banane, geschält, aufgegessen.',
};

/** Figuren: id, wie Fips sie anspricht. */
export const FIGURES = {
  ritterin: { name: 'Ritterin', you: 'Du bist die Ritterin!', hi: 'Hallo, Ritterin!' },
  ritter: { name: 'Ritter', you: 'Du bist der Ritter!', hi: 'Hallo, Ritter!' },
  prinzessin: { name: 'Prinzessin', you: 'Du bist die Prinzessin!', hi: 'Hallo, Prinzessin!' },
  prinz: { name: 'Prinz', you: 'Du bist der Prinz!', hi: 'Hallo, Prinz!' },
  burgkind: { name: 'Burgkind', you: 'Du bist das Burgkind!', hi: 'Hallo, Burgkind!' },
};

/** „Du hast sieben Edelsteine!" – bis zwanzig, darüber „So viele Edelsteine!" */
export const gemsText = n => (n <= 20 ? (n === 1 ? 'Du hast einen Edelstein!' : `Du hast ${NUM[n]} Edelsteine!`) : T.castle_many);

/** „Das Pony kommt in deine Burg!" */
export const giftText = gift => `${cap(gift.the)} kommt in deine Burg!`;
/** „Das Pony!" beim Antippen in der Burg */
export const giftName = gift => `${cap(gift.the)}!`;
/** Geschenk und Hinweis in EINEM Satz-Clip: „Das Pony kommt in deine Burg! Probier doch mal was anderes!" */
export const giftMore = gift => `${giftText(gift)} ${T.chest_one}`;
export const gemMore = () => `${T.gem} ${T.chest_one}`;

/** Jeder Satz, der je gesprochen werden kann (für tools/gen-audio.py). */
export function allTexts(extra = []) {
  const out = [];
  const add = v => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(add);
    else if (v && typeof v === 'object') Object.values(v).forEach(add);
  };
  add(Object.values(T).filter(v => typeof v !== 'function'));
  add(NUM.slice(1));
  add(Object.values(SEQ_TEXT));
  const things = Object.keys(THINGS);
  for (let n = 1; n <= 20; n++) add(T.genau(n));
  for (let n = 1; n <= 10; n++) for (const thing of things) { add(T.einpacken(n, thing)); add(T.eingepackt(n, thing)); }
  for (let want = 1; want <= 10; want++) for (let have = 1; have < want; have++) add(T.brauchen(have, want));
  for (let n = 1; n <= 10; n++) add(T.zahl_zeigen(n));
  for (const thing of things) for (const by of [1, 2]) for (const plus of [true, false]) add(T.dazu(thing, by, plus));
  for (const thing of things) for (const adj of Object.keys(ADJ)) add(T.groesse(thing, adj));
  for (const thing of things) for (const where of Object.keys(WHERE)) add(T.raum(thing, where));
  for (const s of Object.keys(SHAPES)) add([T.form_wo(s), T.form_done(s)]);
  for (const c of Object.keys(COLOR_WORDS)) add([COLOR_WORDS[c][0], T.farbe_wo(c)]);
  for (let n = 1; n <= 21; n++) add(gemsText(n));
  for (const L of LETTER_LIST) add(T.buchstabe_done(L));
  for (const id of Object.keys(WORDS)) add([nameIt(id), T.wort(id)]);
  for (const id of Object.keys(WORDS)) for (const cat of Object.keys(NOT_CAT)) if (cat !== WORDS[id].cat) add(T.passt_not(id, cat));
  for (const [a, b] of RHYMES) add([T.reim(a), T.reim(b), T.reim_done(a, b), T.reim_done(b, a)]);
  for (const ids of Object.values(SOUNDS).filter(l => l.length > 1)) for (const a of ids) { add(T.anlaut(a)); for (const b of ids) if (a !== b) add(T.anlaut_done(a, b)); }
  add(gemMore());
  Object.values(FIGURES).forEach(f => add([f.you, f.hi]));
  add(extra);
  return [...new Set(out)];
}

export { the, nameIt };
