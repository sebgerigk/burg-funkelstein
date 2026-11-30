# Burg Funkelstein – UX / interaction review, round 2 (children 3–5)

Reviewer: UI/UX engineering (children's touch apps). This is my second review of the app. Round 1 is in `round1/ux.md`.

**Basis**
- The kit: `umsetzung.md`, `konzept.md` §16, `texts.json` and the screenshots in `screens/`.
- The source in `/home/user/burg-funkelstein`, read only.
- Probes of the live build at http://localhost:8140 with Playwright/Chromium:
  - every station at levels 1, 3 and 4 at 1024×768
  - levels 1 and 4 again at 1180×820
  - the overview screens at both sizes, and once with `prefers-reduced-motion: reduce` emulated

**Method**
- **Real speech timing.** I measured all 818 recorded clips with `ffprobe`. My speech stub ends each sentence after its **real clip length**, so the answer locks, idle timers and auto-advance run as they would on the device.
- **Multi-touch and long-press** were sent as real touch events through the Chrome DevTools Protocol.
- **Scripts** are in `qa-kit2/probe/`:
  - `stations.cjs`: lock timeline, first-visit hand, target sizes and gaps for every station and level
  - `chrome.cjs`: back button, pony, early and wild taps, chest
  - `draw.cjs`: road, tolerance in mm, partial stroke, palm plus finger
  - `musik.cjs`: bell and drum timelines
  - `hand0.cjs`: hand demo in the corner
  - `raum.cjs`: "neben"
  - `ink.cjs`: ink colours
  - `misc.cjs`: idle, two-finger tap, Fips taps
  - `holdtouch*.cjs`: touch hold
  - `limit.cjs`: daily limit and parents' area
  - `screens.cjs`: overview screens and animations
  - `perf.cjs`: frame times at 4× CPU throttle
- **Screenshots** are in `reports/ux-shots/`.

**Conversions:** 132 css px per inch, so 1 mm ≈ 5.2 px and 1 px ≈ 0.19 mm.

---

## 1. Verdict

The rework is real. The four round-1 blockers now work in the browser:
- **Taps during the instruction are no longer judged.** They only wiggle the item.
- **Leaving needs a 1.5 s hold with a filling ring.** The pony now whinnies when tapped.
- **The level-1 writing road answers a wrong touch** with "Fang bei mir an!", then a glow and a dragging hand.
- **Level 2 accepts strokes up to 7 mm off the line.**

20 of 25 round-1 findings are fixed and 5 are partly fixed. The weak spot is the new layer added on top:
- **The first-visit demo hand taps the back button** in "Einer kommt dazu" (every level) and "Turmtreppe" L3.
- **A correct "neben den Tisch" is scored as wrong** when the child puts the item on the right side of the table.
- **A resting palm turns a perfect line into a rejected fan.**
- **The child's own ink is almost invisible** for Ei, Haus and Turm.
- **The drum demo shows four beats for a one-syllable word.**

None of these is a dead end, but each teaches the wrong thing or calls the child wrong when they were right. I would fix the six Major items before the first test with children.

---

## 2. Round-1 findings

Summary: **20 fixed, 5 partly fixed, 0 not fixed.**

| # | Round-1 finding | Status | Evidence (round 2) | What is still missing |
|---|---|---|---|---|
| 1 | Back button 3 mm from the pony; one tap leaves; leaving the chest screen loses the gift | **fixed** | `round.js:80-92`, `css/app.css:172,181-184`. `chrome.cjs` results: a short tap stays; a 1.0 s hold stays; a hold with the mouse sliding off cancels (the button shakes); a 1.65 s hold leaves. With touch, a hold with 0–60 px finger drift also leaves after 1.5 s. The pony's left edge is now 111 px (21.4 mm) right of the button (measured with `early.cjs`). A pony tap gives a whinny and hop and the round continues. The back button is hidden on the chest screen (`round.js:330`). The button is still 51 px = 9.8 mm, which is acceptable with a hold. | On touch the hold "overshoots" to the map (new #7). |
| 2 | Answers judged while Fips is still speaking | **fixed** | `round.js:94-118`. A tap 0.3 s into the instruction gets `.nudge` and is neither `.tried` nor `.solved`; the task unlocks when the clip ends. Follow-up prompts, read-alouds and help teaching are locked too. Measured locks with real clip lengths: 1.2–3 s on most stations; 5.3–5.8 s for "In die Kiste" task 1, "Wo sind mehr?" at Groß task 1 and "Silben trommeln" L1; 5.5–6.9 s for "Glocken-Echo"; **7.3 s for "Fahnen-Muster" L1**. | The 10 s idle repeat is not locked (new #10). There is no visible lock state, and tapping Fips keeps the task locked (new #11). |
| 3 | Schreibturm L1: dead end, no feedback, idle timer reset by every touch | **fixed** | `spuren.js:239-245,261-263,301`. In `draw.cjs`, tapping the apple every 4 s gives "Fang bei mir an!" on the first tap. The second tap brings "Schau mal, hier!", the glowing Fips head and the hand dragging along the road (`ux-shots/road-after-goal-taps.png`). Idle is reset only when the token actually moves. | — |
| 4 | Jump from un-failable L1 to strict L2 | **fixed** | `drawing.js:135-145`. The scoring ran in the page with the real templates (line, wave, circle), 20 strokes per offset with 3 mm wobble. **L2 (tolerance 8.5 mm): 100 % accepted up to 7 mm off, 20–65 % at 8 mm, 0 % at 9 mm.** L3: 100 % up to 5 mm, 70–95 % at 6 mm. L4: 100 % up to 4 mm, 0 % at 5 mm. L1 rounds end with an L2 trial, and promotion needs it solved without help (`spuren.js:98-102`, `round.js:322`). After three misses Fips draws it together with the child (`spuren.js:431-464`). | A partial stroke gets no feedback (new #9). Multi-touch breaks scoring (new #3). |
| 5 | "=" as the "equal" answer | **fixed** | The answer is a seesaw card (`zaehlen.js:521`, `screens/26`). On the first equal task it pulses and Fips says "Gleich viele? Dann tipp hier!" (`zaehlen.js:157,525`). Klein never offers it. | — |
| 6 | Counted objects (crowns, gems) in the room | **fixed** | The banners carry a key; there are no coins or gems in the room (`screens/20`, `26`). | — |
| 7 | Translucent shadow slots | **fixed** | Opaque cream (`css/app.css:641`, `screens/21`). | — |
| 8 | "Was kommt zuerst?" dealt in order | **fixed** | Never dealt in order (`wald.js:154`, audit rule). L1 asks for the first of three pictures. | Side effect: at L1 the correct card is **never** leftmost, so it is always card 2 or 3 (`wald.js:154`). Only exclude the fully sorted order. |
| 9 | Slots look draggable, only tap works | **fixed** | Muster and Ablauf accept tap or drag (`wald.js:391,439`). The slots have footprints and no digits. | A card dropped on the 3rd slot jumps to the next free one (`wald.js:430`). Harmless. |
| 10 | "Fertig?" reveals the count; ✓ symbol | **fixed** | No cue when the count is reached. The button shows a box with a lid (`zaehlen.js:379-381`). It is explained once in task 1 ("Fertig? Dann tipp auf den grünen Knopf!"). | The help text is wrong with an empty box (new #14). |
| 11 | No demonstration on first contact | **partly** | The ghost hand runs on the first task of each station's first visit (`round.js:301-311`) and is correctly placed on 23 of 26 stations (`stations.cjs`). It fails in "Einer kommt dazu" (all levels, both viewports) and "Turmtreppe" L3, where it taps at (0, 0) on the back button. In "Silben trommeln" it taps 4× against Fips's demo. On tap tasks it taps the correct answer. | New #1, #5, #13. |
| 12 | Chest: three unexplained buttons | **fixed** | The castle button pulses green. Fips says "Zur Burg, noch mal oder weiter?" while the buttons blink in turn. "Weiter" shows footprints. Buttons are 119–120 px (23 mm) with a 39 px gap; gift cards are 177 px (34 mm). After the pick the app went to the castle by itself after 13.2 s (`ux-shots/chest-actions.png`). | No help before a gift is picked (new #12). |
| 13 | Daily limit replaces the new gift with "Ich bin müde" | **fixed** | `limit.cjs`, with the time already up when the gift is picked: auto-advance to the castle (13.4 s), the castle stays **19.9 s**, then the goodbye screen (`ux-shots/limit-pause.png`). "Noch mal" or the castle's back button go straight to the goodbye screen. | — |
| 14 | Speech bubbles cover targets and footprints | **fixed** | `.bubble { display: none !important }` (`css/app.css:166`). The footprints start at the building (`place.js:129-137`). | — |
| 15 | No suggestion on the map; construction site | **fixed** | One waving flag on the map (`screens.cjs`: `flag: 1`). Unbuilt places are hidden (`map.js:194`). | The flag keeps waving under reduced motion (new #15). |
| 16 | Interactive items closer than 40 px | **partly** | Answer cards now have a 38–40 px gap (`css/app.css:220`; the Farbwort gems 34 px). Still close, edge to edge at 1024×768 (`stations.cjs`): **counting items in "Edelsteine zählen" L3 1–18 px (0.2–3.5 mm), L4 21 px (0.2 mm at 1180×820)**; the pile in "In die Kiste" 8–18 px (1.5–3.5 mm); the Farben rows 24 px apart; Memory 23–30 px; "Was gehört nicht dazu?" L3/L4 26–27 px. | Apply the rule to scattered items: `positions()` `minDist` (`zaehlen.js:185,221,266`), the vertical gap of `.gem-rows` (`css/app.css:636`), the Memory gap and `.odd-wrap`. |
| 17 | Similar station icons, "+" | **fixed** | Every station has its own icon, with no "+" (`ux-shots/place-zahl-1024.png`). | — |
| 18 | Pale horseshoe, thin trail, faint help glow | **fixed** | Bronze horseshoe; the trail road is 2.6 vmin (20 px); the help glow now comes with a pointing hand. | — |
| 19 | Egg road outside the card; small, faint L4 model | **partly** | All L1 roads stay inside the card. At L4 the model is first shown big in the field, then beside it (`spuren.js:313-332,376-380`). **But the model uses the shape's fill colour:** the moon is pale yellow on cream (`screens/stufe4-schreib-3`, about 1.3:1 contrast). | New #4. |
| 20 | Reduced motion barely covered | **partly** | `screens.cjs` with reduced motion emulated: the title goes from 16 infinite animations to 0, the Burgfest from 97 running animations to 7, the footprints stop, and the round has 0 animations while waiting (background paused). **But the map flag still waves forever:** the reduced-motion rule targets `.map-flag` (`css/app.css:712`) while the animation sits on `.map-flag-cloth` (`css/app.css:565`). | New #15. |
| 21 | Idle help pushes the level down | **fixed** | Idle help sets `idleHelp`, which is not "hard" (`round.js:138,246,275`). The timer starts after the instruction. Measured: repeat at 10.0 s, glow plus hand at 20.5 s. | — |
| 22 | App plays with the iPad muted; no sound settings | **partly** | The parents' area has Leise/Normal/Laut, Geräusche on/off and "Auch bei Stummschaltung spielen" (`limit.cjs`). **The default is `ignoreMute: true`** (`storage.js:62`, `audio.js:60`), so out of the box the app still plays when the iPad is muted. | Default to `false`, or add the question to the first-start parents' card. |
| 23 | Cake like a pizza, gift box changes colour, white snowman, apples above the basket | **fixed** | The apples sit in the basket (`screens/26`). The sequence art is redrawn (`screens/stufe1-wald-7`). | — |
| 24 | Figures too similar | **fixed** | Braid, colours, skin tones, Burgkind (`screens/02`, `09`). | — |
| 25 | Too-easy content visible | **fixed** | Zahlen kennen L4 range is 4–10 (`zaehlen.js:21`). At Groß a cloth covers the box (`tools/mechanics.cjs`). | — |

---

## 3. New findings (sorted by severity)

No Critical findings: nothing leaves a child stuck. **6 Major, 10 Minor.**

| # | Severity | Screen / station | Evidence | Impact on a 3–5-year-old | Concrete fix |
|---|---|---|---|---|---|
| 1 | **Major** | First-visit ghost hand – "Einer kommt dazu" (L1, L3, L4) and "Turmtreppe" L3 | `round.js:302-310` starts the demo 300 ms after the instruction on `task.demo` or `task.answer`. In these stations the answer card is still inside `.choices[hidden]`. It only appears after the "comes in" animation (`zaehlen.js:446`) or after Fips reads the stairs (`zaehlen.js:558,563-569`). `centre()` of a hidden node is (0, 0). Measured: the hand sits at `left:0; top:0` (rect −23/−4, 77×92 px) and presses twice, **right on the back button**, while Fips counts the stairs (`ux-shots/firstvisit-treppe-hand-topleft.png`, `firstvisit-dazu-hand-topleft.png`). Reproduced at 1024×768 and 1180×820. | The only demonstration these stations ever give says "tap the arrow in the corner". Hold-to-leave saves the round, but the child copies the hand, presses the back button (it shakes), and never sees the real gesture. | Run the demo only on a visible target (`node.getClientRects().length && !node.closest('[hidden]')`), and start it where the station reveals the choices (`choices.hidden = false`). Add a guard in `runDemo`/`pointAt` that never places the hand inside the header. |
| 2 | **Major** | Auf, unter, neben (Groß, L3/L4) – "neben" | Zones (`css/app.css:661-664`): "neben" is only the strip **left** of the table (1–23 %). The 9 % strip right of the table belongs to no zone, and `pickAndPlace` gives the nearest target 6 vmin (46 px) of slack (`drag.js:35-38`). Probe `raum.cjs`, "Leg den Apfel neben den Tisch!": dropping the apple on the floor right next to the right table leg (x = 623 px; table leg ≈ 575, box from 654) was **scored as "in" → wrong, "Schau genau hin!"** (3 of 3 runs; `ux-shots/raum-neben-right-side.png`). The apple starts on the right, so that is the natural side to put it. | A child who understood "neben" is told it is wrong. Two such taps bring help and count as "hard". This teaches the opposite of the concept being practised. | Accept "neben" on **both** sides of the table: a second zone between table and box, or a geometric test (outside the table's x-range, at floor height, not inside the box). Use an exact hit test for "in" (no slack beyond the box opening). |
| 3 | **Major** | Schreibturm, every drawing level (L2–L4 and the L1 trial) – palm or second finger | `spuren.js:482-506` keeps one `cur` stroke for **all** pointers: a second `pointerdown` starts a new path, and every pointer's `pointermove` is appended to it. Probe (CDP touch): a palm resting at the card edge with ±3 px jitter, plus a finger drawing the **exact** dotted line, gives a purple fan between palm and finger and "Noch mal gucken!" (`ux-shots/draw-palm-plus-finger.png`). The same line with one finger is accepted. Road mode (`spuren.js:293-296`) ends the drag on any finger's `pointerup`. | 3–4-year-olds rest the other hand, or the side of the drawing hand, on the screen all the time. Correct drawings get "wrong", and after three misses Fips "draws it together" (counted as help, so the level drifts down). The classic "but I did it right!" moment. | Keep one `pointerId` per stroke and ignore other pointers while it is down (or accept only `e.isPrimary`). Drop touches with a very large `width`/`height`. Do the same in `pickAndPlace` and the Kiste drag. |
| 4 | **Major** | Formen malen (L2–L4), Bilderwand – ink colour | `spuren.js:128-132` draws the child's ink, the guide and the L4 model in the shape's **fill colour**. Contrast on the paper (#fffdf7): **Ei #fff4dc 1.07:1, Haus/Turm #f3e6cc 1.21:1, Mond #ffe27a 1.26:1**, Kreis/Sonne #ffd23f 1.42:1 (the purple used for paths is 3.97:1). Screenshot `ux-shots/ink-haus-L3.png`: the child's stroke is a barely visible beige smear next to the lavender guide. The same colour goes to the castle's Bilderwand (`castle.js:37`). | The child cannot see what they just drew, so they can't correct, continue or be proud of it. The egg is a Klein shape (3-year-olds), and their egg on the wall would be nearly white on white. | Use one high-contrast ink for drawing (e.g. the app's violet or ink colour, ≥ 3:1) and show the fill colour only in the "done" reveal. Use the same ink on the Bilderwand. |
| 5 | **Major** | Silben trommeln – first visit | `round.js:205` taps twice per repetition, with two repetitions, so 4 presses. At L1 Fips plays his own drum demo at the same time (`musik.js:113-117`). `musik.cjs`, word "Mond" (1 syllable): the hand presses at 3.1, 3.9, 5.0 and 5.8 s, and Fips drums once at 3.2 s. | The station is about "one beat per syllable". The first thing the child sees is four beats for one syllable, at the same time as Fips's single beat. | Skip the generic ghost hand where the station has its own model (Silben, Glocken-Echo), or let the hand tap exactly `n` times after Fips. |
| 6 | **Major** | First start – age card and starting level | `title.js:39-57`: the "Für Eltern" card appears right after the child presses the big play button. It has **three big gold game buttons and no gate** (`screens/01`). `level.js:15`: age 5 starts every station at **L4**: Memory with 8 pairs and no preview, Turmtreppe to 20, free drawing beside a model, Farbe × Form. A station only drops after **two "hard" rounds of that station** (`level.js:65`), and there are 26 stations. | A child who taps "5 Jahre" (or a 5-year-old who is not there yet) meets the hardest version of every station. That can mean up to ~50 frustrating rounds before everything has adapted. | Put the age question behind the parents' gate (or make it a plain parents' form). Start age 5 at L3, the bottom of Groß. On a station's first visit, drop after one hard round. |
| 7 | Minor | All rounds – hold-to-leave with touch | The hold completes after 1.5 s **while the finger is still down** (`round.js:86`). The screen changes, and lifting the finger sends a click to the element now under it: the place screen's back button at the same spot. `holdtouch2.cjs`: `1528 ms screen-place → 1741 ms screen-map`. Reproduced with 0 and 8 px finger drift; with more drift the click is cancelled. | The parent or child who holds "back" lands on the **map** instead of the station overview, and has to walk back in. | Navigate on `pointerup` after the ring is full (or swallow the next `click` for 400 ms after a hold), or move the place screen's back button. |
| 8 | Minor | Glocken-Echo – second mistake | `musik.js:229-234` replays the tune after every wrong bell. On the 2nd mistake `showAnswer` → `teach` (`round.js:143-144`) plays it again. `musik.cjs`: every bell of the tune sounds **twice, ~55 ms apart** (ring events at 16269/16324 and 16970/17024 ms). The two loops then race to set `busy = false`. | The model tune turns muddy exactly when the child needs the clearest model. | Don't replay in the wrong handler once `wrongs ≥ 2` (the help will), or give `play()` a cancel token. |
| 9 | Minor | Schreibturm L2–L4 – partial stroke | `spuren.js:416-428`: a stroke that is neither good enough nor clearly off just calls `api.progress()`. Probe: 55 % of the line drawn, then lifted, gives no sound, no speech and no change for 4 s; the stroke stays (`ux-shots/draw-partial-stroke-silence.png`, `ink-kreis-L2.png`). Fips only repeats the instruction after 10 s. | Lifting mid-line is the norm at 3–4. The child can't tell "done", "wrong" or "keep going". | After a partial stroke, a short "Weiter!" and a pulsing dot where the covered part ends (`moveDot` already exists). |
| 10 | Minor | All rounds – idle repeat | `round.js:130`: the 10 s idle repeat calls `fips.say(task.prompt)` **without** `listen()`. `misc.cjs`: a tap 0.4 s into the idle repeat was judged ("Schau genau hin!") and cut Fips off. | The round-1 problem survives in one place: the slow child, the one idle help is meant for, gets judged mid-sentence. | `listen(fips.say(task.prompt))`. |
| 11 | Minor | All rounds – visible lock state | No CSS for `.task-area.listening`: locked and free cards look identical (`screens/20`). Locks of up to 7.3 s (Muster L1) and 6.9 s (Echo L4). Tapping Fips restarts the instruction **and** the lock: 6 Fips taps 1.5 s apart kept the task locked for 9.4 s (`misc.cjs`). | A child who knows the answer gets only wiggles; a 5-task Muster round has ~35 s of "tapping doesn't work". Children who love tapping Fips lock themselves out. | Show the state subtly: cards slightly lowered or desaturated, then a "pop" when free. Ignore Fips taps while he is already saying the instruction. For read-alouds, unlock after the first full repetition. |
| 12 | Minor | Chest screen before a gift is picked | `chrome.cjs`: 20 s without a pick gives no glow, no hand, no repeat and no auto-advance (`ux-shots/chest-no-pick-20s.png`). There is no back button, so picking is the only way out. | An unsure child sits in front of three silent cards (unless they think of tapping Fips). | After ~10 s repeat "Such dir ein Geschenk aus.", then let the three gifts bounce one after another (no single "right" one). |
| 13 | Minor | Ghost hand on tap tasks | `round.js:306` falls back to `task.answer`. On every tap station the first-visit hand taps the **correct** answer, and the task is marked `demoed` (not a first try). | Task 1 of every station is given away, and the child learns "wait for the hand". | Demonstrate the gesture on a neutral element (an item, a ghost card), or show the hand only after the first miss or idle moment. |
| 14 | Minor | In die Kiste – help text | `zaehlen.js:296`: `T.brauchen(Math.max(1, inBox.length), t.n)`. With an **empty** box the help says "Das sind eins. Wir brauchen drei." (`NUM[1] = 'eins'`). With one item the wrong-answer text is also "Das sind eins." | A false statement in the "teaching" help, and ungrammatical German. | 0 → "Die Kiste ist noch leer. Wir brauchen drei."; 1 → "Das ist eins." |
| 15 | Minor | Reduced motion | The map flag keeps waving (infinite `flagWave` on `.map-flag-cloth`, `css/app.css:565` vs `:712`). The suggested-station footprints run one cycle and then rest at 30 % opacity (`css/app.css:159,712`), so the suggestion cue nearly disappears. | Motion-sensitive children still get a looping element. Reduced-motion users lose the footprint cue. | Target `.map-flag-cloth`. Under reduced motion, end the footprints at full opacity (`animation-fill-mode` or a static `opacity: 1`). |
| 16 | Minor | Castle – Bilderwand and night | The "wall" is two columns of 92×65 px cards (17.7×12.5 mm) floating over the sun in the top-right sky (`screens/09`), not on a wall. With the Sternenhimmel toggled, the sun with its face stays visible under the dark overlay next to the moon (`screens/11`). | The child's proudest output is postcard-sized in the sky. Sun plus moon at night reads as a mistake. | Hang the pictures on a real wall or banner in the courtyard, at least 25 mm. Hide the sun in night mode. |

---

## 4. What works well

- **The answer lock** is built once in `round.js` and covers all 26 stations, including follow-up prompts ("Wie viele sind es?"), Fips reading patterns, the bells and the help teaching. Early taps get a friendly wiggle and are not judged.
- **Hold-to-leave** is robust. There were no accidental exits in any probe, the ring gives clear feedback, and with the button hidden on the chest screen the "lost gift" hole is closed. Leaving after two solved tasks still leaves a gem.
- **Help that teaches.** Fips counts along, lifts the cloth, re-orders the apples, reads the pattern or replays the bells. Only then do the glow and hand appear, followed by a calm "Ja, da ist es." instead of praise. Wild taps (3 wrong within 2.5 s) get a short calm-down ("Langsam! Schau mal genau.").
- **Drawing is now fair at Klein.** 7 mm off the line is accepted at L2, nothing is ever erased wholesale, and "Komm, wir malen es zusammen!" ends every potential dead end.
- **Targets.** Answer cards are 22–37 mm with 7.3–8.3 mm gaps at both viewports (only the Farbwort gems are smaller: 19 mm with a 6.5 mm gap). The Wo-sind-mehr baskets are 59–63 mm. Stations are 24–35 mm. Gift cards are 34 mm and chest actions 23 mm. Nothing is off-screen at 1180×820.
- **The chest flow** has a clear default (pulsing castle), spoken options and an 8 s auto-advance. The daily limit now lets the child see the new gift (19.9 s) before Fips says goodbye.
- **Performance.** At 4× CPU throttle (headless) the chest confetti, the Burgfest (97 concurrent animations) and the waiting tasks all held 60 fps (p95 16.8 ms, max 33 ms). A screen switch takes 58–93 ms to first paint. While a task waits there are 0 running animations, and only 10–22 elements use a CSS drop-shadow.
- **No speech bubbles** anywhere in the child area. The map, place and round screens rely only on voice, pictures, footprints and the flag.

---

## 5. What I could not judge

- **Real iPad touch:**
  - Whether iPadOS palm rejection filters some of the palm cases in new #3 before they reach the page.
  - Whether iOS Safari sends the post-long-press click in new #7. It is reproducible in Chromium with touch events.
  - Edge and home-indicator gestures near Fips.
  - Pointer latency on old iPads.
- **Audio on the device.** I used the real clip *durations* but not AudioContext start latency, the `latencyHint: 'playback'` buffering, or how loud and clear the voice is. I could not hear the doubled bells in #8; I inferred the sound from the event timing.
- **GPU cost.** Headless Chromium rasterises in software, so the drop-shadow filters and the shading gradients may cost more on an A9/A10 iPad than my frame times show.
- **Real children:** whether they understand the seesaw, the hold ring, the footprints and the box-lid "fertig" button, and whether a 5–7 s lock feels long to them.
- **Spot checks only:** Level 2 of each station; the parents' area beyond its controls (it is behind the gate); offline/service-worker behaviour.
