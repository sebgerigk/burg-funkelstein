// Die eigene Burg mit allen Geschenken an ihren festen Plätzen. Zeichenfläche 1600 × 1000.
// Die Burg steht bei x 540–1060, Boden bei y = 760, davor der Burggraben, vorne eine Wiese.
import { INK } from '../engine/util.js';
import { sky, hills, castle, GRASS3, WATER, WOOD, tuft } from './world.js';
import { thingG } from './things.js';
import { figureSvg } from './figure.js';
import { drawingPaths } from './gallery.js';

const S = 'stroke="#3d2b4a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';

// Die Fahne geht mit jeder Stufe am Mast hinauf (Stufe 1 ganz unten, 3 oben).
const HOIST = [0, 50, 25, 0];
const flag = (x, y, c, emblem = '', stage = 3) => `<path d="M${x} ${y} V${y - 96}" stroke-width="6"/>
  <g transform="translate(0 ${HOIST[stage]})"><g class="cloth"><path d="M${x} ${y - 94} Q${x + 34} ${y - 108} ${x + 70} ${y - 90} Q${x + 36} ${y - 74} ${x} ${y - 56}Z" fill="${c}"/>${emblem}</g></g>
  <circle cx="${x}" cy="${y - 100}" r="6" fill="#ffd23f"/>`;
const starAt = (x, y, r, fill = '#ffd23f') => {
  let d = '';
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r;
    d += (k ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
  }
  return `<path d="${d}Z" fill="${fill}" stroke-width="3"/>`;
};
const heartAt = (x, y, r) => `<path d="M${x} ${y + r} C${x - r * 1.6} ${y - r * .2} ${x - r * .6} ${y - r * 1.4} ${x} ${y - r * .4} C${x + r * .6} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r}Z" fill="#ff6b8b" stroke-width="3"/>`;
const pole = (x, base) => `<path d="M${x} ${base} V${base - 60}" stroke-width="7"/>`;

// Wie ein Geschenk aussieht, solange es noch nicht fertig ist (Stufe 1 und 2, siehe js/content/castle.js):
// gemalte Dinge sind erst nur vorgezeichnet (gestrichelt), dann halb angemalt.
const painted = (stage, svg) => (stage >= 3 ? svg
  : `<g class="sketch">${svg}</g>${stage === 2 ? `<g clip-path="url(#lower-half)">${svg}</g>` : ''}`);
/** Pflanzen und Tiere wachsen um ihren Fußpunkt (x, y). */
const grown = (x, y, k, svg) => (k === 1 ? svg : `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">${svg}</g>`);
const ANIMAL_SIZE = [0, 0.5, 0.75, 1];
const PLANT_SIZE = [0, 0, 0.6, 1];
/** Ein Keimling (Stufe 1 der Pflanzen im Beet), Fußpunkt (0, 0) */
const sprout = `<path d="M0 0 V-30" stroke="${GRASS3}" stroke-width="5"/>
  <path d="M0 -16 Q-18 -28 -22 -14 Q-10 -6 0 -16Z" fill="${GRASS3}" stroke-width="3"/><path d="M0 -24 Q16 -38 22 -24 Q12 -14 0 -24Z" fill="${GRASS3}" stroke-width="3"/>`;

// Das Beet (rechts vorn): Blumen, Kürbis und Pilz wachsen hier nebeneinander.
const BED_Y = 902;
const BED = { kuerbis: 1150, rose: 1218, sonnenblume: 1272, tulpe: 1328, pilz: 1390 };
const PLANTS = {
  rose: `<path d="M0 0 V-58" stroke="${GRASS3}" stroke-width="6"/>
    <path d="M0 -26 Q18 -38 26 -26 Q14 -16 0 -26Z M0 -40 Q-18 -52 -26 -40 Q-14 -30 0 -40Z" fill="${GRASS3}" stroke-width="3"/>
    <path d="M-20 -70 Q-24 -92 -8 -94 Q0 -104 8 -94 Q24 -92 20 -70 Q14 -54 0 -56 Q-14 -54 -20 -70Z" fill="#e8504f"/>
    <path d="M-10 -72 Q-12 -86 0 -86 Q12 -86 10 -72 M-4 -76 Q0 -82 4 -76" fill="none" stroke-width="3"/>
    <path d="M-20 -70 Q-6 -66 0 -56 Q6 -66 20 -70" fill="none" stroke-width="3"/>`,
  tulpe: `<path d="M0 0 V-58" stroke="${GRASS3}" stroke-width="6"/><path d="M0 -20 Q-20 -30 -18 -48 Q-4 -40 0 -24" fill="${GRASS3}" stroke-width="3"/>
    <path d="M-18 -84 L-10 -72 L0 -86 L10 -72 L18 -84 Q20 -56 0 -54 Q-20 -56 -18 -84Z" fill="#ffd23f"/>`,
  sonnenblume: `<path d="M0 0 V-110" stroke="${GRASS3}" stroke-width="7"/><path d="M0 -50 Q-24 -60 -28 -40 Q-14 -34 0 -46" fill="${GRASS3}" stroke-width="3"/>
    ${Array.from({ length: 10 }, (_, k) => { const a = k * 36 * Math.PI / 180; return `<ellipse cx="${(Math.cos(a) * 26).toFixed(1)}" cy="${(-120 + Math.sin(a) * 26).toFixed(1)}" rx="13" ry="8" transform="rotate(${k * 36} ${(Math.cos(a) * 26).toFixed(1)} ${(-120 + Math.sin(a) * 26).toFixed(1)})" fill="#ffd23f" stroke-width="3"/>`; }).join('')}
    <circle cx="0" cy="-120" r="17" fill="#8a5530"/>`,
  kuerbis: `<ellipse cx="0" cy="-30" rx="44" ry="30" fill="#ff9f43"/>
    <path d="M-16 -58 Q-24 -30 -16 -2 M16 -58 Q24 -30 16 -2" fill="none" stroke="#e07b22" stroke-width="4"/><path d="M0 -58 V-74 Q8 -80 14 -76" fill="none" stroke="${GRASS3}" stroke-width="7"/>`,
  pilz: `<path d="M-12 0 V-30 Q0 -36 12 -30 V0Z" fill="#fff4dc"/>
    <path d="M-40 -30 Q-40 -76 0 -76 Q40 -76 40 -30Z" fill="#e8504f"/><circle cx="-16" cy="-52" r="6" fill="#fff" stroke-width="2.5"/><circle cx="14" cy="-60" r="7" fill="#fff" stroke-width="2.5"/><circle cx="20" cy="-38" r="5" fill="#fff" stroke-width="2.5"/>`,
};
// Der Pilz hat keinen Keimling: Er ist erst ganz klein.
const bedPlant = id => ({ stage }) => `<g transform="translate(${BED[id]} ${BED_Y})">${stage === 1 && id !== 'pilz' ? sprout : grown(0, 0, id === 'pilz' ? [0, 0.4, 0.7, 1][stage] : PLANT_SIZE[stage], PLANTS[id])}</g>`;
const bedSvg = () => `<g class="home bed"><path d="M1090 ${BED_Y} Q1090 ${BED_Y - 26} 1122 ${BED_Y - 26} H1418 Q1446 ${BED_Y - 26} 1446 ${BED_Y} Q1446 ${BED_Y + 26} 1418 ${BED_Y + 26} H1122 Q1090 ${BED_Y + 26} 1090 ${BED_Y}Z" fill="#c27a3e"/>
  <path d="M1106 ${BED_Y} Q1106 ${BED_Y - 14} 1126 ${BED_Y - 14} H1414 Q1430 ${BED_Y - 14} 1430 ${BED_Y} Q1430 ${BED_Y + 12} 1414 ${BED_Y + 12} H1126 Q1106 ${BED_Y + 12} 1106 ${BED_Y}Z" fill="#7a4a28" stroke-width="3"/></g>`;

// Der Apfelbaum (rechts hinten); die Schaukel hängt an seinem Ast.
const TREE = { x: 1380, y: 760 };
const appleTree = `<path d="M-14 0 L-10 -100 H10 L14 0Z" fill="${WOOD}"/>
  <path d="M0 -240 Q70 -240 80 -180 Q106 -150 80 -112 Q60 -84 0 -92 Q-60 -84 -80 -112 Q-106 -150 -80 -180 Q-70 -240 0 -240Z" fill="#5cc96b"/>
  ${[[-40, -170], [20, -200], [44, -130], [-20, -120], [60, -176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#ff5a5a" stroke-width="3"/>`).join('')}`;
const TREE_SIZE = [0, 0.35, 0.65, 1];

// Der Stall (links hinten): ab dem dritten Tier. Höchstens drei Tiere sind draußen, die anderen drinnen.
export const STALL = { x: 230, y: 764 };
const stallSvg = () => `<g class="home stall" transform="translate(${STALL.x} ${STALL.y})">
  <path d="M-76 0 V-104 H76 V0Z" fill="#c27a3e"/><path d="M-76 -36 H76 M-76 -70 H76" stroke="#8a5530" stroke-width="3"/>
  <path d="M-92 -100 L0 -168 L92 -100Z" fill="#e8504f"/><circle cx="0" cy="-124" r="13" fill="#fff6a8"/>
  <path d="M-34 0 V-62 Q0 -86 34 -62 V0Z" fill="#5a3a24"/>
  <g class="stall-door"><path d="M-34 0 V-62 Q-17 -74 0 -75 V0Z M0 0 V-75 Q17 -74 34 -62 V0Z" fill="#a8683a"/><path d="M-30 -6 L-4 -58 M-30 -58 L-4 -6 M4 -6 L30 -58 M4 -58 L30 -6" stroke-width="3"/></g>
  <path d="M-70 0 Q-62 -16 -50 0 M50 0 Q60 -18 72 0" fill="#ffd23f" stroke-width="3"/></g>`;

// Tiere: Fußpunkt (wo sie stehen) und Bild. Sie kommen als Tierkind an und wachsen.
const ANIMALS = {
  pony: [449, 900, `<g transform="translate(374 780) scale(1.3)">
    <path d="M24 92 V64 M40 92 V66 M76 92 V66 M92 92 V64" stroke-width="9"/><path d="M24 92 V64 M40 92 V66 M76 92 V66 M92 92 V64" stroke="#fff4dc" stroke-width="4"/>
    <path d="M18 50 Q4 60 10 84" fill="none" stroke="${INK}" stroke-width="14"/><path d="M18 50 Q4 60 10 84" fill="none" stroke="#ff8fb8" stroke-width="8"/>
    <ellipse cx="58" cy="58" rx="42" ry="20" fill="#fff4dc"/>
    <path d="M84 52 Q86 26 98 18 Q110 14 116 28 Q120 38 110 44 Q100 46 98 58Z" fill="#fff4dc"/>
    <ellipse cx="95" cy="14" rx="5" ry="8" fill="#fff4dc" transform="rotate(-12 95 14)"/><ellipse cx="104" cy="12" rx="5" ry="8" fill="#fff4dc" transform="rotate(14 104 12)"/>
    <path d="M92 18 Q76 26 78 54 Q84 40 88 34 Q86 46 90 52 Q92 36 98 24Z" fill="#ff8fb8"/>
    <circle cx="106" cy="27" r="2.8" fill="${INK}" stroke="none"/><circle cx="114" cy="38" r="1.6" fill="${INK}" stroke="none"/></g>`],
  hund: [590, 900, `<g transform="translate(590 900)">
    <path d="M-34 0 V-26 M-18 0 V-24 M18 0 V-24 M34 0 V-26" stroke-width="9"/><path d="M-34 0 V-26 M-18 0 V-24 M18 0 V-24 M34 0 V-26" stroke="#d9a35f" stroke-width="4"/>
    <path d="M-40 -40 Q-62 -60 -56 -74" fill="none" stroke-width="7"/>
    <ellipse cx="0" cy="-40" rx="46" ry="22" fill="#d9a35f"/>
    <circle cx="44" cy="-70" r="24" fill="#d9a35f"/><ellipse cx="64" cy="-64" rx="10" ry="8" fill="#c27a3e"/><circle cx="72" cy="-66" r="4" fill="${INK}"/>
    <path d="M30 -88 Q18 -78 24 -56 Q36 -66 38 -84Z" fill="#8a5530"/>
    <circle cx="50" cy="-76" r="3.4" fill="${INK}" stroke="none"/></g>`],
  katze: [982, 616, `<g transform="translate(982 616)">
    <path d="M24 -6 Q48 -10 44 -36" fill="none" stroke-width="6"/>
    <ellipse cx="0" cy="-22" rx="24" ry="22" fill="#ff9f43"/>
    <circle cx="0" cy="-58" r="20" fill="#ff9f43"/><path d="M-18 -66 L-16 -88 L-4 -76Z M18 -66 L16 -88 L4 -76Z" fill="#ff9f43"/>
    <circle cx="-7" cy="-60" r="3" fill="${INK}" stroke="none"/><circle cx="7" cy="-60" r="3" fill="${INK}" stroke="none"/>
    <path d="M-4 -52 Q0 -48 4 -52" fill="none" stroke-width="3"/><path d="M-10 -30 H10" stroke="#e07b22" stroke-width="4"/></g>`],
  huhn: [1020, 900, `<g transform="translate(1020 900)">
    <path d="M-8 0 V-18 M8 0 V-18" stroke="#ff9f43" stroke-width="5"/>
    <ellipse cx="0" cy="-40" rx="32" ry="26" fill="#fff"/><path d="M-30 -48 Q-46 -66 -32 -70 Q-30 -58 -24 -54" fill="#fff"/>
    <circle cx="20" cy="-66" r="16" fill="#fff"/><path d="M14 -82 q4 -10 8 0 q4 -10 8 0" fill="#e8504f" stroke-width="3"/>
    <path d="M34 -68 L46 -64 L34 -60Z" fill="#ff9f43" stroke-width="3"/><circle cx="24" cy="-70" r="2.8" fill="${INK}" stroke="none"/>
    <path d="M-10 -40 Q2 -30 14 -42" fill="none" stroke-width="3"/></g>`],
  ente: [610, 794, `<g transform="translate(610 792)">
    <path d="M-34 -10 Q-40 -30 -20 -28 H18 Q34 -28 30 -6 Q0 6 -34 -10Z" fill="#ffd23f"/>
    <circle cx="20" cy="-40" r="14" fill="#ffd23f"/><path d="M32 -42 L46 -38 L32 -32Z" fill="#ff9f43" stroke-width="3"/><circle cx="22" cy="-44" r="2.6" fill="${INK}" stroke="none"/>
    <path d="M-14 -18 Q0 -10 12 -20" fill="none" stroke-width="3"/></g>`],
  schwan: [990, 794, `<g transform="translate(990 792)">
    <path d="M-40 -10 Q-48 -36 -16 -32 H16 Q40 -32 36 -6 Q0 8 -40 -10Z" fill="#fff"/>
    <path d="M22 -30 Q40 -40 30 -64 Q22 -82 36 -88" fill="none" stroke-width="15"/><path d="M22 -30 Q40 -40 30 -64 Q22 -82 36 -88" fill="none" stroke="#fff" stroke-width="7"/>
    <path d="M38 -92 L52 -86 L38 -82Z" fill="#ff9f43" stroke-width="3"/><circle cx="36" cy="-90" r="2.4" fill="${INK}" stroke="none"/>
    <path d="M-20 -22 Q-4 -12 12 -24" fill="none" stroke-width="3"/></g>`],
  // Eule mit Flügeln und Füßen (der Umriss darf nicht wie ein Katzenkopf aussehen)
  eule: [618, 628, `<g transform="translate(618 616)">
    <path d="M-18 -20 Q-34 -6 -24 12 Q-16 2 -14 -8Z M18 -20 Q34 -6 24 12 Q16 2 14 -8Z" fill="#a8703f"/>
    <ellipse cx="0" cy="-20" rx="18" ry="26" fill="#c9915a"/><ellipse cx="0" cy="-12" rx="10" ry="14" fill="#e8c493" stroke-width="3"/>
    <path d="M-14 -40 L-16 -52 L-6 -44 M14 -40 L16 -52 L6 -44" fill="#c9915a"/>
    <circle cx="-7" cy="-30" r="6.5" fill="#fff"/><circle cx="7" cy="-30" r="6.5" fill="#fff"/>
    <circle cx="-7" cy="-30" r="2.8" fill="${INK}" stroke="none"/><circle cx="7" cy="-30" r="2.8" fill="${INK}" stroke="none"/>
    <path d="M-3 -22 L0 -17 L3 -22Z" fill="#ff9f43" stroke-width="2.5"/>
    <path d="M-8 6 V12 M-11 12 H-5 M8 6 V12 M5 12 H11" stroke="#ff9f43" stroke-width="3"/></g>`],
  igel: [655, 985, `<g transform="translate(655 985)">
    <path d="M-40 0 Q-44 -44 0 -48 Q30 -48 40 -18 L48 -8 L40 0Z" fill="#8a5530"/>
    <path d="M-34 -14 l-10 -8 M-30 -30 l-10 -12 M-16 -40 l-6 -14 M0 -44 l0 -14 M16 -42 l6 -12" stroke-width="5"/>
    <path d="M24 -26 Q40 -24 48 -8 L36 0 H22Z" fill="#e8c493"/><circle cx="48" cy="-8" r="4" fill="${INK}"/><circle cx="32" cy="-16" r="2.6" fill="${INK}" stroke="none"/></g>`],
  hase: [1062, 992, `<g transform="translate(1062 992)">
    <ellipse cx="0" cy="-26" rx="28" ry="26" fill="#eee5f4"/><circle cx="-26" cy="-22" r="9" fill="#fff"/>
    <circle cx="18" cy="-58" r="18" fill="#eee5f4"/>
    <path d="M8 -72 Q0 -112 12 -112 Q22 -110 20 -74Z M22 -72 Q28 -110 38 -106 Q44 -100 30 -70Z" fill="#eee5f4"/>
    <path d="M12 -78 Q8 -100 13 -104 M28 -76 Q34 -98 37 -100" stroke="#ff9db0" stroke-width="3.5" fill="none"/>
    <circle cx="24" cy="-60" r="2.8" fill="${INK}" stroke="none"/><circle cx="34" cy="-54" r="3" fill="#ff9db0" stroke="none"/></g>`],
};
const animal = id => ({ stage }) => { const [x, y, svg] = ANIMALS[id]; return grown(x, y, ANIMAL_SIZE[stage], svg); };
/** Wohin ein Tier geht, wenn es in den Stall geht (Verschiebung in Zeichenflächen-Einheiten). */
const toStall = id => { const [x, y] = ANIMALS[id]; return `--dx:${STALL.x - x}px;--dy:${STALL.y - 30 - y}px`; };

// Fips' Korb (links vorn neben Fips): Kissen und Ball liegen darin.
const BASKET = { x: 430, y: 986 };
const basketBack = () => `<g class="home basket"><path d="M${BASKET.x - 78} ${BASKET.y - 40} Q${BASKET.x} ${BASKET.y - 62} ${BASKET.x + 78} ${BASKET.y - 40}" fill="none" stroke="#8a5530" stroke-width="9"/></g>`;
const basketFront = () => `<g class="home basket"><path d="M${BASKET.x - 82} ${BASKET.y - 40} Q${BASKET.x - 80} ${BASKET.y} ${BASKET.x - 50} ${BASKET.y} H${BASKET.x + 50} Q${BASKET.x + 80} ${BASKET.y} ${BASKET.x + 82} ${BASKET.y - 40} Q${BASKET.x} ${BASKET.y - 24} ${BASKET.x - 82} ${BASKET.y - 40}Z" fill="#d9a35f"/>
  <path d="M${BASKET.x - 76} ${BASKET.y - 24} Q${BASKET.x} ${BASKET.y - 10} ${BASKET.x + 76} ${BASKET.y - 24} M${BASKET.x - 66} ${BASKET.y - 8} Q${BASKET.x} ${BASKET.y + 4} ${BASKET.x + 66} ${BASKET.y - 8}" fill="none" stroke="#a8683a" stroke-width="4"/></g>`;

// Jedes Geschenk: wie es aussieht (Koordinaten der Zeichenfläche). c = { stage } – 3 ist fertig.
const ART = {
  'fahne-rot': ({ stage }) => flag(618, 296, '#e8504f', '', stage),
  'fahne-blau': ({ stage }) => flag(982, 296, '#4aa3ff', '', stage),
  'fahne-gelb': ({ stage }) => flag(696, 504, '#ffd23f', '', stage),
  'fahne-gruen': ({ stage }) => flag(904, 504, '#5cc96b', '', stage),
  'fahne-stern': ({ stage }) => `${pole(350, 760)}${flag(350, 700, '#4aa3ff', starAt(380, 628, 14), stage)}`,
  'fahne-herz': ({ stage }) => `${pole(1180, 760)}${flag(1180, 700, '#fff4dc', heartAt(1212, 624, 13), stage)}`,
  // Die Wimpelkette bekommt mit jeder Stufe mehr Wimpel.
  wimpel: ({ stage }) => {
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8, x = 670 + t * 260, y = 512 + Math.sin(t * Math.PI) * 60;
      pts.push([x, y]);
    }
    const cols = ['#e8504f', '#ffd23f', '#4aa3ff', '#5cc96b', '#b98cff', '#ff8fb8', '#ffd23f', '#e8504f'];
    const show = [[], [0, 3, 7], [0, 2, 3, 5, 7], [0, 1, 2, 3, 4, 5, 6, 7]][stage];
    return `<path d="M670 512 Q800 632 930 512" fill="none" stroke-width="4"/>
      ${pts.slice(0, -1).map(([x, y], k) => {
        if (!show.includes(k)) return '';
        const [x2, y2] = pts[k + 1];
        return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)} L${((x + x2) / 2).toFixed(0)} ${((y + y2) / 2 + 40).toFixed(0)}Z" fill="${cols[k]}" stroke-width="3"/>`;
      }).join('')}`;
  },
  krone: () => `<g transform="translate(750 126) scale(1)">${thingG('krone', 50, 50, 1)}</g>`,
  harfe: () => `<g transform="translate(1098 760)"><path d="M-30 0 V-120 Q20 -130 30 -60 Q36 -20 10 0Z" fill="#ffd23f"/><path d="M-30 -120 Q-60 -70 -30 0" fill="none" stroke-width="8"/>
    ${[-18, -6, 6, 18].map(x => `<path d="M${x} ${-112 + (x + 30) * 0.6} V-4" stroke-width="2.5"/>`).join('')}</g>`,
  umhang: ({ stage }) => painted(stage, `<path d="M${FIGURE_AT_X - 34} ${FIGURE_AT_Y - 82} Q${FIGURE_AT_X - 60} ${FIGURE_AT_Y - 20} ${FIGURE_AT_X - 48} ${FIGURE_AT_Y + 2} H${FIGURE_AT_X + 48} Q${FIGURE_AT_X + 60} ${FIGURE_AT_Y - 20} ${FIGURE_AT_X + 34} ${FIGURE_AT_Y - 82}Z" fill="#e8504f"/>
    <g class="cloth"><path d="M${FIGURE_AT_X - 46} ${FIGURE_AT_Y - 4} Q${FIGURE_AT_X} ${FIGURE_AT_Y + 8} ${FIGURE_AT_X + 46} ${FIGURE_AT_Y - 4}" fill="none" stroke="#ffd23f" stroke-width="6"/></g>`),
  schild: ({ stage }) => painted(stage, `<g transform="translate(722 948)"><path d="M-26 -60 H26 V-30 Q26 -6 0 4 Q-26 -6 -26 -30Z" fill="#4aa3ff"/><path d="M0 -60 V2 M-26 -36 H26" stroke="#ffd23f" stroke-width="6"/></g>`),
  ball: ({ stage }) => painted(stage, `<g transform="translate(${BASKET.x + 44} ${BASKET.y - 62})"><circle r="24" fill="#fff"/><path d="M-24 0 Q0 -13 24 0 Q0 13 -24 0Z" fill="#e8504f"/><path d="M0 -24 Q-11 0 0 24" fill="none" stroke="#4aa3ff" stroke-width="6"/></g>`),
  kissen: ({ stage }) => painted(stage, `<g transform="translate(${BASKET.x - 18} ${BASKET.y - 30}) scale(.8)"><path d="M-56 -10 Q-60 -40 -30 -38 H30 Q60 -40 56 -10 Q60 12 30 10 H-30 Q-60 12 -56 -10Z" fill="#b98cff"/>
    <path d="M-56 -36 L-66 -44 M56 -36 L66 -44 M-56 12 L-66 20 M56 12 L66 20" stroke-width="5"/>${starAt(0, -14, 12)}</g>`),
  // Erst der Mond, dann kommen Sterne dazu. Allein (in der Truhe) stehen die Sterne dicht beim Mond.
  sterne: ({ stage, alone }) => `<g transform="translate(200 150)"><path d="M20 -50 A52 52 0 1 0 20 54 A70 70 0 0 1 20 -50Z" fill="#ffd23f"/></g>`
    + (alone ? [[290, 90, 16], [300, 210, 12], [130, 250, 11], [250, 40, 10], [340, 150, 9]] : [[330, 110, 14], [1380, 120, 12], [110, 260, 10], [420, 220, 9], [1500, 240, 9]])
      .slice(0, [0, 0, 2, 5][stage]).map(([x, y, r]) => starAt(x, y, r)).join(''),
  laterne: ({ stage }) => painted(stage, `<g transform="translate(724 760)"><path d="M0 0 V-150" stroke-width="8"/><path d="M0 -150 H30" stroke-width="6"/>
    <g class="cloth"><path d="M30 -150 V-138" stroke-width="3"/><path d="M14 -138 H46 L40 -96 H20Z" fill="#fff6a8"/><path d="M12 -140 H48" stroke-width="6"/><circle cx="30" cy="-116" r="7" fill="#ffb02e" stroke="none"/></g></g>`),
  // Die Schaukel hängt am Apfelbaum (sie kommt erst, wenn der Baum da ist).
  schaukel: ({ stage }) => painted(stage, `<g transform="translate(${TREE.x} ${TREE.y})"><path d="M14 -96 Q40 -104 70 -100" fill="none" stroke="${WOOD}" stroke-width="9"/>
    <g class="cloth"><path d="M34 -98 V-34 M64 -100 V-34" stroke-width="4"/><rect x="24" y="-38" width="50" height="11" rx="4" fill="#c27a3e"/></g></g>`),
  fee: () => fairy(1120, 430, 1.3),
  feder: () => `<path d="M806 456 Q846 376 892 364 Q874 420 818 464Z" fill="#fff"/><path d="M812 460 Q846 410 874 380" fill="none" stroke-width="3"/><path d="M806 456 L796 476" stroke-width="5"/>`,
  apfelbaum: ({ stage }) => `<g transform="translate(${TREE.x} ${TREE.y})">${grown(0, 0, TREE_SIZE[stage], appleTree)}</g>`,
  brunnen: ({ stage }) => painted(stage, `<g transform="translate(478 760)"><rect x="-40" y="-50" width="80" height="50" rx="8" fill="#c8d2de"/><path d="M-40 -30 H40 M-14 -50 V-30 M14 -30 V0" stroke="#9aa7b8" stroke-width="4"/>
    <path d="M-34 -50 V-110 M34 -50 V-110" stroke="${WOOD}" stroke-width="8"/><path d="M-52 -106 L0 -140 L52 -106Z" fill="#e8504f"/>
    <path d="M0 -106 V-70" stroke-width="3"/><rect x="-10" y="-74" width="20" height="16" rx="3" fill="${WOOD}" stroke-width="3"/>
    <path d="M-30 -52 Q0 -44 30 -52" stroke="${WATER}" stroke-width="6" fill="none"/></g>`),
};
for (const id of Object.keys(BED)) ART[id] = bedPlant(id);
for (const id of Object.keys(ANIMALS)) ART[id] = animal(id);

/** Die kleine Fee aus dem Zauberwald (Erstbesuch-Geschenk). (x, y) = Mitte. */
export function fairy(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-18" cy="-6" rx="16" ry="24" transform="rotate(-25 -18 -6)" fill="#e6f7ff" opacity=".9"/>
    <ellipse cx="18" cy="-6" rx="16" ry="24" transform="rotate(25 18 -6)" fill="#e6f7ff" opacity=".9"/>
    <path d="M-12 30 L0 -6 L12 30Z" fill="#b98cff"/>
    <circle cx="0" cy="-16" r="12" fill="#ffd9b8"/><path d="M-12 -18 Q-10 -32 0 -30 Q10 -32 12 -18 Q4 -24 0 -22 Q-4 -24 -12 -18Z" fill="#ffd23f"/>
    <circle cx="-4" cy="-15" r="1.8" fill="${INK}" stroke="none"/><circle cx="4" cy="-15" r="1.8" fill="${INK}" stroke="none"/>
    <path d="M10 6 L28 -12" stroke-width="3"/>${starAt(30, -14, 9)}
  </g>`;
}

/** Wo das Kind steht (vor dem Tor auf der Brücke) und wo die Edelstein-Kiste steht. */
const FIGURE_AT = { x: 800, y: 905 };
const FIGURE_AT_X = FIGURE_AT.x, FIGURE_AT_Y = FIGURE_AT.y;
const GEMS_AT = { x: 905, y: 905 };

function gemChest(n) {
  if (!n) return '';
  const shown = Math.min(n, 12);
  const gems = Array.from({ length: shown }, (_, k) => {
    const col = ['#ff6b8b', '#4aa3ff', '#5cc96b', '#ffd23f', '#b98cff'][k % 5];
    const x = GEMS_AT.x - 40 + (k % 4) * 26 + (Math.floor(k / 4) % 2) * 13, y = GEMS_AT.y - 60 - Math.floor(k / 4) * 14;
    return thingG('edelstein', x, y, .24, col);
  }).join('');
  return `<g class="gift gems" data-id="edelstein">
    <rect x="${GEMS_AT.x - 50}" y="${GEMS_AT.y - 54}" width="100" height="54" rx="8" fill="#c27a3e"/>
    <rect x="${GEMS_AT.x - 6}" y="${GEMS_AT.y - 54}" width="12" height="54" fill="#ffd23f"/>${gems}</g>`;
}

/**
 * Die ganze Burgansicht. owned: Geschenk-ids, die die Burg schon hat; growing: das Geschenk, das gerade wächst ({ id, stage }).
 * herd: die fertigen Tiere, die ersten drei sind draußen, die anderen im Stall (siehe herdOf in js/content/castle.js).
 * highlight: ein Geschenk, das gerade neu dazugekommen oder gewachsen ist (leuchtet auf).
 * Dinge mit einem Zuhause: Blumen, Kürbis und Pilz wachsen im Beet, Ball und Kissen liegen in Fips' Korb, Tiere wohnen im Stall.
 */
export function castleScene({ owned = {}, gems = 0, figure = 'ritter', highlight = null, order = [], growing = null, herd = [], gallery = null, galleryNew = false }) {
  // Gibt es die Galerie, steckt die Feder dort im Tintenfass (nicht mehr an der Burg).
  const ids = order.filter(id => owned[id] && ART[id] && !(gallery && id === 'feder'));
  const stage = id => (growing && growing.id === id ? growing.stage : 3);
  const inside = new Set(herd.slice(3));
  const hasStall = herd.length >= 3;
  const gift = id => {
    const cls = `gift g-${id}${id === highlight ? ' new' : ''}${ANIMALS[id] ? ' animal' : ''}${inside.has(id) ? ' inside' : ''}${stage(id) < 3 ? ' growing' : ''}`;
    const style = ANIMALS[id] && hasStall ? ` style="${toStall(id)}"` : '';
    return `<g class="${cls}" data-id="${id}"${style}>${ART[id]({ stage: stage(id) })}</g>`;
  };
  return `<svg class="castle-scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>${LOWER_HALF}</defs>
    ${sky()}<rect class="night-sky" width="1600" height="760" fill="#1d2550" opacity="0"/>${hills(720)}
    <g ${S}>
      <rect x="0" y="758" width="1600" height="242" fill="#7fd36b" stroke="none"/>
      ${tuft(520, 960)}${tuft(700, 850)}${tuft(1500, 820)}${tuft(980, 975)}
    </g>
    <g transform="translate(540 292) scale(1.3)">${castle()}</g>
    <g ${S}>
      <path d="M510 762 H1090 V798 Q800 810 510 798Z" fill="${WATER}"/>
      <path d="M540 780 q16 -8 32 0 M680 784 q16 -8 32 0 M880 784 q16 -8 32 0 M1030 780 q16 -8 32 0" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>
      <path d="M758 760 H842 L854 812 H746Z" fill="${WOOD}"/><path d="M754 778 H846 M750 796 H850" stroke="#7a4a28" stroke-width="4"/>
    </g>
    ${gallery ? galleryDoor(gallery, galleryNew) : ''}
    <g ${S}>${hasStall ? stallSvg() : ''}${ids.some(id => BED[id]) ? bedSvg() : ''}${ids.includes('ball') || ids.includes('kissen') ? basketBack() : ''}</g>
    <g ${S}>${ids.map(gift).join('')}${ids.includes('ball') || ids.includes('kissen') ? basketFront() : ''}${gemChest(gems)}</g>
    <g class="castle-figure"><g transform="translate(${FIGURE_AT.x - 45} ${FIGURE_AT.y - 150}) scale(.75)">${figureSvg(figure).replace('<svg ', '<svg width="120" height="200" ')}</g></g>
  </svg>`;
}

/**
 * Das Burgtor führt in die Galerie: Am Tor hängt das neueste Bild als kleines Schild (es leuchtet, wenn es neue Bilder gibt).
 * Die ganze Torbogen-Fläche ist antippbar.
 */
const galleryDoor = (d, isNew) => `<g class="gallery-door${isNew ? ' new' : ''}" ${S}>
  <path d="M748 760 V679 A52 52 0 0 1 852 679 V760Z" fill="#fff" opacity="0" stroke="none"/>
  <g class="door-sign"><rect x="766" y="680" width="68" height="50" rx="6" fill="#ffd23f" stroke-width="4"/><rect x="773" y="687" width="54" height="36" fill="#fff" stroke-width="2.5"/>
    <svg x="775" y="689" width="50" height="32" viewBox="0 0 400 260">${drawingPaths(d, 30)}</svg></g></g>`;

// Für halb angemalte Dinge: nur die untere Hälfte ist bunt.
const LOWER_HALF = '<clipPath id="lower-half" clipPathUnits="objectBoundingBox"><rect x="-.2" y=".5" width="1.4" height=".8"/></clipPath>';

/** Ein Geschenk allein (für die Vorschau in der Truhe); die Größe passt fitThumbs() an. stage: 1–3 (3 = fertig). */
export function giftArt(id, stage = 3) {
  if (id === 'edelstein') return thingG('edelstein', 50, 50, 1, '#ff6b8b');
  return ART[id] ? ART[id]({ stage, alone: true }) : '';
}

/**
 * Ein wachsendes Geschenk allein, mit festem Ausschnitt (so groß wie fertig – damit man sieht, wie es wächst).
 * Unsichtbar liegt das fertige Bild darunter: fitThumbs() richtet den Ausschnitt danach aus.
 */
export const growArt = (id, stage) => `<defs>${LOWER_HALF}</defs><g opacity="0">${giftArt(id, 3)}</g><g class="grow-now">${giftArt(id, stage)}</g>`;
