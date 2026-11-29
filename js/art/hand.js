// Die Zeige-Hand: zeigt vor, wie eine Aufgabe geht (antippen oder ziehen), und zeigt bei der Hilfe hin.
// Eine einfache Handschuh-Hand mit ausgestrecktem Zeigefinger; die Fingerspitze liegt bei (30, 6).
import { INK } from '../engine/util.js';

export const handSvg = () => `<svg class="hand-svg" viewBox="0 0 100 120" aria-hidden="true">
  <g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M22 62 V14 Q22 4 31 4 Q40 4 40 14 V50 Q42 42 51 43 Q60 44 60 54 Q63 47 71 49 Q79 51 79 60 Q82 55 88 57 Q95 60 94 70 V88 Q94 112 70 114 H50 Q32 114 22 100 L8 80 Q3 72 9 67 Q16 62 22 70Z" fill="#fff"/>
    <path d="M40 50 V64 M60 54 V66 M79 60 V70" fill="none" stroke-width="4"/>
    <path d="M44 100 H74" fill="none" stroke="#e7dcf5" stroke-width="7"/>
  </g>
</svg>`;
