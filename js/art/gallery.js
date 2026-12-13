// Die Bildergalerie in der Burg: ein Saal aus warmem Stein mit Fackeln, Wimpeln und einem roten Teppich.
// Die Bilder selbst hängen als Knöpfe darüber (js/screens/gallery.js). Zeichenfläche 1600 × 1000 (wird beschnitten).
import { INK } from '../engine/util.js';

const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

/** Ein gemaltes Bild (Striche aus dem Schreibturm, Zeichenfläche 400 × 260). */
export const drawingPaths = (d, width = 14) => d.strokes.map(p => `<path d="${p}" fill="none" stroke="${d.color || '#9067e0'}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
export const drawingSvg = d => `<svg viewBox="0 0 400 260" aria-hidden="true">${drawingPaths(d)}</svg>`;

const torch = x => `<g ${S}>
  <path d="M${x - 14} 470 H${x + 14} L${x + 8} 520 H${x - 8}Z" fill="#8a5530"/>
  <g class="flame"><path d="M${x} 410 Q${x + 26} 442 ${x + 12} 466 Q${x} 476 ${x - 12} 466 Q${x - 26} 442 ${x} 410Z" fill="#ffb02e"/>
  <path d="M${x} 436 Q${x + 12} 452 ${x + 5} 464 Q${x} 468 ${x - 5} 464 Q${x - 12} 452 ${x} 436Z" fill="#fff1a8" stroke="none"/></g></g>`;
const banner = (x, c) => `<g ${S}><path d="M${x - 56} 30 H${x + 56}" stroke="#8a5530" stroke-width="12"/>
  <path d="M${x - 42} 36 V250 L${x} 220 L${x + 42} 250 V36Z" fill="${c}"/>
  <path d="M${x - 42} 60 H${x + 42}" stroke="#ffd23f" stroke-width="8"/>
  <path d="M${x} 104 l9 18 20 3 -15 14 4 20 -18 -10 -18 10 4 -20 -15 -14 20 -3Z" fill="#ffd23f" stroke-width="3"/></g>`;

/** Schreibtisch mit Tintenfass; ist die Feder schon in der Burg, steckt sie darin (antippbar). */
const desk = feder => `<g ${S}>
  <path d="M1240 860 H1440 V880 H1240Z" fill="#a8683a"/><path d="M1256 880 V990 M1424 880 V990" stroke="#8a5530" stroke-width="14"/>
  <path d="M1300 860 V830 Q1300 816 1314 816 H1346 Q1360 816 1360 830 V860Z" fill="#3d4a8a"/><rect x="1312" y="806" width="36" height="12" rx="4" fill="#2b3566"/>
  ${feder ? `<g class="gift" data-id="feder"><path d="M1330 810 Q1350 730 1400 704 Q1390 764 1340 814Z" fill="#fff"/><path d="M1334 812 Q1362 760 1388 720" fill="none" stroke-width="3"/></g>` : ''}</g>`;

/** Der ganze Saal. feder: Die Feder (Geschenk vom Schreibturm) steckt im Tintenfass. */
export function galleryRoom({ feder = false } = {}) {
  let stones = '';
  for (let r = 0; r < 11; r++) for (let c = 0; c < 12; c++) {
    const x = c * 140 + (r % 2 ? 70 : 0) - 40, y = r * 76;
    stones += `<rect x="${x}" y="${y}" width="134" height="70" rx="12" fill="${(r * 5 + c) % 4 ? '#f1e2c6' : '#ead6b4'}"/>`;
  }
  return `<svg class="gallery-room" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1600" height="1000" fill="#dcc49a"/>
    <g opacity=".95">${stones}</g>
    ${banner(230, '#4aa3ff')}${banner(1370, '#e8504f')}
    ${torch(150)}${torch(1450)}
    <rect y="820" width="1600" height="180" fill="#c9894f"/>
    <g stroke="#a8683a" stroke-width="5">${[868, 916, 964].map(y => `<path d="M0 ${y} H1600"/>`).join('')}</g>
    <path d="M0 820 H1600" stroke="${INK}" stroke-width="5"/>
    <g ${S}><path d="M640 1000 L700 830 H900 L960 1000Z" fill="#e8504f"/><path d="M664 1000 L718 846 H882 L936 1000" fill="none" stroke="#ffd23f" stroke-width="6"/></g>
    ${desk(feder)}
  </svg>`;
}
