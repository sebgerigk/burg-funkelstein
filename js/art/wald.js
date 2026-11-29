// Bilder für den Zauberwald: Wappenschilde, Wimpel, Bildfolgen, Memory-Rückseite,
// und Bilder aus der Burg (Tiere, Pflanzen, Dinge) für Memory, Schatten und „Was passt nicht?".
import { INK } from '../engine/util.js';
import { giftArt } from './castle.js';
import { thingG } from './things.js';
import { PICS } from './pics.js';
import { fipsSvg } from './fips.js';

const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const box = (body, cls = '') => `<svg class="${cls}" viewBox="0 0 120 120" aria-hidden="true"><g ${S}>${body}</g></svg>`;

export const COLORS = {
  rot: '#e8504f', blau: '#4aa3ff', gelb: '#ffd23f', gruen: '#5cc96b', lila: '#b98cff',
  orange: '#ff9f43', rosa: '#ffa8d0', braun: '#a8683a', weiss: '#ffffff', schwarz: '#4a4458',
};

/* ---------- Bilder aus der Burg ---------- */

const THINGS = ['edelstein', 'hufeisen', 'apfel', 'krone'];
const SAME = { uhu: 'eule' };
/** Ein Bild (Tier, Pflanze, Ding). Den Ausschnitt setzt fitThumbs() aus screens/castle.js. */
export function picSvg(id) {
  id = SAME[id] || id;
  if (id === 'drache') return fipsSvg().replace('class="fips-svg"', 'class="gift-thumb pic"');
  if (THINGS.includes(id)) return `<svg class="gift-thumb pic" viewBox="0 0 100 100" aria-hidden="true">${thingG(id, 50, 50, 1, '#4aa3ff')}</svg>`;
  if (PICS[id]) return `<svg class="gift-thumb pic" viewBox="0 0 100 100" aria-hidden="true"><g ${S}>${PICS[id]()}</g></svg>`;
  return `<svg class="gift-thumb pic" viewBox="0 0 100 100" aria-hidden="true"><g ${S}>${giftArt(id)}</g></svg>`;
}

/* ---------- Edelsteine mit Zeichen (Farben sortieren) ---------- */
// Jede Farbe hat ihr eigenes Zeichen auf dem Stein – so geht es auch bei Farbschwäche.
export const COLOR_MARK = { rot: 'herz', blau: 'stern', gelb: 'kreis', gruen: 'blume', lila: 'mond' };
/** Edelstein (kantig) oder Perle (rund) in einer Farbe, mit Zeichen. */
export function gemSvg(color, { mark = true, round = false } = {}) {
  const c = COLORS[color];
  const body = round
    ? `<circle cx="50" cy="52" r="38" fill="${c}"/><path d="M30 36 Q36 26 46 24" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>`
    : `<path d="M30 18 H70 L90 42 L50 90 L10 42Z" fill="${c}"/><path d="M10 42 H90 M30 18 L40 42 L50 90 L60 42 L70 18" fill="none" stroke-width="3.5"/>`;
  const sym = mark && COLOR_MARK[color] ? EMBLEM[COLOR_MARK[color]]('#fff', 50, round ? 54 : 44, 12) : '';
  return `<svg class="thing" viewBox="0 0 100 100" aria-hidden="true"><g ${S}>${body}${sym}</g></svg>`;
}

/* ---------- Wappenschilde ---------- */

const EMBLEM = {
  stern: (c, x, y, r) => {
    let d = '';
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r;
      d += (k ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
    }
    return `<path d="${d}Z" fill="${c}" stroke-width="3.5"/>`;
  },
  herz: (c, x, y, r) => `<path d="M${x} ${y + r} C${x - r * 1.7} ${y - r * .1} ${x - r * .7} ${y - r * 1.5} ${x} ${y - r * .45} C${x + r * .7} ${y - r * 1.5} ${x + r * 1.7} ${y - r * .1} ${x} ${y + r}Z" fill="${c}" stroke-width="3.5"/>`,
  mond: (c, x, y, r) => `<path d="M${x + r * .3} ${y - r} A${r} ${r} 0 1 0 ${x + r * .3} ${y + r} A${r * .75} ${r * .75} 0 1 1 ${x + r * .3} ${y - r}Z" fill="${c}" stroke-width="3.5"/>`,
  blume: (c, x, y, r) => `${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r * .55).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r * .55).toFixed(1)}" r="${(r * .45).toFixed(1)}" fill="${c}" stroke-width="3"/>`).join('')}<circle cx="${x}" cy="${y}" r="${(r * .35).toFixed(1)}" fill="#ffd23f" stroke-width="3"/>`,
  kreis: (c, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * .8}" fill="${c}" stroke-width="3.5"/>`,
};
export const EMBLEMS = Object.keys(EMBLEM);

/** Ein Wappenschild: { color, emblem, ecolor, count (1–3), stripe } */
export function shieldSvg({ color, emblem, ecolor = '#fff', count = 1, stripe = false }) {
  const spots = { 1: [[60, 58, 20]], 2: [[44, 50, 14], [76, 50, 14]], 3: [[42, 44, 12], [78, 44, 12], [60, 76, 12]] }[count];
  return box(`<path d="M16 14 H104 V56 Q104 96 60 112 Q16 96 16 56Z" fill="${color}"/>
    ${stripe ? '<path d="M16 34 H104" stroke-width="10" stroke="#fff" opacity=".8"/><path d="M16 14 H104 V56 Q104 96 60 112 Q16 96 16 56Z" fill="none"/>' : ''}
    ${spots.map(([x, y, r]) => EMBLEM[emblem](ecolor, x, y, r)).join('')}`, 'shield');
}

/* ---------- Wimpel (Fahnen-Muster) ---------- */

// Jede Farbe hat zusätzlich ein eigenes Zeichen – so geht es auch bei Farbschwäche.
const PENNANT_MARK = { rot: 'herz', blau: 'stern', gelb: 'kreis', gruen: 'blume', lila: 'mond' };
export function pennantSvg(color) {
  return `<svg class="pennant" viewBox="0 0 80 110" aria-hidden="true"><g ${S}>
    <path d="M6 8 H74 L40 104Z" fill="${COLORS[color]}"/>${EMBLEM[PENNANT_MARK[color]]('#fff', 40, 36, 13)}</g></svg>`;
}

/* ---------- Memory ---------- */

export const cardBack = () => box(`<rect x="6" y="6" width="108" height="108" rx="16" fill="#9067e0"/>
  <rect x="18" y="18" width="84" height="84" rx="10" fill="none" stroke="#b98cff" stroke-width="5"/>
  ${EMBLEM.stern('#ffd23f', 60, 62, 24)}`, 'card-back');

/* ---------- Bildfolgen (Was kommt zuerst?) ---------- */
// Je drei Bilder. Nur Abläufe, die sich NICHT umkehren lassen – was geschlüpft, gewachsen, gegessen
// oder aufgerissen ist, wird nicht wieder wie vorher. (Eis mit zwei, dann einer Kugel ging auch
// rückwärts: an der Eisdiele kommen Kugeln dazu. Solche Folgen gibt es deshalb nicht.)

const ground = '<path d="M8 104 H112" stroke-width="5"/>';

const crumbs = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#f6d28b" stroke-width="1.5"/>`).join('');

// Apfel
const APPLE = 'M60 30 Q40 14 26 34 Q14 56 32 78 Q46 94 60 84 Q74 94 88 78 Q106 56 94 34 Q80 14 60 30Z';
const stem = '<path d="M60 30 Q60 18 66 8" fill="none"/><path d="M66 16 Q82 6 90 18 Q76 26 66 16Z" fill="#5cc96b" stroke-width="3.5"/>';
const BITE = 'M98 26 Q82 34 88 46 Q76 56 87 66 Q78 78 94 88';

// Malen mit einem gelben Wachsmalstift
const paper = '<rect x="12" y="12" width="96" height="96" rx="6" fill="#fff"/>';
const crayon = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="0" y="-6" width="32" height="12" rx="2" fill="#ffd23f"/><path d="M0 -6 L-10 0 L0 6Z" fill="#ffd23f"/><path d="M8 -6 V6" stroke-width="2.5"/></g>`;
const rays = (n, len = 9) => Array.from({ length: n }, (_, k) => {
  const a = (k * 45 - 90) * Math.PI / 180;
  return `<path d="M${(58 + Math.cos(a) * 28).toFixed(0)} ${(54 + Math.sin(a) * 28).toFixed(0)} L${(58 + Math.cos(a) * (28 + len)).toFixed(0)} ${(54 + Math.sin(a) * (28 + len)).toFixed(0)}" stroke="#f0b92a" stroke-width="6"/>`;
}).join('');

// Geschenk: Papier mit Punkten; was ausgepackt ist, ist ausgepackt
const dots = (x0, y0, w, h) => { let d = ''; for (let y = y0 + 8; y < y0 + h - 4; y += 14) for (let x = x0 + 8 + ((y - y0) % 28 ? 7 : 0); x < x0 + w - 4; x += 14) d += `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff" stroke="none"/>`; return d; };
const bow = (x, y) => `<path d="M${x} ${y} Q${x - 20} ${y - 18} ${x - 16} ${y - 4} Q${x - 12} ${y + 4} ${x} ${y} Q${x + 12} ${y + 4} ${x + 16} ${y - 4} Q${x + 20} ${y - 18} ${x} ${y}Z" fill="#ffd23f"/>`;
const teddy = `<circle cx="60" cy="48" r="17" fill="#a8683a"/><circle cx="46" cy="34" r="7" fill="#a8683a"/><circle cx="74" cy="34" r="7" fill="#a8683a"/>
  <circle cx="54" cy="45" r="2.5" fill="${INK}" stroke="none"/><circle cx="66" cy="45" r="2.5" fill="${INK}" stroke="none"/><ellipse cx="60" cy="53" rx="5" ry="4" fill="#e8c493" stroke-width="2.5"/>`;

// Schneeflocken, Flamme, Kuchen von der Seite
const flakes = [[18, 20], [40, 12], [86, 30], [104, 14], [14, 52], [100, 56]].map(([x, y]) => `<path d="M${x - 5} ${y} H${x + 5} M${x} ${y - 5} V${y + 5}" stroke="#9ad3f5" stroke-width="3"/>`).join('');
const flame = (x, y) => `<path d="M${x} ${y} Q${x + 9} ${y + 10} ${x} ${y + 16} Q${x - 9} ${y + 10} ${x} ${y}Z" fill="#ffb02e" stroke-width="3"/>`;
const cakePlate = '<ellipse cx="60" cy="102" rx="54" ry="8" fill="#eef2f6"/>';
const cakeTop = (x0, x1) => `<path d="M${x0 - 2} 60 Q${x0 + 8} 50 ${x0 + 16} 60 Q${x0 + 24} 50 ${(x0 + x1) / 2} 60 Q${x1 - 24} 50 ${x1 - 16} 60 Q${x1 - 8} 50 ${x1 + 2} 60 V56 Q${x1} 48 ${(x0 + x1) / 2} 48 Q${x0} 48 ${x0 - 2} 56Z" fill="#fff"/>`;

// Banane: geschält bleibt geschält
const pond = '<ellipse cx="60" cy="70" rx="54" ry="40" fill="#bfe8ff" stroke="#7cc3e8"/>';
const peelFlaps = '<path d="M50 62 Q34 64 28 88 Q40 82 54 66Z" fill="#ffd23f"/><path d="M70 62 Q86 64 92 88 Q80 82 66 66Z" fill="#ffd23f"/>';

const SEQ_ART = {
  ei: [
    `<ellipse cx="60" cy="66" rx="30" ry="38" fill="#fff4dc"/>${ground}`,
    `<path d="M30 70 Q30 30 60 28 Q90 30 90 70 L80 60 L70 72 L60 58 L50 72 L40 60Z" fill="#fff4dc"/><circle cx="60" cy="58" r="14" fill="#ffd23f"/><circle cx="56" cy="55" r="2.5" fill="${INK}" stroke="none"/><path d="M62 60 L70 62 L62 64Z" fill="#ff9f43" stroke-width="2.5"/>
     <path d="M30 70 Q30 104 60 104 Q90 104 90 70 L80 80 L70 68 L60 82 L50 68 L40 80Z" fill="#fff4dc"/>${ground}`,
    `<ellipse cx="60" cy="78" rx="26" ry="22" fill="#ffd23f"/><circle cx="66" cy="46" r="18" fill="#ffd23f"/><circle cx="71" cy="42" r="3" fill="${INK}" stroke="none"/><path d="M82 46 L94 49 L82 53Z" fill="#ff9f43" stroke-width="3"/>
     <path d="M48 98 V104 M66 98 V104" stroke="#ff9f43" stroke-width="5"/>
     <path d="M14 104 L22 92 L30 104Z M92 104 L100 94 L108 104Z" fill="#fff4dc" stroke-width="3.5"/>${ground}`,
  ],
  blume: [
    // Eine Hand steckt ein Samenkorn in die Erde
    `<path d="M8 86 H112 V112 H8Z" fill="#a8683a"/><ellipse cx="60" cy="88" rx="14" ry="5" fill="#6b4630"/>
     <ellipse cx="60" cy="78" rx="6" ry="9" fill="#f2d49b"/>
     <path d="M72 30 Q86 26 92 40 L96 64 Q96 74 86 74 L70 74 Q62 72 64 64 L66 58 Q58 58 58 50 Q58 42 68 42Z" fill="${'#ffd3a8'}"/>
     <path d="M66 58 Q64 66 60 70" fill="none" stroke-width="4"/>`,
    `<path d="M8 86 H112 V112 H8Z" fill="#a8683a"/><path d="M60 86 V60" stroke="#49a845" stroke-width="6"/><path d="M60 66 Q44 52 36 62 Q46 74 60 68Z M60 62 Q76 48 84 58 Q74 70 60 64Z" fill="#5cc96b" stroke-width="3.5"/>`,
    `<path d="M8 86 H112 V112 H8Z" fill="#a8683a"/><path d="M60 86 V40" stroke="#49a845" stroke-width="6"/><path d="M60 70 Q44 58 38 66 Q48 78 60 74Z" fill="#5cc96b" stroke-width="3.5"/>
     ${EMBLEM.blume('#ff6b8b', 60, 32, 26)}`,
  ],
  apfel: [
    `<path d="${APPLE}" fill="#ff5a5a"/><path d="M34 44 Q30 54 34 64" stroke="#fff" stroke-width="5" opacity=".7" fill="none"/>${stem}`,
    // Ein großer Bissen fehlt: rechts eine Bisskante mit hellem Fruchtfleisch
    `<path d="${APPLE}" fill="#ff5a5a"/><path d="${BITE} L118 88 L118 26Z" fill="#fff" stroke="none"/>
     <path d="${BITE}" fill="none" stroke="#fff4dc" stroke-width="11"/><path d="${BITE}" fill="none" stroke-width="4"/>${stem}`,
    // Nur noch das Kerngehäuse: oben und unten ein Rest Schale, in der Mitte Kerne
    `<path d="M47 38 Q57 60 47 84 H73 Q63 60 73 38Z" fill="#fff4dc"/>
     <path d="M36 30 Q60 18 84 30 Q76 42 60 42 Q44 42 36 30Z" fill="#ff5a5a"/>
     <path d="M40 92 Q60 106 80 92 Q72 82 60 82 Q48 82 40 92Z" fill="#ff5a5a"/>
     <ellipse cx="56" cy="58" rx="3" ry="5" fill="#6b4630" stroke="none"/><ellipse cx="64" cy="64" rx="3" ry="5" fill="#6b4630" stroke="none"/>
     <path d="M60 26 Q60 16 66 8" fill="none"/>`,
  ],
  // Schneemann: steht im Schnee -> schmilzt in der Sonne -> nur noch Hut, Möhre und eine Pfütze
  schneemann: [
    `${flakes}<path d="M6 104 Q60 92 114 104 V112 H6Z" fill="#fff"/><circle cx="60" cy="80" r="22" fill="#fff"/><circle cx="60" cy="48" r="16" fill="#fff"/>
     <rect x="50" y="22" width="20" height="12" fill="${INK}"/><path d="M44 34 H76" stroke-width="5"/><path d="M60 48 L74 50 L60 53Z" fill="#ff9f43" stroke-width="2.5"/>
     <circle cx="55" cy="44" r="2" fill="${INK}" stroke="none"/><circle cx="65" cy="44" r="2" fill="${INK}" stroke="none"/><circle cx="60" cy="74" r="2.4" fill="${INK}" stroke="none"/><circle cx="60" cy="84" r="2.4" fill="${INK}" stroke="none"/>`,
    `<circle cx="100" cy="18" r="12" fill="#ffd23f"/><path d="M14 104 Q60 96 106 104 V112 H14Z" fill="#bfe8ff"/>
     <path d="M36 104 Q34 80 46 74 Q40 62 52 56 Q60 50 68 56 Q80 62 74 74 Q86 80 84 104Z" fill="#fff"/>
     <rect x="50" y="40" width="20" height="10" fill="${INK}" transform="rotate(-12 60 45)"/><path d="M60 64 L72 68 L60 70Z" fill="#ff9f43" stroke-width="2.5"/>`,
    `<circle cx="100" cy="18" r="12" fill="#ffd23f"/><ellipse cx="60" cy="100" rx="44" ry="10" fill="#bfe8ff"/>
     <rect x="38" y="84" width="22" height="10" fill="${INK}" transform="rotate(-20 49 89)"/><path d="M66 94 L82 92 L68 99Z" fill="#ff9f43" stroke-width="2.5"/>`,
  ],
  // Kerze: lang mit Flamme -> halb abgebrannt -> nur noch ein Stummel, die Flamme ist aus
  kerze: [
    `<rect x="48" y="30" width="24" height="70" rx="3" fill="#ff9db0"/><path d="M60 30 V22" stroke-width="3"/>${flame(60, 6)}<ellipse cx="60" cy="104" rx="30" ry="7" fill="#ffd23f"/>`,
    `<rect x="48" y="62" width="24" height="38" rx="3" fill="#ff9db0"/><path d="M50 62 Q52 72 50 78" fill="none" stroke="#ffc2d4" stroke-width="5"/><path d="M60 62 V54" stroke-width="3"/>${flame(60, 38)}<ellipse cx="60" cy="104" rx="30" ry="7" fill="#ffd23f"/>`,
    `<path d="M44 100 Q44 88 52 86 H68 Q76 88 76 100Z" fill="#ff9db0"/><path d="M60 86 V80" stroke-width="3"/><path d="M60 76 Q54 64 62 56 Q70 48 64 38" fill="none" stroke="#c8d2de" stroke-width="4"/><ellipse cx="60" cy="104" rx="30" ry="7" fill="#ffd23f"/>`,
  ],
  // Froschlaich -> Kaulquappe -> Frosch (Turm aus Klötzen gestrichen: Abbauen geht genauso)
  frosch: [
    `${pond}${[[44, 56], [56, 52], [68, 56], [50, 66], [62, 64], [74, 66], [44, 76], [56, 76], [68, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#eaf7ff" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2.6" fill="${INK}" stroke="none"/>`).join('')}`,
    `${pond}<path d="M62 64 Q76 56 86 66 Q94 74 104 64" fill="none" stroke-width="5"/><ellipse cx="54" cy="64" rx="16" ry="12" fill="#5a4a3a"/><circle cx="48" cy="60" r="3" fill="#fff" stroke="none"/>`,
    `${pond}<ellipse cx="60" cy="88" rx="38" ry="10" fill="#5cc96b"/>
     <path d="M36 84 Q30 60 60 56 Q90 60 84 84Z" fill="#7fd36b"/><circle cx="46" cy="52" r="9" fill="#7fd36b"/><circle cx="74" cy="52" r="9" fill="#7fd36b"/>
     <circle cx="46" cy="52" r="3.5" fill="${INK}" stroke="none"/><circle cx="74" cy="52" r="3.5" fill="${INK}" stroke="none"/><path d="M48 70 Q60 78 72 70" fill="none" stroke-width="3.5"/>`,
  ],
  // Raupe -> Puppe -> Schmetterling
  raupe: [
    `<path d="M10 100 Q60 70 112 96 Q60 116 10 100Z" fill="#5cc96b"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${30 + k * 14}" cy="${84 - (k % 2) * 4}" r="9" fill="#9ad985"/>`).join('')}<circle cx="96" cy="78" r="10" fill="#9ad985"/><circle cx="99" cy="75" r="2.4" fill="${INK}" stroke="none"/>`,
    `<path d="M20 10 H100" stroke="#8a5530" stroke-width="7"/><path d="M60 10 V24" stroke-width="4"/><path d="M60 24 Q78 40 72 74 Q66 100 60 104 Q54 100 48 74 Q42 40 60 24Z" fill="#c9915a"/><path d="M50 50 Q60 56 70 50 M49 70 Q60 76 71 70" fill="none" stroke-width="3"/>`,
    `<path d="M60 40 Q20 10 14 46 Q12 72 58 62Z" fill="#ff9f43"/><path d="M60 40 Q100 10 106 46 Q108 72 62 62Z" fill="#ff9f43"/>
     <path d="M58 64 Q24 74 30 98 Q46 104 58 72Z" fill="#ffd23f"/><path d="M62 64 Q96 74 90 98 Q74 104 62 72Z" fill="#ffd23f"/>
     <ellipse cx="60" cy="64" rx="6" ry="24" fill="#6b4630"/><path d="M58 42 Q52 26 46 22 M62 42 Q68 26 74 22" fill="none" stroke-width="3"/>`,
  ],
  // Malen: leeres Blatt -> Sonne halb gemalt (Stift noch dran) -> fertiges Bild
  malen: [
    `${paper}${crayon(70, 92, -30)}`,
    `${paper}<path d="M58 30 A24 24 0 1 0 82 54" fill="none" stroke="#f0b92a" stroke-width="7"/>${rays(3)}${crayon(88, 58, -40)}`,
    `${paper}<circle cx="58" cy="54" r="24" fill="#ffd23f" stroke="#f0b92a" stroke-width="6"/>${rays(8)}
     <path d="M16 100 Q60 88 104 100" stroke="#5cc96b" stroke-width="7" fill="none"/>`,
  ],
  // Geschenk: eingepackt -> Schleife ab, Deckel offen -> Teddy schaut heraus (immer dieselbe blaue Schachtel)
  geschenk: [
    `<rect x="22" y="50" width="76" height="56" rx="3" fill="#4aa3ff"/>${dots(22, 50, 76, 56)}<rect x="18" y="38" width="84" height="16" rx="3" fill="#6bb6ff"/>
     <path d="M60 38 V106" stroke="#ffd23f" stroke-width="8"/><rect x="22" y="50" width="76" height="56" rx="3" fill="none"/>${bow(60, 38)}`,
    `<rect x="22" y="50" width="76" height="56" rx="3" fill="#4aa3ff"/>${dots(22, 50, 76, 56)}<rect x="22" y="50" width="76" height="56" rx="3" fill="none"/>
     <g transform="rotate(-24 30 40)"><rect x="18" y="30" width="84" height="16" rx="3" fill="#6bb6ff"/></g>
     <path d="M94 108 Q104 96 98 86 Q110 80 106 70" fill="none" stroke="#ffd23f" stroke-width="6"/>`,
    // Der Deckel liegt neben der Schachtel, der Teddy schaut heraus
    `<g transform="translate(10 0)"><g transform="translate(0 -16)">${teddy}<path d="M44 62 Q60 74 76 62 V70 H44Z" fill="#a8683a"/></g><rect x="22" y="50" width="76" height="56" rx="3" fill="#4aa3ff"/>${dots(22, 50, 76, 56)}<rect x="22" y="50" width="76" height="56" rx="3" fill="none"/></g>
     <g transform="rotate(-8 18 100)"><rect x="-2" y="94" width="34" height="12" rx="3" fill="#6bb6ff"/></g>
     <path d="M2 112 Q10 104 18 110" fill="none" stroke="#ffd23f" stroke-width="5"/>`,
  ],
  // Kuchen von der Seite: ganz mit Kerze -> ein Stück fehlt -> nur noch Krümel auf dem Teller
  kuchen: [
    `${cakePlate}<rect x="22" y="58" width="76" height="40" rx="4" fill="#f6d28b"/><path d="M22 76 H98" stroke="#ff9db0" stroke-width="6"/>${cakeTop(22, 98)}
     <rect x="56" y="28" width="8" height="22" fill="#9ad3f5"/>${flame(60, 12)}`,
    `${cakePlate}<path d="M22 58 H62 V98 H26 Q22 98 22 94Z" fill="#f6d28b"/><path d="M62 58 L82 66 V98 H62Z" fill="#f2c27a"/><path d="M22 76 H62 M62 76 L82 82" stroke="#ff9db0" stroke-width="6"/>${cakeTop(22, 62)}
     ${crumbs([[86, 100], [92, 98], [78, 101]])}`,
    `${cakePlate}${crumbs([[40, 99], [52, 97], [64, 100], [76, 98], [58, 94], [46, 95], [70, 95]])}<path d="M30 100 Q60 92 90 100" fill="none" stroke="#f6d28b" stroke-width="4"/>`,
  ],
  // Banane: ganz -> halb geschält -> nur noch die Schale
  banane: [
    `<path d="M50 102 Q42 62 52 24 Q60 14 68 24 Q78 62 70 102Z" fill="#ffd23f"/><path d="M56 24 L57 12 H63 L64 24" fill="#8a5530"/><path d="M58 102 Q60 108 62 102" fill="#6b4630"/>
     <path d="M58 30 Q54 64 58 96" fill="none" stroke="#e9b21f" stroke-width="3"/>`,
    `<path d="M53 64 Q50 36 60 20 Q70 36 67 64Z" fill="#fff4dc"/>
     <path d="M50 104 Q46 82 50 62 H70 Q74 82 70 104Z" fill="#ffd23f"/>${peelFlaps}<path d="M57 64 Q60 82 58 92 Q64 80 63 64Z" fill="#f2c13d"/>`,
    `<path d="M60 96 Q40 92 16 100 Q38 108 60 102Z" fill="#ffd23f"/><path d="M60 96 Q80 92 104 100 Q82 108 60 102Z" fill="#ffd23f"/>
     <path d="M58 98 Q56 76 64 62 Q66 80 64 98Z" fill="#ffd23f"/><path d="M56 104 Q60 110 64 104" fill="#6b4630"/>${ground}`,
  ],
};

export const SEQUENCES = Object.keys(SEQ_ART);
export const seqSvg = (id, k) => box(SEQ_ART[id][k], 'seq-pic');
