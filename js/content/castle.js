// Geschenke für die eigene Burg. Jedes hat einen festen Platz (siehe js/art/castle.js),
// einen Klang und eine kleine Bewegung beim Antippen.
// the: wie Fips es nennt („die rote Fahne kommt in deine Burg").
// grow: wie das Geschenk in der Burg fertig wird (siehe STAGES unten): Es kommt klein an und wächst mit jeder Runde.
// needs: kommt erst in die Truhe, wenn das andere Geschenk schon da ist (die Schaukel hängt am Apfelbaum).
// first: Geschenk für den ersten Besuch dieses Ortes (kommt nicht in die normale Truhe, ist gleich fertig).
export const GIFTS = [
  // Fahnen
  { id: 'fahne-rot', cat: 'fahne', the: 'die rote Fahne', sound: 'flap', anim: 'flutter', grow: 'hoist' },
  { id: 'fahne-blau', cat: 'fahne', the: 'die blaue Fahne', sound: 'flap', anim: 'flutter', grow: 'hoist' },
  { id: 'fahne-gelb', cat: 'fahne', the: 'die gelbe Fahne', sound: 'flap', anim: 'flutter', grow: 'hoist' },
  { id: 'fahne-gruen', cat: 'fahne', the: 'die grüne Fahne', sound: 'flap', anim: 'flutter', grow: 'hoist' },
  { id: 'fahne-stern', cat: 'fahne', the: 'die Sternenfahne', sound: 'sparkle', anim: 'flutter', grow: 'hoist' },
  { id: 'fahne-herz', cat: 'fahne', the: 'die Herzfahne', sound: 'sparkle', anim: 'flutter', grow: 'hoist' },
  { id: 'wimpel', cat: 'fahne', the: 'die Wimpelkette', sound: 'chime', anim: 'swing', grow: 'build' },
  // Tiere
  { id: 'pony', cat: 'tier', the: 'das Pony', sound: 'hop', anim: 'hop', grow: 'animal' },
  { id: 'hund', cat: 'tier', the: 'der Hund', sound: 'boing', anim: 'hop', grow: 'animal' },
  { id: 'katze', cat: 'tier', the: 'die Katze', sound: 'boing', anim: 'wiggle', grow: 'animal' },
  { id: 'huhn', cat: 'tier', the: 'das Huhn', sound: 'flap', anim: 'hop', grow: 'animal' },
  { id: 'ente', cat: 'tier', the: 'die Ente', sound: 'splash', anim: 'swim', grow: 'animal' },
  { id: 'schwan', cat: 'tier', the: 'der Schwan', sound: 'splash', anim: 'swim', grow: 'animal' },
  { id: 'eule', cat: 'tier', the: 'die Eule', sound: 'flap', anim: 'wiggle', grow: 'animal' },
  { id: 'igel', cat: 'tier', the: 'der Igel', sound: 'boing', anim: 'wiggle', grow: 'animal' },
  { id: 'hase', cat: 'tier', the: 'der Hase', sound: 'hop', anim: 'hop', grow: 'animal' },
  // Garten
  { id: 'rose', cat: 'garten', the: 'die Rose', sound: 'chime', anim: 'wiggle', grow: 'bloom' },
  { id: 'sonnenblume', cat: 'garten', the: 'die Sonnenblume', sound: 'chime', anim: 'wiggle', grow: 'bloom' },
  { id: 'tulpe', cat: 'garten', the: 'die Tulpe', sound: 'chime', anim: 'wiggle', grow: 'bloom' },
  { id: 'apfelbaum', cat: 'garten', the: 'der Apfelbaum', sound: 'boing', anim: 'wiggle', grow: 'plant' },
  { id: 'kuerbis', cat: 'garten', the: 'der Kürbis', sound: 'boing', anim: 'hop', grow: 'plant' },
  { id: 'pilz', cat: 'garten', the: 'der Pilz', sound: 'boing', anim: 'hop', grow: 'plant' },
  { id: 'brunnen', cat: 'garten', the: 'der Brunnen', sound: 'splash', anim: 'wiggle', grow: 'build' },
  // Zum Verkleiden, für Fips, Tag und Nacht
  { id: 'umhang', cat: 'verkleiden', the: 'der rote Umhang', sound: 'flap', anim: 'flutter', grow: 'build' },
  { id: 'schild', cat: 'verkleiden', the: 'der Schild', sound: 'chime', anim: 'wiggle', grow: 'build' },
  { id: 'ball', cat: 'fips', the: 'der Ball für Fips', sound: 'boing', anim: 'hop', grow: 'build' },
  { id: 'kissen', cat: 'fips', the: 'das Kissen für Fips', sound: 'pop', anim: 'wiggle', grow: 'build' },
  { id: 'sterne', cat: 'himmel', the: 'der Sternenhimmel', sound: 'chime', anim: 'spin', night: true, grow: 'stars' },
  { id: 'laterne', cat: 'himmel', the: 'die Laterne', sound: 'sparkle', anim: 'swing', grow: 'build' },
  { id: 'schaukel', cat: 'garten', the: 'die Schaukel', sound: 'whoosh', anim: 'swing', grow: 'build', needs: 'apfelbaum' },
  // Erster Besuch eines Ortes
  { id: 'krone', cat: 'besonders', the: 'die goldene Krone', sound: 'sparkle', anim: 'spin', first: 'zahl' },
  { id: 'feder', cat: 'besonders', the: 'die Feder', sound: 'sparkle', anim: 'flutter', first: 'schreib' },
  { id: 'fee', cat: 'besonders', the: 'die kleine Fee', sound: 'sparkle', anim: 'hop', first: 'wald' },
  { id: 'harfe', cat: 'besonders', the: 'die goldene Harfe', sound: 'chime', anim: 'wiggle', first: 'musik' },
];

export const giftById = id => GIFTS.find(g => g.id === id);

/**
 * Wie ein Geschenk wächst – Stufe 1 (gerade aus der Truhe), 2, 3 (fertig). Pro geschaffter Runde eine Stufe.
 * Erst wenn es fertig ist, kommt wieder eine Truhe: so kommt etwa alle drei Runden ein neues Ding in die Burg.
 *   plant/bloom: Keimling → kleine Pflanze → groß (Blumen blühen)    animal: Tierkind → halb groß → groß
 *   hoist: Die Fahne geht am Mast hinauf    build: erst gezeichnet, dann halb angemalt, dann fertig    stars: Mond, dann immer mehr Sterne
 */
export const STAGES = 3;
export const isAnimal = id => (giftById(id) || {}).cat === 'tier';
/** Stufe eines Geschenks (3 = fertig). growing: { id, stage } aus dem Spielstand oder null. */
export const stageOf = (id, growing) => (growing && growing.id === id ? growing.stage : STAGES);

/**
 * Die Tiere: höchstens drei sind draußen, die anderen im Stall. herd: Reihenfolge der fertigen Tiere,
 * die ersten drei sind draußen. bringOut holt ein Tier heraus, dafür geht das, das am längsten draußen war, hinein.
 */
export const OUTSIDE = 3;
export function bringOut(herd, id) {
  const h = herd.filter(x => x !== id);
  const out = h.slice(0, OUTSIDE - 1), rest = h.slice(OUTSIDE - 1);
  return [id, ...out, ...rest.slice(1), ...rest.slice(0, 1)];
}
/** Die Herde passend zum Spielstand: fertige Tiere, die noch fehlen, kommen dazu (die neuesten zuerst nach draußen). */
export function herdOf(owned, growing, herd = []) {
  const done = Object.keys(owned).filter(id => isAnimal(id) && stageOf(id, growing) === STAGES);
  const h = herd.filter(id => done.includes(id));
  for (const id of done.slice().reverse()) if (!h.includes(id)) h.push(id);
  return h;
}
/** Wechseln: das Tier, das am längsten im Stall war, kommt heraus. */
export const rotateHerd = herd => (herd.length > OUTSIDE ? bringOut(herd, herd[OUTSIDE]) : herd);

/** Burgfeste: Wenn so viele Geschenke in der Burg sind, wird gefeiert. */
export const FEASTS = [8, 16, 24, 32];
/** Steht ein Burgfest an? (n-tes Fest noch nicht gefeiert und genug Geschenke da) */
export const feastDue = (ownedCount, feasts) => feasts < FEASTS.length && ownedCount >= FEASTS[feasts];
/** Bald ein Fest? (noch höchstens zwei Geschenke bis zum nächsten) */
export const feastSoon = (ownedCount, feasts) => feasts < FEASTS.length && FEASTS[feasts] - ownedCount <= 2 && FEASTS[feasts] > ownedCount;

/** Ersatz, wenn alles gesammelt ist: ein Edelstein für die Kiste vor der Burg. */
export const GEM = { id: 'edelstein', cat: 'edelstein', the: 'ein Edelstein' };

/**
 * Was in der Truhe liegt: bis zu count Geschenke, möglichst aus verschiedenen Kategorien,
 * die das Kind noch nicht hat. Ist alles gesammelt, liegt ein Edelstein darin.
 */
export function offerGifts(owned, count = 3) {
  const free = GIFTS.filter(g => !g.first && !owned[g.id] && (!g.needs || owned[g.needs]));
  if (!free.length) return [GEM];
  const byCat = {};
  for (const g of free) (byCat[g.cat] = byCat[g.cat] || []).push(g);
  const cats = Object.keys(byCat).sort(() => Math.random() - 0.5);
  const out = [];
  // Erst je Kategorie eins, dann auffüllen.
  for (let round = 0; out.length < count && round < 10; round++) {
    for (const c of cats) {
      const list = byCat[c].filter(g => !out.includes(g));
      if (list.length && out.length < count) out.push(list[Math.floor(Math.random() * list.length)]);
    }
    if (out.length === free.length) break;
  }
  return out;
}

/** Geschenk für den ersten Besuch eines Ortes (oder null). */
export const firstGift = (place, owned) => GIFTS.find(g => g.first === place && !owned[g.id]) || null;
