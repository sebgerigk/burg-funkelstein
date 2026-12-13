// Dinge: zum Zählen (Edelstein, Apfel, Hufeisen, Krone), Würfel, Truhe, Korb, Pony,
// und die Bilder der Stationen.
import { INK } from '../engine/util.js';
import { gardenG } from './garden.js';

export const GEM_COLORS = ['#ff6b8b', '#4aa3ff', '#5cc96b', '#ffd23f', '#b98cff'];

const wrap = (body, vb = '0 0 100 100', cls = '') => `<svg class="thing ${cls}" viewBox="${vb}" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

const gemBody = (c = '#ff6b8b') => `<path d="M30 18 H70 L90 42 L50 90 L10 42Z" fill="${c}"/>
  <path d="M10 42 H90 M30 18 L40 42 L50 90 L60 42 L70 18" fill="none" stroke-width="3.5"/>
  <path d="M33 28 L28 38" stroke="#fff" stroke-width="5" opacity=".75"/>`;
const appleBody = () => `<path d="M50 30 Q30 14 16 34 Q4 56 22 78 Q36 94 50 84 Q64 94 78 78 Q96 56 84 34 Q70 14 50 30Z" fill="#ff5a5a"/>
  <path d="M50 30 Q50 18 56 8" fill="none" stroke-width="5"/><path d="M56 16 Q72 6 80 18 Q66 26 56 16Z" fill="#5cc96b" stroke-width="3.5"/>
  <path d="M28 44 Q26 54 30 62" stroke="#fff" stroke-width="5" opacity=".7" fill="none"/>`;
const shoeBody = () => `<path d="M24 86 L18 50 Q16 14 50 14 Q84 14 82 50 L76 86 H60 L64 52 Q66 32 50 32 Q34 32 36 52 L40 86Z" fill="#c98a4b" stroke-width="6"/>
  <path d="M26 46 Q26 24 46 21" fill="none" stroke="#e8b47a" stroke-width="4"/>
  <circle cx="26" cy="64" r="3" fill="${INK}" stroke="none"/><circle cx="74" cy="64" r="3" fill="${INK}" stroke="none"/>
  <circle cx="30" cy="38" r="3" fill="${INK}" stroke="none"/><circle cx="70" cy="38" r="3" fill="${INK}" stroke="none"/>`;
const crownBody = () => `<path d="M14 78 L10 28 L32 50 L50 18 L68 50 L90 28 L86 78Z" fill="#ffd23f"/>
  <path d="M14 66 H86" stroke-width="4"/><circle cx="50" cy="56" r="6" fill="#ff6b8b" stroke-width="3"/>
  <circle cx="10" cy="26" r="5" fill="#fff"/><circle cx="50" cy="16" r="5" fill="#fff"/><circle cx="90" cy="26" r="5" fill="#fff"/>`;

const BODIES = { edelstein: gemBody, apfel: appleBody, hufeisen: shoeBody, krone: crownBody };

/** Ein Ding zum Zählen als SVG. color nur für Edelsteine. */
export const thingSvg = (kind, color) => wrap(BODIES[kind](color), '0 0 100 100', 'thing-' + kind);
/** Dasselbe als <g> zum Einbetten (Zeichenfläche 100 × 100, Mitte bei 50/50). */
export const thingG = (kind, x, y, s = 1, color) => `<g transform="translate(${x - 50 * s} ${y - 50 * s}) scale(${s})" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${BODIES[kind](color)}</g>`;

/** Würfelaugen für 1–6 (Positionen auf einer Fläche 100 × 100). */
export const PIPS = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

export const dieSvg = n => wrap(`<rect x="6" y="6" width="88" height="88" rx="18" fill="#fff"/>
  ${PIPS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${INK}" stroke="none"/>`).join('')}`, '0 0 100 100', 'die');

/** Schatztruhe, offen oder zu. Zeichenfläche 200 × 160. */
export function chestSvg(open = false) {
  return `<svg class="chest-svg ${open ? 'open' : ''}" viewBox="0 0 200 170" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
    <g class="chest-glow" opacity="0"><circle cx="100" cy="70" r="60" fill="#fff6a8" stroke="none"/></g>
    <rect x="20" y="70" width="160" height="90" rx="10" fill="#c27a3e"/>
    <path d="M20 100 H180" stroke-width="4"/>
    <rect x="40" y="70" width="18" height="90" fill="#ffd23f"/><rect x="142" y="70" width="18" height="90" fill="#ffd23f"/>
    <rect x="88" y="88" width="24" height="28" rx="5" fill="#ffd23f"/><circle cx="100" cy="100" r="4" fill="${INK}" stroke="none"/>
    <g class="chest-lid"><path d="M20 72 V50 Q20 14 100 14 Q180 14 180 50 V72Z" fill="#d88a49"/>
      <path d="M40 72 V24 M58 72 V20 M142 72 V20 M160 72 V24" stroke="none"/>
      <path d="M40 72 V22 Q49 18 58 18 V72Z M142 72 V18 Q151 18 160 22 V72Z" fill="#ffd23f"/></g>
  </g></svg>`;
}

/** Ein Korb (für „Wo sind mehr?"): hinten das Innere, vorn der geflochtene Korb – die Dinge liegen dazwischen. */
export const basketSvg = () => `<svg class="basket-svg" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
  <ellipse cx="150" cy="40" rx="140" ry="18" fill="#7a4a28"/></g></svg>`;
export const basketFrontSvg = () => `<svg class="basket-front" viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
  <path d="M10 22 Q150 52 290 22 L262 132 H38Z" fill="#d9a35f"/>
  <path d="M22 64 Q150 90 278 64 M32 100 Q150 122 268 100 M86 38 L94 132 M150 44 V132 M214 38 L206 132" fill="none" stroke="#b07a3a" stroke-width="4"/>
  <path d="M6 20 Q150 54 294 20" fill="none" stroke="${INK}" stroke-width="16"/><path d="M6 20 Q150 54 294 20" fill="none" stroke="#c98b4f" stroke-width="8"/></g></svg>`;

/** „Gleich viele" als Bild: eine Wippe, die gerade steht, mit je einem Ding auf jeder Seite. */
export const seesawSvg = (kind = 'apfel') => `<svg class="seesaw" viewBox="0 0 120 100" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M60 58 L42 92 H78Z" fill="#9067e0"/><rect x="6" y="50" width="108" height="10" rx="5" fill="#c27a3e"/>
  ${thingG(kind, 26, 32, .34, '#ff6b8b')}${thingG(kind, 94, 32, .34, '#ff6b8b')}</g></svg>`;

/** Ein Tuch, das sich über etwas legt (Einer kommt dazu, Auf einen Blick auf Stufe 4). */
export const clothSvg = () => `<svg viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
  <path d="M8 10 Q100 0 192 10 L196 120 Q180 134 160 122 Q140 136 120 122 Q100 136 80 122 Q60 136 40 122 Q20 134 4 120Z" fill="#9067e0"/>
  <path d="M40 30 L44 40 L54 42 L46 48 L48 58 L40 52 L32 58 L34 48 L26 42 L36 40Z M150 64 L153 72 L161 73 L155 78 L157 86 L150 82 L143 86 L145 78 L139 73 L147 72Z" fill="#ffd23f" stroke-width="3"/>
  <circle cx="100" cy="46" r="6" fill="#ffd23f" stroke-width="3"/><circle cx="76" cy="86" r="5" fill="#ffd23f" stroke-width="3"/><circle cx="128" cy="30" r="4" fill="#ffd23f" stroke-width="3"/></g></svg>`;

/** Finger zeigen eine Menge (1–6): eine Hand, bei sechs zwei Hände. */
export function fingersSvg(n) {
  const SKIN = '#ffd3a8';
  const hand = (k, dx = 0) => {
    // Daumen zählt erst bei fünf; sonst Zeige-, Mittel-, Ring-, kleiner Finger.
    const fingers = [[34, 22], [46, 14], [58, 18], [70, 28]];
    const up = Math.min(4, k);
    let f = '';
    fingers.forEach(([x, top], i) => {
      const y = i < up ? top : 46;
      f += `<rect x="${x + dx - 5.5}" y="${y}" width="11" height="${62 - y}" rx="5.5" fill="${SKIN}"/>`;
    });
    const thumb = k >= 5 ? `<path d="M${30 + dx} 72 Q${16 + dx} 62 ${12 + dx} 46" fill="none" stroke="${INK}" stroke-width="15"/><path d="M${30 + dx} 72 Q${16 + dx} 62 ${12 + dx} 46" fill="none" stroke="${SKIN}" stroke-width="6"/>`
      : `<path d="M${30 + dx} 74 Q${42 + dx} 66 ${52 + dx} 66" fill="none" stroke="${INK}" stroke-width="15"/><path d="M${30 + dx} 74 Q${42 + dx} 66 ${52 + dx} 66" fill="none" stroke="${SKIN}" stroke-width="6"/>`;
    return `${f}<path d="M${26 + dx} 56 H${78 + dx} V82 Q${78 + dx} 96 ${62 + dx} 96 H${42 + dx} Q${26 + dx} 96 ${26 + dx} 82Z" fill="${SKIN}"/>${thumb}`;
  };
  const body = n <= 5 ? hand(n, 0) : hand(5, -6) + hand(n - 5, 94);
  return `<svg class="fingers-svg" viewBox="0 0 ${n <= 5 ? 100 : 200} 100" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
}

/** Eine Form zum Erkennen (Kreis, Dreieck, Quadrat, Rechteck, Herz, Stern), gedreht und skaliert. */
export function shapeSvg(s, color, rot = 0, size = 1) {
  const r = 38 * size;
  const star = () => {
    let d = '';
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r;
      d += (k ? 'L' : 'M') + (50 + Math.cos(a) * rr).toFixed(1) + ' ' + (52 + Math.sin(a) * rr).toFixed(1);
    }
    return `<path d="${d}Z" fill="${color}"/>`;
  };
  const SH = {
    kreis: () => `<circle cx="50" cy="50" r="${r * .92}" fill="${color}"/>`,
    dreieck: () => `<path d="M50 ${50 - r} L${50 + r * .95} ${50 + r * .7} L${50 - r * .95} ${50 + r * .7}Z" fill="${color}"/>`,
    quadrat: () => `<rect x="${50 - r * .8}" y="${50 - r * .8}" width="${r * 1.6}" height="${r * 1.6}" fill="${color}"/>`,
    rechteck: () => `<rect x="${50 - r * 1.05}" y="${50 - r * .55}" width="${r * 2.1}" height="${r * 1.1}" fill="${color}"/>`,
    herz: () => `<path d="M50 ${50 + r * .9} C${50 - r * 1.6} ${50 - r * .1} ${50 - r * .7} ${50 - r * 1.3} 50 ${50 - r * .4} C${50 + r * .7} ${50 - r * 1.3} ${50 + r * 1.6} ${50 - r * .1} 50 ${50 + r * .9}Z" fill="${color}"/>`,
    stern: star,
  };
  return `<svg class="shape-svg" viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" transform="rotate(${rot} 50 50)">${SH[s]()}</g></svg>`;
}

/** Die Turmtreppe: fünf Stufen von links unten nach rechts oben, jede mit einer Zahl; eine ist leer. */
export function stairsSvg(nums, missing) {
  const W = 96, H = 46;
  const steps = nums.map((n, k) => {
    const x = 14 + k * W, top = 290 - (k + 1) * H;
    const gap = k === missing;
    return `<g class="stair ${gap ? 'gap' : ''}" style="--k:${k}">
      <rect x="${x}" y="${top}" width="${W}" height="${290 - top}" fill="#c8d2de"/>
      <path d="M${x} ${top + 22} H${x + W}" stroke="#9aa7b8" stroke-width="3"/>
      <rect class="num-card" x="${x + 18}" y="${top - 52}" width="60" height="50" rx="10" fill="${gap ? '#fffaf0' : '#fff'}" ${gap ? 'stroke-dasharray="8 8"' : ''}/>
      <text x="${x + 48}" y="${top - 14}" text-anchor="middle" font-size="38" font-weight="900" fill="#2f7fd6" stroke="none">${gap ? '' : n}</text>
    </g>`;
  }).join('');
  return `<svg class="stairs-svg" viewBox="0 0 520 300" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
    <path d="M6 292 H514" stroke-width="6"/>${steps}</g></svg>`;
}

/** Kleines Pony von der Seite (Fortschritt in der Runde). Zeichenfläche 120 × 100. Runde Ohren, Mähne. */
export const ponySvg = (c = '#fff4dc', mane = '#b98cff') => `<svg class="pony-svg" viewBox="0 0 124 100" aria-hidden="true"><g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M24 92 V64 M40 92 V66 M76 92 V66 M92 92 V64" stroke-width="9"/>
  <path d="M24 92 V64 M40 92 V66 M76 92 V66 M92 92 V64" stroke="${c}" stroke-width="4"/>
  <path d="M18 50 Q6 60 10 80" fill="none" stroke="${mane}" stroke-width="9"/>
  <ellipse cx="58" cy="58" rx="42" ry="20" fill="${c}"/>
  <path d="M84 52 Q86 26 98 18 Q110 14 116 28 Q120 38 110 44 Q100 46 98 58Z" fill="${c}"/>
  <ellipse cx="95" cy="14" rx="5" ry="8" fill="${c}" transform="rotate(-12 95 14)"/><ellipse cx="104" cy="12" rx="5" ry="8" fill="${c}" transform="rotate(14 104 12)"/>
  <path d="M92 18 Q76 26 78 54 Q84 40 88 34 Q86 46 90 52 Q92 36 98 24Z" fill="${mane}"/>
  <circle cx="106" cy="27" r="2.6" fill="${INK}" stroke="none"/>
</g></svg>`;

/** Kleine Fahne auf dem Fortschrittsweg. */
export const flagSvg = (c = '#ff6b8b') => `<svg class="flag-svg" viewBox="0 0 40 60" aria-hidden="true"><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M8 58 V4" /><path d="M8 6 Q22 0 36 8 Q22 14 8 22Z" fill="${c}"/></g></svg>`;

/** Bilder für die Stationen (Zeichenfläche 120 × 120). */
export function stationIcon(id) {
  const box = body => `<svg class="st-icon" viewBox="0 0 120 120" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const path = (d, c = '#9067e0') => `<path d="${d}" fill="none" stroke="#e9dcf7" stroke-width="22"/><path d="${d}" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="2 12"/>`;
  switch (id) {
    case 'schreib-wege': return box(`${path('M18 60 H102')}${thingG('apfel', 100, 60, .32)}<circle cx="20" cy="60" r="12" fill="#5cc96b"/>`);
    case 'schreib-wellen': return box(path('M12 70 Q36 30 60 70 T108 70'));
    case 'schreib-formen': return box(`${path('M60 22 A34 34 0 1 1 59.9 22', '#ff6b8b')}<g transform="rotate(35 84 40)"><rect x="76" y="6" width="16" height="56" rx="3" fill="#ffd23f"/><path d="M76 62 L84 80 L92 62Z" fill="#fff4dc"/><path d="M81 73 L84 80 L87 73Z" fill="${INK}"/></g>`);
    case 'zahl-zaehlen': return box(`${thingG('edelstein', 30, 34, .36, '#ff6b8b')}${thingG('edelstein', 76, 30, .36, '#4aa3ff')}${thingG('edelstein', 50, 74, .36, '#5cc96b')}
      <g transform="translate(78 64) rotate(-20) scale(.42)"><path d="M22 62 V14 Q22 4 31 4 Q40 4 40 14 V50 Q42 42 51 43 Q60 44 60 54 Q63 47 71 49 Q79 51 79 60 V88 Q79 112 55 114 H45 Q27 114 22 100 L8 80 Q3 72 9 67 Q16 62 22 70Z" fill="#fff" stroke-width="10"/></g>`);
    case 'zahl-einpacken': return box(`<rect x="10" y="40" width="100" height="56" rx="10" fill="#c27a3e"/>
      ${[0, 1, 2].map(k => `<circle cx="${30 + k * 30}" cy="68" r="11" fill="#7a4a28"/>`).join('')}${thingG('apfel', 30, 66, .26)}${thingG('apfel', 60, 66, .26)}
      <path d="M86 16 Q96 30 90 44" fill="none" stroke-dasharray="4 8"/>`);
    case 'zahl-blick': return box(`<rect x="14" y="14" width="56" height="56" rx="12" fill="#fff"/><circle cx="30" cy="30" r="6" fill="${INK}" stroke="none"/><circle cx="42" cy="42" r="6" fill="${INK}" stroke="none"/><circle cx="54" cy="54" r="6" fill="${INK}" stroke="none"/>
      ${thingG('edelstein', 76, 74, .22, '#ff6b8b')}${thingG('edelstein', 90, 90, .22, '#ff6b8b')}${thingG('edelstein', 104, 106, .22, '#ff6b8b')}`);
    case 'schreib-buchstaben': return box(`<path d="M30 100 L52 22 L74 100 M38 74 H66" fill="none" stroke="#4aa3ff" stroke-width="9"/>${thingG('apfel', 92, 82, .3)}`);
    case 'schreib-name': return box(`<rect x="10" y="34" width="100" height="52" rx="10" fill="#fff4dc"/><path d="M24 48 V72 H38 M48 48 V72 M48 48 H60 M48 60 H58 M48 72 H60 M70 72 V48 L84 72 V48 M92 72 L100 48 L108 72 M95 64 H105" fill="none" stroke="#9067e0" stroke-width="5"/>`);
    case 'zahl-ziffer': return box(`<rect x="12" y="20" width="44" height="64" rx="8" fill="#fff"/><text x="34" y="70" text-anchor="middle" font-size="46" font-weight="900" fill="#4aa3ff" stroke="none">3</text>
      ${thingG('edelstein', 80, 34, .22, '#ff6b8b')}${thingG('edelstein', 98, 56, .22, '#ff6b8b')}${thingG('edelstein', 80, 78, .22, '#ff6b8b')}`);
    case 'zahl-dazu': return box(`<path d="M10 70 H110 L102 106 H18Z" fill="#c27a3e"/><path d="M14 84 H106" stroke="#8a5428" stroke-width="4"/>
      ${thingG('apfel', 36, 64, .3)}${thingG('apfel', 64, 64, .3)}${thingG('apfel', 92, 22, .3)}<path d="M70 18 Q58 22 54 30 M74 30 Q66 36 66 44" fill="none" stroke="#9067e0" stroke-width="4" stroke-dasharray="3 7"/>`);
    case 'zahl-mehr': return box(`<path d="M6 70 H54 L48 104 H12Z" fill="#d9a35f"/><path d="M66 70 H114 L108 104 H72Z" fill="#d9a35f"/>
      ${thingG('apfel', 30, 58, .26)}${thingG('apfel', 78, 58, .26)}${thingG('apfel', 102, 58, .26)}${thingG('apfel', 90, 38, .26)}`);
    case 'wald-farben': return box(`<rect x="10" y="70" width="44" height="36" rx="6" fill="#e8504f"/><rect x="66" y="70" width="44" height="36" rx="6" fill="#4aa3ff"/>
      ${thingG('edelstein', 32, 40, .34, '#e8504f')}${thingG('edelstein', 88, 40, .34, '#4aa3ff')}`);
    case 'wald-paare': return box(`<path d="M10 20 H54 V50 Q54 74 32 84 Q10 74 10 50Z" fill="#5cc96b"/><path d="M66 36 H110 V66 Q110 90 88 100 Q66 90 66 66Z" fill="#5cc96b"/>
      <circle cx="32" cy="46" r="10" fill="#fff"/><circle cx="88" cy="62" r="10" fill="#fff"/>`);
    case 'wald-schatten': return box(`${thingG('krone', 36, 44, .5)}<g opacity=".35">${thingG('krone', 84, 82, .5).replace(/fill="[^"]+"/g, 'fill="#3d2b4a"')}</g>`);
    case 'wald-memory': return box(`<rect x="12" y="14" width="42" height="42" rx="8" fill="#9067e0"/><rect x="66" y="14" width="42" height="42" rx="8" fill="#fff"/>
      <rect x="12" y="66" width="42" height="42" rx="8" fill="#fff"/><rect x="66" y="66" width="42" height="42" rx="8" fill="#9067e0"/>
      ${thingG('apfel', 87, 35, .3)}${thingG('apfel', 33, 87, .3)}`);
    case 'wald-passt': return box(`${thingG('apfel', 30, 40, .36)}${thingG('apfel', 90, 40, .36)}${thingG('apfel', 30, 92, .36)}${thingG('krone', 90, 92, .36)}`);
    case 'wald-muster': return box(`<path d="M6 30 Q60 50 114 30" fill="none" stroke-width="4"/>
      <path d="M14 34 H36 L25 70Z" fill="#e8504f"/><path d="M38 40 H60 L49 76Z" fill="#4aa3ff"/><path d="M62 40 H84 L73 76Z" fill="#e8504f"/>
      <path d="M86 34 H108 L97 70Z" fill="#fff" stroke-dasharray="6 6"/><text x="97" y="58" text-anchor="middle" font-size="20" font-weight="900" fill="#3d2b4a" stroke="none">?</text>`);
    case 'wald-ablauf': return box(`<ellipse cx="26" cy="64" rx="16" ry="21" fill="#fff4dc"/><path d="M48 64 H60 M56 58 L62 64 L56 70" fill="none" stroke-width="4"/>
      <ellipse cx="92" cy="74" rx="18" ry="15" fill="#ffd23f"/><circle cx="96" cy="50" r="12" fill="#ffd23f"/><path d="M106 50 L114 52 L106 55Z" fill="#ff9f43" stroke-width="3"/>`);
    case 'zahl-treppe': return box(`<path d="M10 106 H110" stroke-width="5"/>${[0, 1, 2].map(k => `<rect x="${12 + k * 32}" y="${82 - k * 24}" width="32" height="${24 + k * 24}" fill="#c8d2de"/><text x="${28 + k * 32}" y="${76 - k * 24}" text-anchor="middle" font-size="22" font-weight="900" fill="#2f7fd6" stroke="none">${k + 1}</text>`).join('')}
      <rect x="92" y="10" width="20" height="96" fill="#9aa7b8"/><path d="M92 10 V2 H98 V8 H104 V2 H112 V10" fill="#9aa7b8"/>`);
    case 'zahl-formen': return box(`<circle cx="34" cy="36" r="22" fill="#4aa3ff"/><path d="M84 14 L108 56 H60Z" fill="#ffd23f"/><rect x="18" y="68" width="38" height="38" fill="#ff6b8b"/><path d="M90 66 C66 80 74 100 90 108 C106 100 114 80 90 66Z" fill="#5cc96b" transform="rotate(180 90 87)"/>`);
    case 'zahl-groesse': return box(`${thingG('krone', 22, 90, .26)}${thingG('krone', 52, 82, .42)}${thingG('krone', 90, 68, .66)}`);
    case 'wald-raum': return box(`<rect x="14" y="58" width="92" height="12" rx="4" fill="#c27a3e"/><path d="M24 70 V106 M96 70 V106" stroke-width="8"/>
      ${thingG('krone', 60, 42, .36)}${thingG('apfel', 60, 94, .26)}`);
    case 'musik-silben': return box(`<ellipse cx="60" cy="52" rx="42" ry="14" fill="#fff4dc"/><path d="M18 52 V88 Q60 108 102 88 V52" fill="#e8504f"/><path d="M18 52 Q60 70 102 52" fill="none"/>
      <path d="M30 60 L46 96 M60 66 V102 M90 60 L74 96" stroke="#ffd23f" stroke-width="4"/><path d="M86 8 L64 44 M104 18 L76 46" stroke-width="6"/><circle cx="86" cy="8" r="6" fill="#fff"/><circle cx="104" cy="18" r="6" fill="#fff"/>`);
    case 'musik-reime': return box(`<path d="M20 58 L42 36 L64 58 V90 H20Z" fill="#ff9f43"/><rect x="34" y="68" width="14" height="22" fill="#fff4dc"/>
      <circle cx="88" cy="82" r="18" fill="#c8d2de"/><circle cx="76" cy="64" r="8" fill="#c8d2de"/><circle cx="100" cy="64" r="8" fill="#c8d2de"/><circle cx="88" cy="84" r="2.5" fill="${INK}" stroke="none"/>
      <path d="M70 24 Q60 10 50 24" fill="none" stroke="#9067e0" stroke-width="5"/><path d="M48 18 L50 26 L58 22" fill="none" stroke="#9067e0" stroke-width="4"/>`);
    case 'musik-konzert': return box(`<path d="M30 112 V64" stroke="#49a845" stroke-width="5"/><path d="M14 64 Q12 38 30 34 Q48 38 46 64 L50 70 Q40 68 36 72 Q30 66 24 72 Q20 68 10 70Z" fill="#e8504f"/>
      <path d="M74 112 V56" stroke="#49a845" stroke-width="5"/><path d="M58 56 Q56 30 74 26 Q92 30 90 56 L94 62 Q84 60 80 64 Q74 58 68 64 Q64 60 54 62Z" fill="#4aa3ff"/>
      <ellipse cx="96" cy="26" rx="9" ry="7" fill="#ffd23f" transform="rotate(-20 96 26)"/><path d="M104 24 V2 Q112 6 114 14" fill="none"/>`);
    case 'musik-tempo': return box(`${gardenG('schnecke', 34, 78, .52)}${gardenG('hase', 82, 42, .56)}`);
    case 'musik-hoch': return box(`${gardenG('vogel', 82, 30, .5)}${gardenG('frosch', 36, 82, .54)}`);
    case 'musik-rhythmus': return box(`<path d="M14 58 V96 Q14 106 26 106 H94 Q106 106 106 96 V58Z" fill="#a8693a"/><ellipse cx="60" cy="58" rx="46" ry="15" fill="#f2d3a2"/>
      <ellipse cx="60" cy="58" rx="28" ry="8" fill="none" stroke="#c98a4b" stroke-width="3"/>
      ${[[18, '#ffd23f'], [40, '#ffd23f'], [52, '#ffd23f'], [76, '#ffd23f'], [100, '#ffd23f']].map(([x, c]) => `<circle cx="${x}" cy="18" r="7" fill="${c}"/>`).join('')}`);
    case 'schreib-anlaut':
    case 'musik-anlaut': return box(`<path d="M44 26 Q16 26 16 58 Q16 80 30 88 Q34 104 50 102 Q62 100 60 86 Q74 76 74 56 Q74 26 44 26Z" fill="#ffd3a8"/><path d="M34 52 Q34 40 46 40 Q58 40 56 54 Q54 62 46 64" fill="none" stroke-width="4"/>
      <path d="M84 40 Q96 58 84 76 M94 30 Q114 58 94 86" fill="none" stroke="#9067e0" stroke-width="5"/>`);
    case 'musik-echo': return box(`${[[30, '#e8504f'], [60, '#ffd23f'], [90, '#4aa3ff']].map(([x, c], k) => `<path d="M${x - 14} ${78 - k * 6} Q${x - 14} ${44 - k * 6} ${x} ${40 - k * 6} Q${x + 14} ${44 - k * 6} ${x + 14} ${78 - k * 6}Z" fill="${c}"/><circle cx="${x}" cy="${84 - k * 6}" r="5" fill="#fff4dc"/><path d="M${x} ${40 - k * 6} V${32 - k * 6}"/>`).join('')}`);
    default: return box('<circle cx="60" cy="60" r="30" fill="#ffd23f"/>');
  }
}
