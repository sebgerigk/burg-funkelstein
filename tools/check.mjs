// Schnelle Prüfung vor dem Einchecken:  node tools/check.mjs
// - Ist assets/audio/texts.json aktuell (sonst: node tools/list-texts.mjs)?
// - Stehen alle Dateien im Service Worker (sonst fehlen sie offline)?
// - Sind alle Sätze kurz genug (höchstens acht Wörter je Satz)?
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { texts } from './list-texts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let problems = 0;
const fail = msg => { problems++; console.log('✗ ' + msg); };

const saved = JSON.parse(readFileSync(join(ROOT, 'assets/audio/texts.json'), 'utf8'));
const now = texts();
if (JSON.stringify(saved) !== JSON.stringify(now)) fail('assets/audio/texts.json ist veraltet – bitte `node tools/list-texts.mjs` ausführen.');
const { sayForms } = await import('../js/content/texts.js');
let savedSay = {};
try { savedSay = JSON.parse(readFileSync(join(ROOT, 'assets/audio/say.json'), 'utf8')); } catch { /* fehlt */ }
if (JSON.stringify(savedSay) !== JSON.stringify(sayForms())) fail('assets/audio/say.json ist veraltet – bitte `node tools/list-texts.mjs` ausführen.');
// Ein Clip darf mehrere kurze Sätze enthalten – jeder einzelne höchstens acht Wörter.
const long = now.filter(t => t.split(/(?<=[.!?])\s+/).some(s => s.split(/\s+/).length > 8));
if (long.length) fail('Sätze mit mehr als acht Wörtern: ' + long.join(' | '));

const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
const walk = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of [...walk(join(ROOT, 'js')), join(ROOT, 'css/app.css')]) {
  const rel = relative(ROOT, f);
  if (!sw.includes(`'${rel}'`)) fail(`${rel} fehlt in sw.js (CORE) – und CACHE hochzählen.`);
}
// Was erscheint, wenn Fips fertig gefragt hat: dieselbe Liste in js/engine/util.js (ASK_HIDDEN) und css/app.css (.task.asking).
{
  const util = readFileSync(join(ROOT, 'js/engine/util.js'), 'utf8').match(/ASK_HIDDEN = '([^']+)'/);
  const css = readFileSync(join(ROOT, 'css/app.css'), 'utf8').match(/\.task\.asking :is\(([^)]+)\)/);
  const set = s => (s ? s[1].split(',').map(x => x.trim()).sort().join(',') : '');
  if (!util || !css || set(util) !== set(css)) fail('ASK_HIDDEN (js/engine/util.js) und .task.asking (css/app.css) nennen nicht dieselben Dinge.');
}
// Trommel-Echo: Das Muster zählt, nicht Tempo und Genauigkeit (js/games/musik.js, rhythmOk).
{
  const { rhythmOk } = await import('../js/games/musik.js');
  const cases = [
    [[1, 1], [400, 900], 0, true, 'Stufe 1: nur die Zahl der Schläge'],
    [[1, 1], [400, 900], 1, false, 'gleichmäßig verlangt, sehr ungleich getrommelt'],
    [[1, 1, 1], [700, 640, 760], 1, true, 'gleichmäßig, etwas wackelig'],
    [[2, 1], [1300, 600], 1, true, 'lang – kurz'],
    [[2, 1], [650, 700], 1, false, 'lang – kurz verlangt, gleich getrommelt'],
    [[1, 0.5, 0.5], [620, 330, 290], 2, true, 'ta ti-ti'],
    [[1, 0.5, 0.5], [1200, 610, 640], 2, true, 'ta ti-ti, viel langsamer'],
    [[1, 0.5, 0.5], [600, 600, 300], 2, false, 'ta ta ti statt ta ti-ti'],
    [[0.5, 0.5, 1], [420, 380, 520], 2, true, 'ti-ti ta, knapp unterschieden'],
    [[0.5, 0.5, 1], [450, 470, 480], 2, false, 'ti-ti ta, alles gleich'],
    [[1, 1, 1], [500, 500], 2, false, 'ein Schlag zu wenig'],
  ];
  const bad = cases.filter(([g, got, step, want]) => rhythmOk(g, got, step) !== want);
  if (bad.length) fail('Trommel-Echo bewertet falsch: ' + bad.map(c => c[4]).join(' | '));
}
// Sprach-Clips: Fehlt einer, spricht das Gerät mit seiner eigenen Stimme – dann hört das Kind zwei Stimmen.
// Mit --release (vor jedem Veröffentlichen auf main) ist das ein Fehler, sonst nur ein Hinweis.
const clips = JSON.parse(readFileSync(join(ROOT, 'assets/audio/index.json'), 'utf8'));
const noClip = now.filter(t => !clips[t]);
if (noClip.length && process.argv.includes('--release')) fail(`${noClip.length} Sätze ohne Sprach-Clip – erst auf dem Mac \`python3 tools/gen-audio.py\` ausführen. Z. B.: ${noClip.slice(0, 3).join(' | ')}`);
else if (noClip.length) console.log(`Hinweis: ${noClip.length} Sätze ohne Sprach-Clip (vor dem Veröffentlichen erzeugen).`);

// Inhalte: genug Abwechslung und nicht zu leicht (tools/audit.mjs), freies Malen wird richtig bewertet (tools/drawcheck.mjs)
const { spawnSync } = await import('node:child_process');
const audit = spawnSync(process.execPath, [join(ROOT, 'tools/audit.mjs')], { encoding: 'utf8' });
if (audit.status !== 0) fail('Inhalte zu dünn oder zu leicht:\n' + audit.stdout);
const dc = spawnSync(process.execPath, [join(ROOT, 'tools/drawcheck.mjs')], { encoding: 'utf8' });
if (dc.status !== 0) fail('Bewertung beim Malen unzuverlässig:\n' + dc.stdout);
console.log(problems ? `${problems} Problem(e).` : `Alles in Ordnung (${now.length} Sätze).`);
process.exit(problems ? 1 : 0);
