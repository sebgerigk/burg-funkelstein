// Einzelne Bilder für Buchstaben (Anlaut-Wort), Musikgarten (Silben, Reime, Anlaute) und „Was gehört nicht dazu?".
// Zeichenfläche 100 × 100; den Ausschnitt setzt fitThumbs() aus screens/castle.js.
// Einfach und eindeutig: Kinder benennen, was sie sehen.
import { INK } from '../engine/util.js';

const SKIN = '#ffd3a8';
const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/>`;

export const PICS = {
  banane: () => `<path d="M16 26 Q18 76 66 86 Q84 88 90 78 Q60 74 42 56 Q28 40 28 22Z" fill="#ffd23f"/><path d="M20 26 L24 14 L32 16 L28 26" fill="#8a5530"/>
    <path d="M28 40 Q40 66 70 78" fill="none" stroke="#e9b21f" stroke-width="3"/>`,
  fahne: () => `<path d="M26 94 V8" stroke-width="6"/><path d="M28 10 Q54 2 80 14 Q54 28 28 40Z" fill="#e8504f"/>`,
  geschenk: () => `<rect x="16" y="44" width="68" height="48" rx="3" fill="#4aa3ff"/><rect x="12" y="32" width="76" height="16" rx="3" fill="#6bb6ff"/>
    <path d="M50 32 V92" stroke="#ffd23f" stroke-width="10"/><path d="M50 32 Q30 10 26 24 Q24 34 50 32 Q76 34 74 24 Q70 10 50 32Z" fill="#ffd23f"/>`,
  loewe: () => `${Array.from({ length: 12 }, (_, k) => { const a = k * 30 * Math.PI / 180; return `<circle cx="${(50 + Math.cos(a) * 30).toFixed(1)}" cy="${(54 + Math.sin(a) * 30).toFixed(1)}" r="14" fill="#c9771f"/>`; }).join('')}
    <circle cx="50" cy="54" r="27" fill="#ffc94a"/><circle cx="30" cy="32" r="7" fill="#ffc94a"/><circle cx="70" cy="32" r="7" fill="#ffc94a"/>
    ${eye(41, 50)}${eye(59, 50)}<path d="M44 60 H56 L50 67Z" fill="#8a5530" stroke-width="3"/><path d="M50 67 Q44 74 38 70 M50 67 Q56 74 62 70" fill="none" stroke-width="3"/>`,
  mond: () => `<path d="M60 8 A42 42 0 1 0 60 92 A56 56 0 0 1 60 8Z" fill="#ffc93c"/>${eye(38, 44, 2.6)}<path d="M30 60 Q36 64 42 60" fill="none" stroke-width="3"/>`,
  // Vogelnest mit drei Eiern
  nest: () => `<ellipse cx="38" cy="50" rx="9" ry="11" fill="#bfe8ff"/><ellipse cx="52" cy="46" rx="9" ry="11" fill="#bfe8ff"/><ellipse cx="65" cy="51" rx="9" ry="11" fill="#bfe8ff"/>
    <path d="M10 54 Q12 86 50 88 Q88 86 90 54 Q70 62 50 62 Q30 62 10 54Z" fill="#a8683a"/>
    <path d="M16 62 Q50 74 84 62 M20 72 Q50 82 80 72 M30 60 L36 84 M50 62 V88 M70 60 L64 84" fill="none" stroke="#7a4a28" stroke-width="3"/>`,
  oma: () => `<circle cx="50" cy="18" r="11" fill="#d9d9e3"/><circle cx="50" cy="56" r="30" fill="${SKIN}"/>
    <path d="M20 54 Q18 24 50 24 Q82 24 80 54 Q70 36 50 36 Q30 36 20 54Z" fill="#d9d9e3"/>
    <circle cx="39" cy="56" r="8" fill="#fff" fill-opacity=".6"/><circle cx="61" cy="56" r="8" fill="#fff" fill-opacity=".6"/><path d="M47 56 H53" stroke-width="3"/>
    ${eye(39, 56, 2.4)}${eye(61, 56, 2.4)}<path d="M40 72 Q50 80 60 72" fill="none" stroke-width="3.5"/><circle cx="30" cy="68" r="4" fill="#ff9db0" stroke="none"/><circle cx="70" cy="68" r="4" fill="#ff9db0" stroke="none"/>`,
  sonne: () => `${Array.from({ length: 8 }, (_, k) => { const a = k * 45 * Math.PI / 180; return `<path d="M${(50 + Math.cos(a) * 30).toFixed(1)} ${(50 + Math.sin(a) * 30).toFixed(1)} L${(50 + Math.cos(a) * 44).toFixed(1)} ${(50 + Math.sin(a) * 44).toFixed(1)}" stroke="#f0b92a" stroke-width="7"/>`; }).join('')}
    <circle cx="50" cy="50" r="24" fill="#ffd23f"/>${eye(42, 46, 2.6)}${eye(58, 46, 2.6)}<path d="M42 58 Q50 64 58 58" fill="none" stroke-width="3"/>`,
  turm: () => `<path d="M28 94 V30 H36 V18 H46 V30 H54 V18 H64 V30 H72 V94Z" fill="#c8d2de"/><path d="M42 94 V76 Q50 66 58 76 V94" fill="#8a5530"/>
    <path d="M44 52 V44 Q50 38 56 44 V52Z" fill="#3d2b4a"/><path d="M28 30 H72" stroke-width="4"/>`,
  wal: () => `<path d="M8 60 Q14 30 52 32 Q82 34 86 54 L96 42 L96 74 L84 64 Q74 86 42 84 Q12 82 8 60Z" fill="#4aa3ff"/>
    <path d="M14 66 Q40 80 74 66" fill="none" stroke="#bfe8ff" stroke-width="5"/>${eye(28, 52)}<path d="M40 28 Q36 14 28 10 M40 28 Q44 14 52 10" fill="none" stroke="#7cc3e8" stroke-width="4"/>`,
  zebra: () => `<ellipse cx="46" cy="58" rx="30" ry="17" fill="#fff"/><path d="M26 74 V94 M38 74 V94 M56 74 V94 M66 72 V94" stroke-width="7"/>
    <path d="M70 52 L78 22 Q86 14 94 22 L92 36 L80 58Z" fill="#fff"/>
    <path d="M30 44 Q34 58 30 72 M42 42 Q46 58 42 74 M54 42 Q58 58 54 74 M76 32 L88 34 M74 42 L86 46" fill="none" stroke-width="5"/>
    <path d="M74 22 L80 10 L84 20" fill="#fff"/>${eye(86, 26, 2.4)}<path d="M16 54 Q8 58 10 70" fill="none" stroke-width="4"/>`,
  maus: () => `<path d="M10 74 Q8 48 42 44 Q70 42 88 70 Q62 82 10 74Z" fill="#c8d2de"/><circle cx="54" cy="40" r="13" fill="#c8d2de"/><circle cx="54" cy="40" r="7" fill="#ffb3c4" stroke="none"/>
    ${eye(70, 58, 2.6)}<circle cx="88" cy="70" r="3.5" fill="#ff8fab" stroke-width="2"/><path d="M10 72 Q-2 70 4 58 Q10 50 4 42" fill="none" stroke-width="4"/>`,
  haus: () => `<rect x="20" y="46" width="60" height="46" fill="#fff4dc"/><path d="M12 50 L50 14 L88 50Z" fill="#e8504f"/>
    <rect x="42" y="64" width="16" height="28" fill="#c27a3e"/><rect x="26" y="56" width="12" height="12" fill="#bfe8ff"/><rect x="62" y="56" width="12" height="12" fill="#bfe8ff"/>`,
  hose: () => `<path d="M26 12 H74 L82 92 H58 L50 42 L42 92 H18Z" fill="#4aa3ff"/><path d="M26 22 H74" stroke-width="4"/><path d="M50 22 V40" stroke-width="3"/>`,
  kanne: () => `<path d="M28 34 H72 Q80 60 72 88 H28 Q20 60 28 34Z" fill="#9ad3f5"/><path d="M72 46 Q92 44 90 62 Q88 76 72 78" fill="none" stroke-width="6"/>
    <path d="M28 46 L10 34 L14 30 L30 38" fill="#9ad3f5"/><rect x="34" y="26" width="32" height="10" rx="4" fill="#7cc3e8"/><circle cx="50" cy="22" r="5" fill="#7cc3e8"/>`,
  tanne: () => `<path d="M50 6 L26 38 H38 L18 64 H34 L14 86 H86 L66 64 H82 L62 38 H74Z" fill="#49a845"/><rect x="44" y="86" width="12" height="10" fill="#8a5530"/>`,
  tisch: () => `<rect x="8" y="38" width="84" height="12" rx="3" fill="#c27a3e"/><path d="M18 50 V92 M82 50 V92" stroke-width="8"/><path d="M18 50 V92 M82 50 V92" stroke="#c27a3e" stroke-width="3"/>`,
  fisch: () => `<path d="M14 50 Q40 20 70 50 Q40 80 14 50Z" fill="#ff9f43"/><path d="M68 50 L92 32 L88 50 L92 68Z" fill="#ff9f43"/>${eye(30, 46, 3)}
    <path d="M44 38 Q50 50 44 62" fill="none" stroke="#e07b1f" stroke-width="3"/>`,
  wurm: () => `<path d="M10 72 Q24 48 38 70 Q52 92 66 70 Q78 52 90 58" fill="none" stroke="${INK}" stroke-width="22"/><path d="M10 72 Q24 48 38 70 Q52 92 66 70 Q78 52 90 58" fill="none" stroke="#ff9db0" stroke-width="12"/>
    ${eye(88, 54, 2.6)}<path d="M84 64 Q88 66 92 63" fill="none" stroke-width="2.5"/>`,
  mund: () => `<path d="M10 50 Q30 30 50 42 Q70 30 90 50 Q70 78 50 76 Q30 78 10 50Z" fill="#e8504f"/><path d="M14 50 Q50 58 86 50" fill="none" stroke-width="4"/>`,
  kuchen: () => `<rect x="16" y="52" width="68" height="36" rx="4" fill="#f6d28b"/><path d="M16 66 H84" stroke="#ff9db0" stroke-width="6"/>
    <path d="M14 54 Q22 44 30 54 Q38 44 46 54 Q54 44 62 54 Q70 44 78 54 Q84 48 86 54 V50 Q86 42 50 42 Q14 42 14 50Z" fill="#fff"/>
    <rect x="46" y="22" width="8" height="20" fill="#9ad3f5"/><path d="M50 8 Q56 16 50 20 Q44 16 50 8Z" fill="#ffb02e" stroke-width="3"/><path d="M8 90 H92" stroke-width="5"/>`,
  ei: () => `<path d="M50 10 C30 10 22 50 22 62 C22 80 34 92 50 92 C66 92 78 80 78 62 C78 50 70 10 50 10Z" fill="#fff4dc"/><path d="M34 40 Q30 52 32 62" fill="none" stroke="#fff" stroke-width="5"/>`,

  // Neu für Buchstaben (D, U, G), Silben und Reime
  dino: () => `<path d="M14 78 Q16 52 40 50 Q56 48 64 34 Q70 18 84 20 Q96 24 92 36 Q88 44 78 44 Q72 60 66 74 Q60 86 44 84 Q26 84 14 78Z" fill="#7fd36b"/>
    <path d="M24 80 V92 M38 82 V94 M54 80 V92" stroke-width="7"/><path d="M14 78 Q4 76 2 68" fill="none" stroke-width="5"/>
    ${[[30, 50], [42, 47], [54, 42]].map(([x, y]) => `<path d="M${x - 5} ${y + 2} L${x} ${y - 8} L${x + 5} ${y + 2}Z" fill="#ff9f43" stroke-width="3"/>`).join('')}
    ${eye(84, 29, 2.6)}<path d="M84 38 Q88 40 92 37" fill="none" stroke-width="2.5"/>`,
  ufo: () => `<path d="M30 46 Q30 22 50 22 Q70 22 70 46Z" fill="#bfe8ff"/><ellipse cx="50" cy="54" rx="42" ry="14" fill="#b98cff"/>
    ${[22, 38, 54, 70].map(x => `<circle cx="${x + 4}" cy="56" r="4" fill="#ffd23f" stroke-width="2.5"/>`).join('')}<path d="M34 68 L26 84 M66 68 L74 84" stroke="#ffd23f" stroke-width="5"/>`,
  gabel: () => `<path d="M38 10 V38 M50 10 V38 M62 10 V38" stroke-width="6"/><path d="M34 34 H66 Q66 50 54 54 V90 H46 V54 Q34 50 34 34Z" fill="#c8d2de"/>`,
  elefant: () => `<path d="M20 76 Q14 40 46 34 Q74 30 84 52 Q90 66 82 78 L82 90 H70 V80 H40 V90 H28 V80Z" fill="#b8c2cf"/>
    <path d="M74 44 Q92 46 94 66 Q96 84 86 90" fill="none" stroke-width="12"/><path d="M74 44 Q92 46 94 66 Q96 84 86 90" fill="none" stroke="#b8c2cf" stroke-width="5"/>
    <path d="M56 36 Q44 30 40 46 Q42 62 58 60Z" fill="#9aa7b8"/>${eye(72, 48, 2.6)}<path d="M82 60 Q86 64 82 68" fill="none" stroke="#fff" stroke-width="4"/>`,
  krokodil: () => `<path d="M6 60 Q10 48 30 48 H70 Q82 44 94 50 L94 58 H70 Q60 72 30 70 Q10 70 6 60Z" fill="#5cbf54"/>
    <path d="M70 58 L74 62 L78 58 L82 62 L86 58 L90 62 L94 58" fill="#fff" stroke-width="2.5"/>
    ${[22, 34, 46, 58].map(x => `<path d="M${x - 5} 49 L${x} 41 L${x + 5} 49" fill="#3fa452" stroke-width="3"/>`).join('')}${eye(72, 46, 2.6)}
    <path d="M18 70 V78 M36 70 V80 M52 70 V78" stroke-width="6"/>`,
  giraffe: () => `<path d="M30 92 V64 M42 92 V66 M62 92 V66 M74 92 V64" stroke-width="7"/><path d="M24 66 Q24 50 44 50 H66 Q80 50 80 64 Q80 72 70 72 H34 Q24 72 24 66Z" fill="#ffd23f"/>
    <path d="M62 52 L70 14 Q74 6 82 10 Q90 14 86 22 L78 24 L72 54Z" fill="#ffd23f"/>
    ${[[36, 58], [50, 62], [64, 58], [74, 34], [72, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#c27a3e" stroke="none"/>`).join('')}
    <path d="M74 10 V4 M80 10 V4" stroke-width="3"/>${eye(80, 15, 2.2)}`,
  tomate: () => `<circle cx="50" cy="56" r="34" fill="#e8504f"/><path d="M50 24 L42 16 L48 26 L36 26 L48 30 L44 38 L52 30 L60 36 L56 28 L66 24 L54 24 L58 14Z" fill="#5cc96b" stroke-width="3"/>
    <path d="M30 46 Q28 56 32 64" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>`,
  ananas: () => `<path d="M50 30 L40 6 L50 18 L56 4 L58 20 L70 10 L62 30Z" fill="#5cc96b" stroke-width="3.5"/>
    <ellipse cx="50" cy="62" rx="24" ry="32" fill="#ffc93c"/><path d="M32 46 L68 82 M28 62 L58 92 M40 34 L72 66 M68 46 L32 82 M72 62 L42 92 M60 34 L28 66" stroke="#c98a1f" stroke-width="3"/>`,
  mandarine: () => `<circle cx="50" cy="56" r="34" fill="#ff9f43"/><path d="M50 22 Q54 14 62 12 Q70 18 60 24Z" fill="#5cc96b" stroke-width="3"/>
    ${[[38, 48], [56, 44], [64, 62], [44, 68], [52, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#d97a20" stroke="none"/>`).join('')}
    <path d="M30 44 Q28 54 32 62" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>`,
  schokolade: () => `<rect x="16" y="22" width="68" height="58" rx="4" fill="#7a4a28"/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${20 + c * 16}" y="${26 + r * 17}" width="12" height="13" rx="2" fill="#8f5a33" stroke-width="2"/>`).join('')).join('')}
    <path d="M60 80 L84 56 V80Z" fill="#e8e0d0" stroke-width="3"/><path d="M14 72 H86 V90 H14Z" fill="#e8504f"/>`,
  schmetterling: () => `<path d="M50 40 Q14 6 10 40 Q8 62 48 54Z" fill="#ff9f43"/><path d="M50 40 Q86 6 90 40 Q92 62 52 54Z" fill="#ff9f43"/>
    <path d="M48 56 Q18 64 24 88 Q38 92 48 62Z" fill="#ffd23f"/><path d="M52 56 Q82 64 76 88 Q62 92 52 62Z" fill="#ffd23f"/>
    <ellipse cx="50" cy="56" rx="5" ry="22" fill="#6b4630"/><path d="M48 36 Q42 22 36 18 M52 36 Q58 22 64 18" fill="none" stroke-width="3"/>
    <circle cx="28" cy="34" r="5" fill="#fff" stroke-width="2"/><circle cx="72" cy="34" r="5" fill="#fff" stroke-width="2"/>`,
  bohne: () => `<path d="M30 30 Q46 14 64 26 Q78 36 72 56 Q66 80 46 84 Q24 86 22 64 Q20 46 34 46 Q30 38 30 30Z" fill="#9c5a3c"/>
    <path d="M38 34 Q50 28 60 34" fill="none" stroke="#c98a6b" stroke-width="4"/>`,
  nase: () => `<path d="M50 14 Q46 50 30 66 Q24 76 36 80 Q44 82 50 76 Q56 82 64 80 Q76 76 70 66 Q54 50 50 14Z" fill="#ffd3a8"/>
    <ellipse cx="40" cy="72" rx="4" ry="3" fill="${INK}" stroke="none"/><ellipse cx="60" cy="72" rx="4" ry="3" fill="${INK}" stroke="none"/>`,
  schal: () => `<path d="M14 30 Q50 46 86 30 L86 44 Q50 60 14 44Z" fill="#e8504f"/><path d="M60 50 L66 92 L80 90 L74 46Z" fill="#e8504f"/>
    <path d="M24 38 V48 M40 42 V52 M56 44 V54 M72 40 V50" stroke="#fff" stroke-width="4"/><path d="M66 92 L64 98 M70 91 L69 98 M75 91 L76 98 M80 90 L82 96" stroke-width="3"/>`,
  tonne: () => `<path d="M24 20 H76 L72 90 H28Z" fill="#5cc96b"/><ellipse cx="50" cy="20" rx="27" ry="7" fill="#49a845"/>
    <path d="M26 44 H74 M27 66 H73" stroke="#3a8f36" stroke-width="4"/><path d="M40 12 Q50 4 60 12" fill="none" stroke-width="5"/>`,
  spiegel: () => `<ellipse cx="50" cy="44" rx="28" ry="34" fill="#c27a3e"/><ellipse cx="50" cy="44" rx="20" ry="26" fill="#d6f0ff"/>
    <path d="M38 30 L48 22 M38 42 L56 26" stroke="#fff" stroke-width="4"/><path d="M50 78 V92 M36 94 H64" stroke-width="7"/>`,
  tatze: () => `<path d="M26 60 Q24 34 50 34 Q76 34 74 60 Q72 84 50 84 Q28 84 26 60Z" fill="#ffb07a"/>
    <ellipse cx="50" cy="64" rx="13" ry="11" fill="#ff8fa3"/>${[[28, 36], [42, 24], [58, 24], [72, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="8" fill="#ff8fa3"/>`).join('')}`,
};
