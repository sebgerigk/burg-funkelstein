# Burg Funkelstein – review kit

iPad learning game (web app, landscape, German) for children aged 3–4, built as a younger sibling of "Schatzinsel" (a pirate-themed app for 6–7-year-olds). No reading required, everything is spoken. Current state: live, but not yet tested with a real child.

## What is in this kit
- `screens/` – screenshots at iPad size 1024×768:
  - `00–08` overview screens: start, figure choice, kingdom map, the three places, the child's own castle (reward screen), parents' area, goodbye screen when the daily limit is reached.
  - `10–21` moments during play: counting question, box with tick button, treasure chest after a round, help glow after two mistakes, free drawing levels, name tracing, all picture stories, all tracing shapes and letters.
  - `stufeN-<place>-<n>-<station>.png` – every station at levels 1, 2 and 4 (level 1 and 2 = "Klein", about 3 years; level 3 and 4 = "Groß", about 4 years), right after Fips has given the instruction.
- `konzept.md` – the design document incl. change history (sections 11–15).
- `texts.json` – every sentence Fips can say (475). They are pre-recorded clips with the macOS voice "Anna (Premium)" at normal speed.

Source code (read-only for you): `/home/user/burg-funkelstein` – games in `js/games/`, content in `js/content/`, round logic in `js/screens/round.js`, levels in `js/engine/level.js`, styles in `css/app.css`.

## How a session works
1. Start → (first time) Fips the little dragon introduces himself, child taps one of four figures (Ritterin, Ritter, Prinzessin, Prinz), 3-sentence story about preparing a castle festival.
2. Kingdom map: own castle in the middle, Schreibturm, Schatzkammer, Zauberwald; Musikgarten is shown as a construction site (not built yet; tapping says "Hier wird noch gebaut").
3. A place shows its stations as big round picture buttons. Nothing is locked; glowing footprints point to the suggested next station.
4. A round = 5 tasks (Memory 3, Farben/Schatten 4). A pony walks along a path of flags towards a treasure chest at the top. Back button (small, top left) leaves without reward.
5. After the round: chest opens, child picks 1 of 3 gifts (flags, animals, plants) which appear in their castle; first visit of a place gives a special gift. Same station played > 3 times a day → only 1 gift + "Probier doch mal was anderes!". When everything is collected, gems.
6. Daily play limit default 15 min, then a goodbye screen (Fips goes to sleep). Parents' area behind a gate (multiplication 6–9 × 6–9).

## Help and feedback (no stars, no grades, no red marks)
- Each task is spoken by Fips; tapping Fips repeats it. In rounds the speech bubble is hidden (children can't read).
- Wrong answer: soft "hm" sound, item wiggles and fades a little, Fips: "Hm, schau noch mal!" (or similar). After the 2nd wrong answer the correct one glows and bounces ("Schau mal, hier!").
- Nothing happens for 10 s → Fips repeats the task; after 20 s → correct answer glows.
- 3 wrong taps within 2.5 s → 1.2 s calm pause, "Langsam! Schau mal genau."
- Correct: chime, sparkles, short praise ("Super!", "Genau!", …) or a specific confirmation ("Genau, vier!", "A wie Apfel!").

## Levels
Each station has 4 levels. Two easy rounds in a row (≤ 1 help) → one level up; two rounds with a lot of help → one level down. Parents can fix "Klein" (levels 1–2) or "Groß" (3–4); then it moves only within that band. Every child starts at level 1.

## Stations (details in konzept.md)
- **Schreibturm**: Drachenwege (lines/corners), Wellen und Zinnen, Formen malen (19 shapes/pictures), Buchstaben spuren (all capitals + Ä Ö Ü, with picture word where available), Mein Name (only if parents entered a name). Level 1: the child drags Fips along a wide road (can't go wrong). Level 2: child draws freely along a thin dotted line. Level 3: faint shadow only. Level 4: empty field, model shown beside. Drawings are scored on shape (all strokes covered, little ink off the template, stroke order ignored); scribbles/half letters are rejected; after 2 misses the dotted line returns.
- **Schatzkammer**: Edelsteine zählen (tap each, Fips counts, then "Wie viele?" pick from 3 cards), In die Schatulle (put N items into a 5/10 frame, then tap the tick; too many → tap to remove), Auf einen Blick (die face → card with same amount), Zahlen kennen (amount ↔ digit), Wo sind mehr? (two baskets; from level 2 also "gleich viele"), Einer kommt dazu (watch one come/go, how many now?). Ranges: Klein up to 5, Groß up to 10.
- **Zauberwald**: Farben sortieren (gems into chests), Was ist gleich? (find identical shield; distractors differ in exactly one feature), Schatten-Rätsel (drag picture to its silhouette), Memory (2–4 pairs), Was passt nicht? (odd one out), Fahnen-Muster (continue AB/AAB/ABC pattern), Was kommt zuerst? (order 2–3 pictures of an irreversible process).

## Known limits
- Built and tested only in desktop browsers at iPad size; not yet used by a real child or on a real iPad by the developer.
- Speech quality cannot be assessed from this kit (audio not included).
- Musikgarten (listening, animal sounds) not built yet.
