// Bilder für den Musikgarten: Schnecke, Hase, Vogel, Frosch, Glockenblumen, Baumstumpf-Trommel,
// und die Karten „rauf" und „runter". Alles auf einer Fläche 100 × 100 (Mitte 50/50).
import { INK } from '../engine/util.js';

const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.1}" r="${r * 0.5}" fill="${INK}" stroke="none"/>`;

const BODY = {
  // Die Schnecke: langsam (Häuschen mit Spirale, Fühler mit Augen)
  schnecke: () => `<path d="M8 84 Q8 74 22 73 H66 Q78 73 80 62 L84 50 Q88 40 95 44 Q99 48 96 60 Q92 80 78 86 H14 Q8 86 8 84Z" fill="#ffd08a"/>
    <path d="M84 48 L76 28 M90 46 L90 24" fill="none"/>${eye(76, 26, 5)}${eye(90, 22, 5)}
    <path d="M86 62 Q90 66 94 62" fill="none" stroke-width="3"/>
    <circle cx="44" cy="50" r="27" fill="#c98a4b"/>
    <path d="M46 52 q5 0 5 -5 q0 -8 -9 -8 q-12 0 -12 12 q0 16 16 16 q19 0 19 -19 q0 -22 -24 -22" fill="none" stroke="#7a4a22"/>`,
  // Der Hase: schnell (lange Ohren, Sprungbeine, Striche hinter ihm)
  hase: () => `<path d="M6 46 H22 M2 58 H18 M8 70 H22" stroke="#9aa7b8" stroke-width="4"/>
    <ellipse cx="54" cy="70" rx="26" ry="18" fill="#d9c3a5"/><circle cx="30" cy="66" r="7" fill="#fff"/>
    <path d="M70 84 Q84 88 88 82" fill="none" stroke-width="5"/><path d="M40 84 Q30 90 26 84" fill="none" stroke-width="5"/>
    <ellipse cx="64" cy="20" rx="6" ry="15" fill="#d9c3a5" transform="rotate(-16 64 34)"/><ellipse cx="64" cy="20" rx="2.5" ry="9" fill="#ffb3c1" stroke="none" transform="rotate(-16 64 34)"/>
    <ellipse cx="78" cy="21" rx="6" ry="15" fill="#d9c3a5" transform="rotate(14 78 35)"/><ellipse cx="78" cy="21" rx="2.5" ry="9" fill="#ffb3c1" stroke="none" transform="rotate(14 78 35)"/>
    <circle cx="72" cy="44" r="18" fill="#d9c3a5"/>${eye(76, 40, 4.5)}<circle cx="88" cy="48" r="3.5" fill="#ff8fa3"/>
    <path d="M80 52 Q84 56 88 53" fill="none" stroke-width="3"/>`,
  // Der Vogel: singt hoch
  vogel: () => `<path d="M14 54 L2 44 L4 62Z" fill="#4aa3ff"/><circle cx="46" cy="52" r="30" fill="#4aa3ff"/>
    <path d="M20 50 Q36 44 52 56 Q44 70 30 68 Q20 64 20 50Z" fill="#2f86e0" stroke-width="3"/><path d="M28 58 L40 60 M30 64 L40 64" stroke-width="2.5"/>
    <path d="M74 44 L92 50 L74 56Z" fill="#ff9f43"/>${eye(62, 40, 6)}
    <path d="M40 82 V94 M52 82 V94 M36 94 H44 M48 94 H56" fill="none" stroke-width="3.5"/>`,
  // Der Frosch: singt tief
  frosch: () => `<ellipse cx="50" cy="66" rx="40" ry="26" fill="#5cc96b"/><ellipse cx="50" cy="78" rx="24" ry="11" fill="#c8f0b0" stroke-width="3"/>
    <circle cx="30" cy="38" r="13" fill="#5cc96b"/><circle cx="70" cy="38" r="13" fill="#5cc96b"/>${eye(30, 37, 8)}${eye(70, 37, 8)}
    <path d="M30 54 Q50 66 70 54" fill="none"/>
    <path d="M14 88 Q6 92 8 96 H24 Q24 90 20 86 M86 88 Q94 92 92 96 H76 Q76 90 80 86" fill="#5cc96b" stroke-width="3.5"/>`,
};

/** Ein Tier als SVG (Bildkarte). */
export const gardenSvg = (id, cls = '') => `<svg class="garden-pic ${cls}" viewBox="0 0 100 100" aria-hidden="true"><g ${S}>${BODY[id]()}</g></svg>`;
/** Dasselbe zum Einbetten in ein anderes Bild: x, y = Mitte, s = Größe (1 = 100 × 100). */
export const gardenG = (id, x, y, s = 1) => `<g transform="translate(${x - 50 * s} ${y - 50 * s}) scale(${s})" ${S}>${BODY[id]()}</g>`;

/** Glockenblume für das Gartenkonzert (eine Farbe je Ton). */
export const bellFlowerSvg = c => `<svg viewBox="0 0 100 130" aria-hidden="true"><g ${S}>
  <path d="M50 128 V52" stroke="#49a845" stroke-width="6"/><path d="M50 104 Q30 94 24 104 Q34 114 50 108Z" fill="#5cc96b" stroke-width="3"/>
  <path d="M50 40 Q50 22 60 14" fill="none" stroke="#49a845" stroke-width="5"/>
  <g class="blossom"><path d="M28 74 Q24 40 50 34 Q76 40 72 74 L80 84 Q66 80 60 86 Q50 78 40 86 Q34 80 20 84Z" fill="${c}"/>
  <path d="M50 74 V90" stroke-width="3"/><circle cx="50" cy="92" r="4" fill="#ffd23f" stroke-width="3"/>
  <path d="M36 66 Q36 50 46 44" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/></g></g></svg>`;

/** Der Baumstumpf, auf dem man trommelt. */
export const stumpSvg = () => `<svg viewBox="0 0 140 110" aria-hidden="true"><g ${S}>
  <path d="M14 34 V86 Q14 100 30 102 L22 108 H50 L48 102 Q70 106 92 102 L90 108 H118 L110 102 Q126 100 126 86 V34Z" fill="#a8693a"/>
  <path d="M36 46 V92 M70 50 V98 M104 46 V92" stroke="#7a4a22" stroke-width="3"/>
  <ellipse cx="70" cy="34" rx="56" ry="18" fill="#f2d3a2"/>
  <ellipse cx="70" cy="34" rx="36" ry="11" fill="none" stroke="#c98a4b" stroke-width="3"/><ellipse cx="70" cy="34" rx="16" ry="5" fill="none" stroke="#c98a4b" stroke-width="3"/></g></svg>`;

/** Rauf oder runter: fünf Töne wie Treppenstufen, am Ende der Vogel (oben) oder der Frosch (unten). */
export function contourSvg(up) {
  const cols = ['#e8504f', '#ff9f43', '#ffd23f', '#5cc96b', '#4aa3ff'];
  const dots = cols.map((c, k) => {
    const x = 12 + k * 15, y = up ? 84 - k * 15 : 24 + k * 15;
    return `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`;
  }).join('');
  const path = up ? 'M12 84 L72 24' : 'M12 24 L72 84';
  const animal = up ? gardenG('vogel', 86, 16, 0.26) : gardenG('frosch', 86, 88, 0.26);
  return `<svg class="garden-pic" viewBox="0 0 100 100" aria-hidden="true"><g ${S}><path d="${path}" stroke="#e9dcf7" stroke-width="12"/>${dots}${animal}</g></svg>`;
}
