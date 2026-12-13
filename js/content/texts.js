// Alles, was Fips sagt. Kurze Sätze, höchstens acht Wörter.
// Aus dieser Datei erzeugt tools/list-texts.mjs die Liste für die Sprach-Clips –
// deshalb steht hier jeder Satz, der je gesprochen wird, auch die zusammengesetzten.
// Kein DOM, kein Browser: wird auch von Node gelesen.
// Wortwahl wie in der Kita: „Tipp …", „genauso viele", „Was gehört nicht dazu?".
import { WORDS, the, nameIt, RHYMES, SOUNDS, sylSay, PASST_GROUPS, SYL_WORDS } from './words.js';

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
// Zauberwald, „Was gehört nicht dazu?": Fips sagt, was die anderen gemeinsam haben (stimmt immer)
export const CAT_OTHERS = { tier: 'Die anderen sind Tiere.', blume: 'Die anderen sind Blumen.', essen: 'Die anderen kann man essen.' };
const CAT_TIPP = { tier: 'Fast alle sind Tiere. Welches nicht?', blume: 'Fast alle sind Blumen. Welches nicht?', essen: 'Fast alle kann man essen. Welches nicht?' };
// Raum-Lage: wo das Ding jetzt liegt
const WHERE_DAT = { auf: 'auf dem Tisch', unter: 'unter dem Tisch', neben: 'neben dem Tisch', in: 'in der Kiste' };
const COLOR_BASE = { rot: 'rot', blau: 'blau', gelb: 'gelb', gruen: 'grün', lila: 'lila' };
// Formen erkennen: was die Form ausmacht (Hilfe)
const FORM_INFO = {
  kreis: 'Ein Kreis ist ganz rund.', dreieck: 'Ein Dreieck hat drei Ecken.', quadrat: 'Ein Quadrat hat vier gleiche Seiten.',
  rechteck: 'Ein Rechteck ist lang und hat vier Ecken.', herz: 'Ein Herz hat oben zwei Bögen.', stern: 'Ein Stern hat lauter Zacken.',
};

/** Buchstaben mit Bildwort (alle im Spiel). Vokale werden als Laut = Name gesprochen. */
export const LETTER_WORDS = {
  A: ['Apfel', 'apfel'], B: ['Banane', 'banane'], D: ['Dino', 'dino'], E: ['Ente', 'ente'], F: ['Fahne', 'fahne'],
  G: ['Gabel', 'gabel'], H: ['Hund', 'hund'], I: ['Igel', 'igel'], K: ['Katze', 'katze'], L: ['Löwe', 'loewe'],
  M: ['Mond', 'mond'], N: ['Nest', 'nest'], O: ['Oma', 'oma'], P: ['Pony', 'pony'], R: ['Rose', 'rose'],
  S: ['Sonne', 'sonne'], T: ['Turm', 'turm'], U: ['Ufo', 'ufo'], W: ['Wal', 'wal'], Z: ['Zebra', 'zebra'],
};
export const LETTER_LIST = Object.keys(LETTER_WORDS);

export const T = {
  // Start und Figur
  // Was zusammengehört, steht in EINEM Satz-Clip: dann klingt es wie gesprochen statt zusammengestückelt.
  intro: 'Hallo! Ich bin Fips, der kleine Drache. Wer möchtest du sein? Tipp auf ein Bild!',
  story: 'Bald feiern wir ein großes Burgfest! Hilfst du mir dabei?',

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
  round_done: 'Super gemacht! Das Pony ist am Ziel.',

  // Schatztruhe
  chest: 'Eine Schatztruhe! Such dir ein Geschenk aus.',
  chest_one: 'Probier doch mal was anderes!',
  chest_first: 'Ein Geschenk für deinen ersten Besuch!',
  chest_next: 'Zur Burg, noch mal oder weiter?',
  chest_pick: 'Such dir ein Geschenk aus!',
  gem: 'Ein Edelstein für deine Kiste!',

  // Burg
  castle_go: 'Deine Burg!',
  castle: 'Das ist deine Burg!',
  castle_empty: 'Das ist deine Burg! Noch ist sie leer. Spiel und sammle Geschenke!',
  castle_many: 'So viele Edelsteine!',
  gallery: 'Das hast du gemalt!',
  gallery_new: 'Deine Bilder hängen jetzt in der Burg.',
  gallery_tor: 'Tipp auf das Tor!',
  gallery_room: 'Hier hängen deine Bilder!',
  feast: 'Jetzt feiern wir das Burgfest!',
  feast_danke: 'Danke für deine Hilfe! Ohne dich gäbe es kein Fest.',
  feast_soon: 'Bald ist das Burgfest!',

  // Abschied
  pause: 'Ich bin müde. Ich gehe jetzt schlafen. Bis morgen!',

  // Schatzkammer
  zaehlen: 'Tipp alle an. Wir zählen zusammen!',
  zaehlen_allein: 'Jetzt zählst du! Tipp alle an und zähl laut mit!',
  wieviele: 'Wie viele sind es?',
  wieviele_zahl: 'Wie viele sind es? Tipp auf die Zahl!',
  nochmal_zaehlen: 'Wir zählen noch mal zusammen.',
  genau: n => `Genau, ${NUM[n]}!`,
  einpacken: (n, thing) => `Leg ${amount(n, thing, true)} in die Kiste.`,
  eingepackt: (n, thing) => `Super, ${amount(n, thing)}!`,
  fertig: 'Fertig? Dann tipp auf den grünen Knopf!',
  zuviel: 'Zu viele! Tipp eins an, dann hüpft es wieder raus.',
  leer: want => `Die Kiste ist noch leer. Wir brauchen ${NUM[want]}.`,
  brauchen: (have, want) => (have === 1 ? `Erst eins. Wir brauchen ${NUM[want]}.` : `Das sind erst ${NUM[have]}. Wir brauchen ${NUM[want]}.`),
  zahl_welche: 'Wie viele sind es? Tipp auf die Zahl!',
  zahl_ist: n => `Das ist die ${ZAHL[n]}.`,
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
  mehr_gleich: 'Wo sind mehr? Oder sind es genauso viele?',
  weniger_gleich: 'Wo sind weniger? Oder sind es genauso viele?',
  gleich_hier: 'Genauso viele? Dann tipp hier!',
  gleich: 'Genauso viele!',
  ordnen: 'Ich lege sie ordentlich hin.',
  treppe: 'Welche Zahl fehlt auf der Treppe?',
  treppe_weiter: 'Welche Zahl kommt als Nächstes?',
  form_wo: s => `Wo ist ${DER[SHAPES[s].g]} ${SHAPES[s].word}?`,
  form_done: s => `${cap(DER[SHAPES[s].g])} ${SHAPES[s].word}!`,
  form_info: s => FORM_INFO[s],
  form_gedreht: 'Das Quadrat! Es ist nur gedreht.',
  groesse: (thing, adj) => `Wo ist ${DER[THINGS[thing].g]} ${ADJ[adj]} ${THINGS[thing].one}?`,
  groesse_done: (thing, adj) => `${cap(DER[THINGS[thing].g])} ${ADJ[adj]} ${THINGS[thing].one}!`,
  groesse_tipp: 'Schau: klein, größer, am größten!',
  ordnen_groesse: 'Fang mit dem kleinsten an!',
  ordnen_done: 'Vom kleinsten bis zum größten – super!',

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
  buchstabe_done: L => `So fängt ${LETTER_WORDS[L][0]} an!`,
  name: 'Wir schreiben deinen Namen!',
  name_start: 'Das ist der Anfang von deinem Namen!',
  name_more: 'Das ist ein Stück von deinem Namen!',
  name_next: 'Und jetzt der nächste Buchstabe!',
  name_done: 'Das ist dein Name!',

  // Zauberwald
  farben: 'Leg jeden Stein zu seiner Farbe!',
  farbe_wo: c => `Wo ist der ${COLOR_WORDS[c][1]} Stein?`,
  farben2: 'Leg jeden Stein in seine Truhe!',
  farben2_a: 'Schau genau: Farbe und Form!',
  paare: 'Welcher Schild sieht aus wie der große?',
  paare_tipp: 'Schau auf die Farbe und das Bild!',
  schatten: 'Zieh jedes Bild auf seinen Schatten!',
  memory: 'Finde zwei gleiche Bilder!',
  memory_look: 'Schau gut hin!',
  passt: 'Was gehört nicht dazu?',
  passt_why: (id, cat) => `${nameIt(id)} ${CAT_OTHERS[cat]}`,
  passt_tipp: cat => CAT_TIPP[cat],
  muster: 'Welches Fähnchen kommt jetzt?',
  muster_done: c => `Genau, ${COLOR_BASE[c]}!`,
  ablauf1: 'Was war ganz am Anfang? Tipp drauf!',
  ablauf2: 'Was war zuerst?',
  ablauf3: 'Was war zuerst? Was kam dann? Leg die Bilder hin!',
  raum: (thing, where) => `Leg ${DER[THINGS[thing].g] === 'der' ? 'den' : DER[THINGS[thing].g]} ${THINGS[thing].one} ${WHERE[where]}!`,
  raum_done: (thing, where) => `${cap(DER[THINGS[thing].g])} ${THINGS[thing].one} liegt ${WHERE_DAT[where]}!`,

  // Musikgarten
  konzert: 'Mach Musik! Tipp alles an!',
  konzert_tanz: 'Ich tanze mit!',
  tempo: 'Schnecke oder Hase?',
  tempo_schnecke: 'Die Schnecke ist langsam.',
  tempo_hase: 'Der Hase ist schnell.',
  tempo_done: { schnecke: 'Langsam, wie die Schnecke!', hase: 'Schnell, wie der Hase!' },
  hoch: 'Vogel oder Frosch?',
  hoch_vogel: 'Der Vogel singt hoch.',
  hoch_frosch: 'Der Frosch singt tief.',
  hoch_done: { vogel: 'Hoch, wie der Vogel!', frosch: 'Tief, wie der Frosch!' },
  rauf: 'Rauf oder runter?',
  rauf_rauf: 'So klingt es, wenn es rauf geht.',
  rauf_runter: 'Und so geht es runter.',
  rauf_done: { rauf: 'Es ging rauf!', runter: 'Es ging runter!' },
  rhythmus: 'Hör zu! Dann trommelst du nach.',
  silben_mit: 'Trommel mit!',
  silben_zusammen: 'Noch mal zusammen!',
  silben_name: 'Dein Name!',
  silben_vor: 'Hör zu!',
  // Ein Wort in Silben: „Po – ny!" (die Clips haben kleine Pausen zwischen den Silben)
  silben_wort: id => `${WORDS[id].syl.join(' – ')}!`,
  getrommelt: n => ['', 'Einmal getrommelt!', 'Zweimal getrommelt!', 'Dreimal getrommelt!', 'Viermal getrommelt!'][n],
  reim: id => `Was reimt sich auf ${WORDS[id].word}?`,
  reim_done: (a, b) => `${WORDS[a].word}, ${WORDS[b].word}!`,
  anlaut: id => `Was fängt so an wie ${WORDS[id].word}?`,
  anlaut_done: (a, b) => `${WORDS[a].word} und ${WORDS[b].word}!`,
  wort: id => `${WORDS[id].word}!`,
  echo: 'Hör gut zu! Dann spielst du nach.',
  echo_du: 'Jetzt du!',
  echo_nochmal: 'Hör noch mal zu.',
  echo_zusammen: 'Komm, wir spielen es zusammen!',
};

/**
 * Reim-Verse: Fips spricht einen kleinen Vers, das letzte Wort fehlt – es reimt sich auf das Bild oben.
 * Schlüssel = das Bild oben (es kommt im Vers vor), das fehlende Wort ist sein Reimpartner (RHYMES).
 */
export const VERSES = {
  haus: 'In dem Haus wohnt eine kleine …',
  maus: 'Eine kleine graue Maus wohnt in einem …',
  rose: 'Im Garten blüht die Rose. Rot ist meine …',
  hose: 'Ich hab eine grüne Hose. Ich pflück dir eine …',
  tanne: 'Unter der großen Tanne steht eine volle …',
  kanne: 'Ich gieße mit der Kanne die kleine …',
  tisch: 'Auf dem Tisch im Glas schwimmt ein …',
  fisch: 'Mein Fisch im Glas steht auf dem …',
  turm: 'Oben auf dem hohen Turm sitzt ein …',
  wurm: 'Der kleine grüne Wurm klettert auf den …',
  hund: 'Ich kraule meinen Hund. Ich lache mit dem …',
  mund: 'Wau, wau, ruft mein Mund. Ich bin ein kleiner …',
  hase: 'Der kleine weiße Hase hat eine rosa …',
  nase: 'Wer schnuppert mit der Nase? Das ist der …',
  wal: 'Im Meer schwimmt ein Wal. Er trägt einen …',
  schal: 'Mit Mütze und mit Schal schwimmt ein …',
  sonne: 'Warm scheint die Sonne auf die alte …',
  tonne: 'Ich sitz auf der Tonne in der …',
  igel: 'Der kleine runde Igel schaut in den …',
  spiegel: 'Schau mal in den Spiegel! Da ist ein …',
  katze: 'Die kleine graue Katze leckt sich die …',
  tatze: 'Weich ist die Tatze von der kleinen …',
  krone: 'Der König mit der Krone isst eine …',
  bohne: 'Die kleine grüne Bohne trägt eine …',
};

/** Fips erzählt die Bildfolge nach dem Ordnen: zuerst – dann – zum Schluss. */
export const SEQ_TEXT = {
  ei: 'Zuerst das Ei. Dann schlüpft das Küken. Zum Schluss ist es da!',
  blume: 'Zuerst der Samen. Dann wächst die Pflanze. Zum Schluss die Blume!',
  apfel: 'Zuerst ist der Apfel ganz. Dann angebissen. Zum Schluss aufgegessen.',
  schneemann: 'Zuerst ist der Schneemann ganz. Dann schmilzt er. Zum Schluss eine Pfütze.',
  kerze: 'Zuerst ist die Kerze lang. Dann brennt sie ab. Zum Schluss ist sie aus.',
  frosch: 'Zuerst der Laich. Dann die Kaulquappe. Zum Schluss der Frosch!',
  raupe: 'Zuerst die Raupe. Dann die Puppe. Zum Schluss der Schmetterling!',
  malen: 'Zuerst ist das Blatt leer. Dann wird gemalt. Zum Schluss eine Sonne!',
  geschenk: 'Zuerst ist es eingepackt. Dann geht es auf. Zum Schluss ein Teddy!',
  kuchen: 'Zuerst ist der Kuchen ganz. Dann fehlt ein Stück. Zum Schluss nur Krümel.',
  banane: 'Zuerst ist die Banane zu. Dann geschält. Zum Schluss aufgegessen.',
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

// Geschenke wachsen in der Burg (siehe js/content/castle.js): „Deine Rose ist gewachsen!"
const art = gift => gift.the.split(' ')[0];
/** „die Rose" -> „Deine Rose", „der rote Umhang" -> „Dein roter Umhang" */
const yours = gift => {
  const [a, w, ...rest] = gift.the.split(' ');
  const adj = w[0] === w[0].toLowerCase();
  if (a === 'die') return ['Deine', w, ...rest].join(' ');
  return ['Dein', adj ? w + (a === 'der' ? 'r' : 's') : w, ...rest].join(' ');
};
const pron = gift => ({ die: 'sie', der: 'er', das: 'es' })[art(gift)];
// Je Art: [nach dem Aussuchen, Stufe 2, Stufe 3 (fertig)]
const GROW = {
  plant: [g => `Spiel weiter, dann wächst ${pron(g)}!`, g => `${yours(g)} ist gewachsen!`, g => `${yours(g)} ist jetzt ganz groß!`],
  bloom: [g => `Spiel weiter, dann wächst ${pron(g)}!`, g => `${yours(g)} ist gewachsen!`, g => `${yours(g)} blüht!`],
  animal: [g => `Spiel weiter, dann wächst ${pron(g)}!`, g => `${yours(g)} ist gewachsen!`, g => `${yours(g)} ist jetzt groß!`],
  hoist: [g => `Spiel weiter, dann geht ${pron(g)} höher!`, g => `${yours(g)} geht höher!`, g => `${yours(g)} weht ganz oben!`],
  build: [g => `Spiel weiter, dann wird ${pron(g)} fertig!`, g => `${yours(g)} ist halb fertig!`, g => `${yours(g)} ist fertig!`],
  stars: [() => 'Spiel weiter, dann kommen mehr Sterne!', () => 'Am Himmel sind mehr Sterne!', () => 'Dein Sternenhimmel ist fertig!'],
};
/** Was Fips sagt, wenn ein Geschenk die Stufe stage erreicht (1 = gerade ausgesucht, 3 = fertig). */
export const growText = (gift, stage) => GROW[gift.grow][stage - 1](gift);

/**
 * Wie die Computerstimme einen Clip sprechen soll, wenn das nicht der Text selbst ist (für tools/gen-audio.py):
 * Silben einzeln mit kurzen Pausen („Po – ny!" -> „Po [[slnc 350]] ni!") und Silben, die anders geschrieben werden müssen.
 */
export function sayForms() {
  const out = {};
  for (const id of SYL_WORDS) {
    const w = WORDS[id];
    if (w.syl.length > 1) out[T.silben_wort(id)] = w.syl.map((_, k) => sylSay(id, k)).join(' [[slnc 350]] ') + '!';
    w.syl.forEach((x, k) => { if (sylSay(id, k) !== x) out[x] = sylSay(id, k); });
  }
  return out;
}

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
  add(Object.values(VERSES));
  const things = Object.keys(THINGS);
  for (let n = 1; n <= 20; n++) add(T.genau(n));
  for (let n = 1; n <= 10; n++) for (const thing of things) { add(T.einpacken(n, thing)); add(T.eingepackt(n, thing)); }
  for (let want = 1; want <= 10; want++) { add(T.leer(want)); for (let have = 1; have < want; have++) add(T.brauchen(have, want)); }
  for (let n = 1; n <= 10; n++) add(T.zahl_zeigen(n));
  for (let n = 1; n <= 20; n++) add(T.zahl_ist(n));
  for (let n = 1; n <= 4; n++) add(T.getrommelt(n));
  for (const thing of things) for (const by of [1, 2]) for (const plus of [true, false]) add(T.dazu(thing, by, plus));
  for (const thing of things) for (const adj of Object.keys(ADJ)) add([T.groesse(thing, adj), T.groesse_done(thing, adj)]);
  for (const thing of things) for (const where of Object.keys(WHERE)) add([T.raum(thing, where), T.raum_done(thing, where)]);
  for (const s of Object.keys(SHAPES)) add([T.form_wo(s), T.form_done(s), T.form_info(s)]);
  for (const c of Object.keys(COLOR_BASE)) add(T.muster_done(c));
  for (const cat of Object.keys(CAT_TIPP)) add(T.passt_tipp(cat));
  for (const c of Object.keys(COLOR_WORDS)) add([COLOR_WORDS[c][0], T.farbe_wo(c)]);
  for (let n = 1; n <= 21; n++) add(gemsText(n));
  for (const L of LETTER_LIST) add(T.buchstabe_done(L));
  for (const id of Object.keys(WORDS)) add([nameIt(id), T.wort(id)]);
  for (const [cat, ids] of Object.entries(PASST_GROUPS)) for (const [other, odds] of Object.entries(PASST_GROUPS)) if (other !== cat) for (const id of odds) add(T.passt_why(id, cat));
  for (const id of SYL_WORDS) { add(T.silben_wort(id)); WORDS[id].syl.forEach(x => add(x)); }
  for (const [a, b] of RHYMES) add([T.reim(a), T.reim(b), T.reim_done(a, b), T.reim_done(b, a)]);
  for (const ids of Object.values(SOUNDS).filter(l => l.length > 1)) for (const a of ids) { add(T.anlaut(a)); for (const b of ids) if (a !== b) add(T.anlaut_done(a, b)); }
  add(gemMore());
  Object.values(FIGURES).forEach(f => add([f.you, f.hi]));
  add(extra);
  return [...new Set(out)];
}

export { the, nameIt };
