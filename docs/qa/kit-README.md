# Burg Funkelstein – review kit (round 2)

iPad learning game (web app, landscape, German) for children aged 3–5, a younger sibling of "Schatzinsel" (pirate app for 6–7-year-olds). No reading required, everything is spoken by Fips, a little dragon. Live, not yet tested with a real child.

**This is the second review.** In round 1 the same panel found many problems (`round1/paedagogik.md`, `round1/ux.md`, `round1/kita.md`). All findings were reworked; `umsetzung.md` lists every finding and what was done, and `konzept.md` section 16 describes the changes. Please (1) check whether the round-1 findings in your area are really fixed, and (2) look for new problems, including ones the rework introduced.

## What is in this kit
- `screens/` – screenshots at iPad size 1024×768:
  - `00–15` overview: start, age question for parents (first start only), figure choice (5 figures), map, the four places (Schatzkammer at Klein and at Groß), the castle with the drawing wall, Burgfest, night sky, parents' area (3 parts), goodbye screen at the daily limit.
  - `20–31` moments during play: answers locked while Fips speaks, ghost-hand demo on the first visit, holding the back button, counting question, help after two mistakes (Fips counts along, then the answer glows and a hand points), "Wo sind mehr?" at Groß with the seesaw introduced, the cloth in "Einer kommt dazu", one item too many in the box, drawing together after three misses, treasure chest before and after choosing.
  - `stufeN-<place>-<n>-<station>.png` – every station at levels 1, 3 and 4 (levels 1 and 2 = "Klein", about 3 years; levels 3 and 4 = "Groß", about 4–5 years), right after Fips has given the instruction. Stations that exist only at Groß have levels 3 and 4 only.
- `konzept.md` – design document incl. change history (section 16 = this rework).
- `umsetzung.md` – every round-1 finding and its fix.
- `texts.json` – every sentence Fips can say (818). All are pre-recorded clips (macOS voice "Anna (Premium)", normal speed).
- `round1/` – the three round-1 reports.

Source code (read-only for you): `/home/user/burg-funkelstein`. Games in `js/games/` (`zaehlen.js`, `spuren.js`, `wald.js`, `musik.js`), content in `js/content/`, round logic in `js/screens/round.js`, levels in `js/engine/level.js`, styles in `css/app.css`. Content checks: `node tools/audit.mjs`, `node tools/drawcheck.mjs`.

**Playing it yourself:** the game runs at http://localhost:8140 (Playwright and Chromium are installed; `require('playwright')` works, `chromium.launch()` needs no options). Use viewport 1024×768. Headless Chromium has no speech: stub `speechSynthesis` (see `tools/mechanics.cjs`) or answers stay locked until a 15-second safety timeout. With `window.__test = true` set before the page loads (addInitScript), `window.__go(name, params)` switches screens (e.g. `__go('round', {place: 'zahl', idx: 3})`) and `window.__t` is the current task. `tools/playthrough.cjs` and `tools/mechanics.cjs` show how. Do not edit any file in the repository.

## How a session works
1. Start → first start only: a card asks the parents for the child's age (3 / 4 / 5); this sets the starting level of every station (3 → level 1, 4 → level 3, 5 → level 4). Fips introduces himself, the child picks one of five figures (Ritterin, Ritter, Prinzessin, Prinz, Burgkind), a short story about preparing a Burgfest.
2. Map: own castle in the middle, Schreibturm, Schatzkammer, Musikgarten, Zauberwald. A waving flag marks the suggested place.
3. A place shows its stations as round picture buttons. Nothing is locked; glowing footprints from the building lead to the suggested station (a station that recently needed a lot of help is suggested first).
4. A round = 5 tasks (Memory 3, Farben/Schatten 4). A pony walks along flags to a chest. Leaving needs the back button held for 1.5 s (a ring fills).
5. After the round: chest opens, child picks 1 of 3 gifts for the castle (first visit of a place: a special gift). Fips: "Zur Burg, noch mal oder weiter?"; after 8 s it goes to the castle by itself. Leaving after at least 2 solved tasks leaves a gem in the castle. Shapes the child drew hang on the castle's drawing wall. At 8, 16, 24, 32 gifts there is a Burgfest.
6. Daily play limit (default 15 min), then a goodbye screen; after a round the child may still see the castle for 20 s. Parents' area behind a gate (multiplication 6–9 × 6–9).

## Help and feedback
- Each instruction is spoken; while Fips speaks, taps are not judged (the item only wiggles). Tapping Fips repeats the instruction. No speech bubbles in the child area.
- Wrong: soft sound, item wiggles, "Hm, schau noch mal!" (or number-specific: "Das sind zwei. Wir brauchen vier."; "Fast!" only if one off).
- After the 2nd mistake: Fips first teaches (counts along, lays items in rows, reads the pattern, plays the bells again, removes the cloth), then the answer glows and a hand points at it. After help, a quiet "Ja, da ist es." instead of praise.
- 10 s without progress: Fips repeats; 20 s: answer glows with the hand (drag tasks: the hand shows the whole gesture). Idle help does not count as "hard".
- First visit of a station: a ghost hand demonstrates the gesture on the first task.

## Levels
4 levels per station. Up one level after two rounds in a row with at least 4 of 5 tasks right on the first try without help; down one level after two rounds where half the tasks needed help (an abandoned round with 2+ mistakes counts as such). Schreibturm level 1 rounds end with a level-2 trial task; only if it succeeds without help can the level go up. Parents can fix "Klein" (levels 1–2) or "Groß" (3–4).

## Stations (details in konzept.md §16)
- **Schreibturm**: Drachenwege, Wellen und Zinnen, Formen malen, Buchstaben (Groß only), Mein Name (if parents entered a name). Level 1: drag Fips along a wide road. Level 2: draw along a dotted line (tolerance about 9 mm). Level 3: faint shadow (about 7 mm). Level 4: shapes freely beside a large model; paths and letters with a faint shadow. Start-point check at levels 2–3 ("Fang am Punkt an!"). After 3 misses Fips draws it together with the child. Letters are spoken by sound via a picture word ("So fängt Mond an!"), never by name.
- **Schatzkammer**: Edelsteine zählen, In die Kiste, Auf einen Blick, Wo sind mehr?, Groß und klein, Formen erkennen, Einer kommt dazu, Zahlen kennen (Groß), Turmtreppe (Groß, numbers to 20).
- **Musikgarten** (new): Silben trommeln, Reime, Wie fängt es an? (initial sounds via "Was fängt so an wie Mond?"), Glocken-Echo.
- **Zauberwald**: Farben sortieren (L3 colour words, L4 colour and shape), Was ist gleich?, Schatten-Rätsel, Memory (3–8 pairs), Was gehört nicht dazu?, Fahnen-Muster, Was kommt zuerst?, Auf, unter, neben (new).

## Known limits
- Tested only in desktop browsers at iPad size (automated: all 30 stations × all levels played through); not yet with a real child or on a real iPad.
- Speech quality cannot be judged from this kit (audio not included); the sentences are in `texts.json`.
