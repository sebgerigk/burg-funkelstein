// Die vier Orte im Königreich und ihre Stationen. Reihenfolge = vorgeschlagener Weg.
// Die ids sind sprechend und bleiben stabil, damit der Spielstand erhalten bleibt,
// wenn später Stationen dazwischen eingefügt werden.
// built: false -> auf der Karte als Baustelle zu sehen.
// minStep: 2 -> gibt es erst ab „Groß" (etwa vier Jahre): Buchstaben, Ziffern, Zahlen bis 20.
export const PLACES = {
  schreib: {
    name: 'Schreibturm',
    say: 'Der Schreibturm!',
    welcome: 'Willkommen im Schreibturm! Tipp auf ein Bild.',
    built: true,
    stations: [
      { id: 'schreib-wege', title: 'Drachenwege', game: 'spuren', opts: { kind: 'wege' } },
      { id: 'schreib-wellen', title: 'Wellen und Zinnen', game: 'spuren', opts: { kind: 'wellen' } },
      { id: 'schreib-formen', title: 'Formen malen', game: 'spuren', opts: { kind: 'formen' } },
      // Buchstaben erst für Vierjährige – mit dem Laut, nicht dem Namen
      { id: 'schreib-buchstaben', title: 'Buchstaben', game: 'spuren', opts: { kind: 'buchstaben' }, minStep: 2 },
      // Nur zu sehen, wenn die Eltern den Namen eingetragen haben
      { id: 'schreib-name', title: 'Mein Name', game: 'spuren', opts: { kind: 'name' }, needsName: true },
      // Anfangslaute hören (ab „Groß"): gehört zu den Buchstaben, deshalb hier und nicht mehr im Musikgarten
      { id: 'schreib-anlaut', title: 'Wie fängt es an?', game: 'musik', opts: { kind: 'anlaut' }, minStep: 2 },
    ],
  },
  zahl: {
    name: 'Schatzkammer',
    say: 'Die Schatzkammer!',
    welcome: 'Willkommen in der Schatzkammer! Tipp auf ein Bild.',
    built: true,
    stations: [
      { id: 'zahl-zaehlen', title: 'Edelsteine zählen', game: 'zaehlen', opts: { kind: 'zaehlen' } },
      { id: 'zahl-einpacken', title: 'In die Kiste', game: 'zaehlen', opts: { kind: 'einpacken' } },
      { id: 'zahl-blick', title: 'Auf einen Blick', game: 'zaehlen', opts: { kind: 'blick' } },
      // Zwei Körbe vergleichen: bei „Klein" gibt es nur die zwei (erst ab „Groß" auch „gleich viele")
      { id: 'zahl-mehr', title: 'Wo sind mehr?', game: 'zaehlen', opts: { kind: 'mehr' }, minChoices: 2 },
      { id: 'zahl-groesse', title: 'Groß und klein', game: 'zaehlen', opts: { kind: 'groesse' } },
      { id: 'zahl-formen', title: 'Formen erkennen', game: 'zaehlen', opts: { kind: 'formen' } },
      { id: 'zahl-dazu', title: 'Einer kommt dazu', game: 'zaehlen', opts: { kind: 'dazu' } },
      { id: 'zahl-ziffer', title: 'Zahlen kennen', game: 'zaehlen', opts: { kind: 'ziffer' }, minStep: 2 },
      { id: 'zahl-treppe', title: 'Turmtreppe', game: 'zaehlen', opts: { kind: 'treppe' }, minStep: 2 },
    ],
  },
  musik: {
    name: 'Musikgarten',
    say: 'Der Musikgarten!',
    welcome: 'Willkommen im Musikgarten! Tipp auf ein Bild.',
    built: true,
    stations: [
      // Hören und mitspielen: Jedes Antippen klingt, Fips spielt mit. Zuerst frei spielen, dann hören, dann nachspielen.
      { id: 'musik-konzert', title: 'Gartenkonzert', game: 'musik', opts: { kind: 'konzert' }, free: true },
      { id: 'musik-tempo', title: 'Schnecke oder Hase?', game: 'musik', opts: { kind: 'tempo' }, minChoices: 2 },
      { id: 'musik-hoch', title: 'Vogel oder Frosch?', game: 'musik', opts: { kind: 'hoch' }, minChoices: 2 },
      { id: 'musik-rhythmus', title: 'Trommel-Echo', game: 'musik', opts: { kind: 'rhythmus' } },
      { id: 'musik-echo', title: 'Glocken-Echo', game: 'musik', opts: { kind: 'echo' } },
      { id: 'musik-silben', title: 'Wörter trommeln', game: 'musik', opts: { kind: 'silben' } },
      // Reime hören Kinder meist erst mit vier bis fünf Jahren heraus: erst ab „Groß"
      { id: 'musik-reime', title: 'Reim-Verse', game: 'musik', opts: { kind: 'reime' }, minStep: 2 },
    ],
  },
  wald: {
    name: 'Zauberwald',
    say: 'Der Zauberwald!',
    welcome: 'Willkommen im Zauberwald! Tipp auf ein Bild.',
    built: true,
    stations: [
      { id: 'wald-farben', title: 'Farben sortieren', game: 'wald', opts: { kind: 'farben' } },
      { id: 'wald-paare', title: 'Was ist gleich?', game: 'wald', opts: { kind: 'paare' } },
      { id: 'wald-schatten', title: 'Schatten-Rätsel', game: 'wald', opts: { kind: 'schatten' } },
      { id: 'wald-memory', title: 'Memory', game: 'wald', opts: { kind: 'memory' } },
      { id: 'wald-passt', title: 'Was passt nicht?', game: 'wald', opts: { kind: 'passt' } },
      { id: 'wald-muster', title: 'Fahnen-Muster', game: 'wald', opts: { kind: 'muster' } },
      { id: 'wald-ablauf', title: 'Was kommt zuerst?', game: 'wald', opts: { kind: 'ablauf' } },
      { id: 'wald-raum', title: 'Auf, unter, neben', game: 'wald', opts: { kind: 'raum' } },
    ],
  },
};

export const PLACE_ORDER = ['schreib', 'zahl', 'musik', 'wald'];

/** Ort einer Station: 'zahl-mehr' -> 'zahl'. */
export const placeOf = stationId => stationId.split('-')[0];

export function allPlaceTexts() {
  return Object.values(PLACES).flatMap(p => [p.say, p.welcome]);
}
