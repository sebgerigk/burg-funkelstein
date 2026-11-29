# Burg Funkelstein – UX / interaction review (children 3–5)

Reviewer: UI/UX engineering (children's touch apps). Basis: all overview screens (00–08), in-play moments (10–21), every station at level 1 and 4 in the kit, plus `konzept.md`, `texts.json` and the source in `/home/user/burg-funkelstein`.

I also played the live build at http://localhost:8140 with Playwright, at 1024×768 for every station and 1180×820 for the overview screens. The Playwright runs did four things:
- measured every in-round target at level 1 and level 4
- probed the help and timing logic
- ran the drawing scorer offline with simulated strokes that drift off the line
- checked how often the sequence game deals its cards already in order

My own screenshots are in `reports/ux-shots/`:
- `a*`: overview screens
- `b-step1-*` and `b-step4-*`: every station
- `c-burg-alle-geschenke.png`: the castle with all gifts collected

Conversions assume 132 css px per inch, so 1 mm ≈ 5.2 px.

---

## 1. Verdict

The look is warm, the layout is uncluttered, and most answer targets are generous: 25–53 mm, well above the 2.5 cm in the concept. At first glance it looks like a real Sago/Toca-class product. It does not yet behave like one.

The interaction model has several flaws that will hurt 3–5-year-olds on real hardware:
- **Taps count before Fips finishes the question.** Early taps are scored as mistakes. They trigger help and push the level down.
- **Accidental exit.** The only exit from a round is a 10 mm button 3 mm from the cute pony. One tap leaves the round with no confirmation and no gift.
- **A dead end on the first writing station.** At level 1 tracing, a child who doesn't understand "grab Fips's head" gets no feedback and never gets the escalating help, because each touch resets the idle timer.
- **Two problems with difficulty and meaning.** The first problem is that difficulty swings between trivial and impossible:
  - Level 1 tracing cannot be failed.
  - Two rounds later, level 2 rejects every stroke drawn 5 mm beside the line.
  - About half of the two-picture sequence tasks start out already solved.
  - "In die Schatulle" announces when the count is reached.

  The second problem is that several screens rely on symbols or decoration the target age can't decode:
  - the `=` answer button
  - the "1 > 2 > 3" slots
  - crown banners in the background while the child counts crowns
  - a pine tree showing through a silhouette slot

None of this is visible in static screenshots. That is why a desktop-only QA missed it. It needs fixing before any test with a child.

---

## 2. Findings (sorted by severity)

| # | Sev. | Screen / station | Evidence | Impact on a 3–5-year-old | Concrete fix |
|---|---|---|---|---|---|
| 1 | **Critical** | All rounds – back button | Measured: back button **51×51 px = 9.8 mm** at (23,21) (`css/app.css:55`). The pony (61×51, not tappable, no reaction) sits **15 px = 3 mm** to its right (`css/app.css:175`). One tap leaves at once with no confirmation (`js/screens/round.js:60`). On the chest screen the back button is still visible: leaving there forfeits the gift, but the round was already recorded (`round.js:155`). | The pony is the most attractive thing in the header, and children tap animals. A tap 3 mm off the pony ends the round, discards up to 4 solved tasks and the gift, and drops the child on the place screen with no idea why. This is the most likely "the app broke" moment. | Move the back button away from the trail (e.g. the trail starts ≥ 40 mm to the right). Require a **press-and-hold (≈1.5 s, with a filling ring)** or a two-step "really leave?" with Fips shaking his head (no text). Make the pony tappable (whinny), so taps aimed at it are rewarded. Hide the back button on the chest screen. |
| 2 | **Critical** | All tap-to-answer stations (counting, Auf einen Blick, Zahlen kennen, Wo sind mehr?, Einer kommt dazu, Was ist gleich?, Was passt nicht?, Muster, Ablauf) | Answers are live while Fips is still speaking. Probe: in "Wo sind mehr?" (level 2), tapping a basket 0.4 s after the task appeared, with `.fips.talking` = true, was **scored as wrong in 3 of 4 runs**. The `wrong()` sound/text cuts the question off (`audio.js` `speak()` → `stopSpeech()`). Two wrong answers → help glow → `helps++` → level goes down (`round.js:104-120`, `level.js:40`). On level 2+ only the *voice* tells "mehr" from "weniger" (`zaehlen.js:87`). | The child hears "Hm, schau noch mal!" before hearing the question. Impulsive tapping is the norm at 3. It produces false failures, unearned "help", and a level that drifts down for the wrong reason. Experienced children get bored waiting; small ones get scolded. | Gate answers until `api.ready` resolves. Make the choices appear (pop in) *after* the instruction, as counting already does. Taps during speech: let the item react (wiggle, sound), but don't judge it or count it. Never count a help that was caused by taps during speech. |
| 3 | **Critical** | Schreibturm, level 1 (road / "drag Fips") – the first thing every child does there | `spuren.js:167-168`: a touch further than 1.5× the tolerance from Fips's head is ignored silently. Road tracing never calls `api.wrong()`. `round.js:82` resets the idle timer on *every* `pointerdown`. **Probe:** tapping the apple every 4 s for 28 s → **no help glow ever**. With no touch at all, the glow appears after 20 s. The only demo is a 12 px white dot moving 3 times (`spuren.js:145-148`). The hand demo promised in konzept §4 doesn't exist. | A 3-year-old naturally taps the apple, or tries to draw on the road. Nothing happens and Fips stays silent, and the more the child tries, the longer help is postponed. This is a dead end on the first writing station, and invites "it's broken". | Give the road-mode equivalents of "wrong": a touch on the road but not on Fips → Fips's head wiggles plus "Fang bei mir an!" (`T.weg_start` already exists but is never used). Count failed attempts toward help. Reset idle only on *meaningful* progress. Add a real animated hand that drags the head, and repeat it on idle. |
| 4 | **Major** | Schreibturm level 1 → 2 (auto-adapt) | Level 1 cannot be failed, so every round is "easy" and two rounds promote (`level.js:9,40`). Level 2 (still "Klein", ~3 years) is free drawing with tolerance 14 units ≈ 4.8 mm and precision ≥ 90 % (`drawing.js:133-138`). **Offline test** (1.5 mm wobble, constant offset): straight line, letter E and circle accepted **100 % at ≤ 4 mm offset, 0 % at 5 mm**. There is no "snap back to the path" (konzept §3.1 promised it). | A child's fingertip is 8–10 mm wide and covers the dotted line while drawing. 5 mm is the normal error for a 3-year-old's finger, and it gets a hard rejection ("Hm, schau noch mal", stroke erased). The jump from "can't fail" to "fails half the time" after ~4 minutes of play is the trivial/frustrating ping-pong the parent reported. | Add an intermediate level: a dotted line *with* a rubber-band road that pulls the ink towards the path. Scale tolerance to finger size (≥ 7–8 mm at level 2). Use a soft score: partial credit fills the shape gradually, so the child always gets something. Don't promote out of level 1 on rounds that could not be failed: require level 2 trial strokes to succeed first. |
| 5 | **Major** | Wo sind mehr? (level 2+) | Third answer is an **`=` sign** button (`zaehlen.js:385`, `css/app.css:246`). Screenshot `stufe4-zahl-5-Wo_sind_mehr_.png`. The prompt "Wo sind mehr? Oder gleich viele?" never explains the symbol. konzept §3.2 says "Keine Rechenzeichen". | 3–4-year-olds don't know "=". The correct "gleich viele" answer is tied to an abstract glyph, so they pick a basket or guess. Every equal-task becomes a likely error, then help, then a level drop. | Show "equal" as a picture: two baskets joined by a balanced scale, or two identical small baskets / twins holding hands. Have Fips name it once ("Oder sind es gleich viele?" while that button pulses) when it first appears. |
| 6 | **Major** | Schatzkammer rounds – background | Both wall banners carry **the same crown graphic** as the crowns to count or compare (`js/art/rooms.js:14-16,39`). In "Wo sind mehr?" each banner hangs directly above a basket (`stufe4-zahl-5-…png`, `10-ablauf-…png`). Two decorative gems (`rooms.js:45`, visible bottom right) and coin piles don't react to taps. | When asked to count or compare crowns, a child includes the banner crown ("6!"), or taps the decorative gem, and nothing happens. These are task-relevant distractors, not neutral decoration. | Remove the counting items from the background: plain heraldic shapes on the banners, no gems or coins in the room, or blur/desaturate the room to < 30 % contrast during tasks. Rule: the background must never contain an object from the current task's item set. |
| 7 | **Major** | Schatten-Rätsel (every level) | Drop slots are translucent (`rgba(…,.85)`, `css/app.css:325`). The forest's pine tree (`rooms.js:95`) shows **through the right-hand slot**. Visible in `stufe1-wald-3-Schatten_Rätsel.png` (apple-tree silhouette + pine) and `stufe4-wald-3-…png` (pony silhouette + pine). | The child must match outlines, and the right-hand slot shows two merged outlines. With "similar shapes" levels this makes the target ambiguous. | Make the slots opaque. Keep foreground scenery out of the task zone; trees also peek behind cards in Was ist gleich?, Memory and Farben. |
| 8 | **Major** | Was kommt zuerst? | Cards are dealt with a plain shuffle (`wald.js:117`). **Simulated: 49 % of 2-picture tasks and 17 % of 3-picture tasks start already in the correct order.** Both kit screenshots (`stufe1-wald-7`, `stufe4-wald-7`) show exactly that. At level 1 the second card fills itself (`wald.js:317`), so the task is one 50/50 tap. | Tapping left-to-right "wins" half the time, so the child learns nothing about order. This is the "too trivial" complaint in its purest form. | Deal the cards so they never start in the correct order. At level 1, ask for the *first* picture out of three pictures rather than two. |
| 9 | **Major** | Was kommt zuerst?, Fahnen-Muster – drag affordance | Numbered dashed slots "1 › 2 › 3" and a dashed "?" pennant look like drop targets, but these games are **tap-only** (`wald.js:297-331`, `278-293`). Schatten, Farben and Schatulle accept drag *and* tap (`drag.js`). | Children who learned "drag it into the dashed box" in Schatten will drag here. The card doesn't move and nothing is said. Inconsistent rules across neighbouring stations. | Support drag-to-slot everywhere a dashed slot is shown (reuse `pickAndPlace`). Remove the digits and the `›` chevrons from the slots; use footprints or a path drawn from left to right instead. |
| 10 | **Major** | In die Schatulle | When exactly *n* items are in, Fips says **"Fertig? Dann tippe auf den Haken."** 1.4 s later (`zaehlen.js:199`, `texts.js:71`). The ✓ (tick) button is a convention that children of this age don't recognise. | The child doesn't need to count: keep tapping until Fips says "Fertig?". The real-counting redesign (konzept §13) is undone by its own feedback. And "Haken" means nothing to a 3-year-old, so the ✓ is found only by trial. | Drop the automatic "Fertig?" cue at level 2+. Introduce the done-button once in the first task with a demo. Use a picture instead of ✓: closing the box lid, or Fips holding the box. Keep the count visible as dots only at level 1. |
| 11 | **Major** | Every station – first contact | Tapping a station goes straight into the round (`place.js:65`). There is no station name and no demonstration. The only demo in the whole app is the tracing dot. konzept §4: "erklärt die Aufgabe mit einer Vorführung: eine Hand-Animation". | Three-year-olds learn by watching, not from one spoken sentence ("Was passt nicht dazu?", "Wer gehört zu welchem Schatten?"). The first task of each station is effectively trial and error, so errors, help and the level drop come from a missing tutorial. | On the first visit to each station (and after 2 help glows), play a 3–4 s ghost-hand demo of the actual gesture: tap a card, drag a shadow, tap gems then a chest. |
| 12 | Minor | Chest screen – end-of-round actions | After the gift: three unlabeled 115 px buttons – castle, ↻ and a **green ✓** (`round.js:165-167`). Nothing is spoken about them and none is highlighted. The ✓ means "continue to the place" here but "I'm done counting" in Schatulle. | The child taps at random. No harm, but no sense of where they'll end up, and the ✓ has two meanings in the app. | Make "Zur Burg" the highlighted default (pulse it, and Fips says "Schau, dein Pony ist schon da!"). Replace ✓ with the place icon (tower/chest/tree) or footprints. Auto-advance to the castle after ~8 s idle. |
| 13 | Minor | Daily limit at chest | The limit guard redirects every move to `pause` (`app.js:23`), including "Zur Burg" right after the gift is chosen. | The emotional payoff (seeing the new gift in the castle) is replaced by "Ich bin müde" at the very moment the child asked to see it. | Let the castle visit after a round through. Show the goodbye when the child leaves the castle or after ~20 s there. |
| 14 | Minor | Place screens – speech bubble | The welcome bubble (460×83 px) covers **11 %** of station 2 (and 3–8 % of station 4), plus **2 of 6 footprints**. The footprint trail *starts* under the bubble (`place.js:35`). It auto-hides 2.5 s after speech, i.e. after ~5 s (`fips.js:106`). Same on the map (it covers the Musikgarten site) and in the castle (it covers the dog). | It's text non-readers can't use, sitting on top of the very cue (footprints) meant to guide them. | Don't show bubbles in the child area at all (as already done in rounds), or anchor them above Fips away from targets. Start the footprints at the place's building, not at Fips. |
| 15 | Minor | Map | No suggestion marker (checked: no flag or glow). konzept §2 promises a waving flag on the suggested place. | A 3-year-old with 5 tappables and no cue often taps the construction site repeatedly (dead end: "Hier wird noch gebaut"). | Add the waving flag or footprints on the map. Consider hiding the Musikgarten site from the child map until it's built. |
| 16 | Minor | Spacing between targets | Measured edge gaps: Schatulle items **15–17 px (≈3 mm)**, Farben gems **18 px (3.5 mm)**, chests at level 4 18 px, Zahlen-kennen/Einer-kommt-dazu cards 23 px, Memory 20 px. konzept §6: "Abstand mindestens 40 Pixel". | In Farben, a fat-finger tap lifts the neighbouring gem of another colour. The following placement is scored "wrong" and counts toward help. | Enforce ≥ 40 px between interactive items. In Farben at level 3–4 use two rows of gems. |
| 17 | Minor | Station icons / symbols | "Einer kommt dazu" icon uses a **"+"**. Sequence slots use digits and `›`. Three of six Schatzkammer icons are built from the same gem cluster (zählen, Auf einen Blick, Zahlen kennen). | Abstract symbols contradict the "no signs" principle. Similar icons make it hard to remember "the one I liked". | Picture-based icons (an apple rolling into a group; a die; a number card held by the treasurer). Give each station a distinct dominant colour or shape. |
| 18 | Minor | Low contrast / tiny items | Horseshoes are pale silver on cream (`stufe1-zahl-3`, `stufe4-zahl-2`, `15-…`). Items inside answer frames are ~25–33 px. The trail (12 px road, flags 28 px at 45 % opacity, `css/app.css:172`) barely reads as progress. The help glow is a soft yellow drop-shadow (`15-ablauf-hilfe…`). | Pale horseshoes look "disabled". The progress pony is hard to follow, and the help glow is easy to miss on cream cards. | Use saturated item colours (e.g. a bronze horseshoe). Make the trail thicker and the flags fully opaque. Add a bouncing pointer (Fips's paw or a hand) to the help, not just a glow. |
| 19 | Minor | Visual bugs | Formen malen level 1: the egg road extends past the paper card and the Fips handle overlaps the card border (`stufe1-schreib-3-Formen_malen.png`). Level 4 model card: a thin 16-unit stroke at 169 px (e.g. "J" ≈ 60 px tall, `stufe4-schreib-4`). | Looks broken. At level 4 the model is too small and faint to copy from 50 cm away. | Fit all paths inside the card's inner frame. Make the level-4 model at least the drawing size, or show it big first, then shrink it. |
| 20 | Minor | Motion / reduce-motion | `prefers-reduced-motion` stops only clouds, flames, fireflies etc. (`css/app.css:539-541`). It doesn't stop the infinite start/continue button pulse, the footprint glow loop, the help pulse, confetti, screen zoom or shakes. Fireflies and light rays animate behind every Zauberwald task. | Constant peripheral motion pulls attention from the task. Motion-sensitive children aren't protected. | Under reduce-motion, turn infinite loops into a single pulse and replace confetti with a static sparkle. Pause background animation while a task waits for input. |
| 21 | Minor | Level adaptation fed by idle help | The 20 s idle glow counts as a "help" (`round.js:76-80`), including time while Fips is still speaking. | A slow, careful child, or one whose parent is talking to them, is pushed down a level. | Start the idle timer after the instruction ends. Count idle help as half, or not at all, for adaptation. |
| 22 | Minor | Sound | `navigator.audioSession.type = 'playback'` makes the app play **even with the iPad muted** (`audio.js:47`). There is no volume or voice setting in the parents' area (promised in konzept §7). | Parents can't silence it (e.g. in a waiting room) other than with the volume keys. | Respect the mute switch, or add a sound toggle and volume in the parents' area. |
| 23 | Minor | Illustrations | The "Kuchen" sequence reads as **pizza** (pink with red dots). The "Geschenk" middle frame (blue box, torn top → brown box with bear) changes colour and object. The Schneemann frames are outline-only white on white (`20-alle-bildfolgen.png`). In "Wo sind mehr?" the apples float above the baskets rather than sitting in them (`stufe1-zahl-5`). | Misread pictures make the logic task a vocabulary task. | Redraw the cake as a recognisable layered cake with a candle. Keep the gift box the same colour throughout. Fill the snowman. Put the items *in* the baskets (or give them a back rim). |
| 24 | Minor | Figure choice | Ritterin and Ritter differ mainly by plume and tunic colour. Only one figure (Prinzessin) has dark skin (`01-figur-waehlen.png`). | Weak "that's me" identification for many children. | Clearer silhouettes (hair, cape). Let the castle wardrobe (konzept §2) cover skin and hair too, or offer variants. |
| 25 | Minor | Content triviality visible in UI | Zahlen kennen level 1 always offers exactly {1, 2, 3}. The level 4 kit screenshot shows "1 horseshoe → 1/2/3" (`stufe4-zahl-4`), because least-seen-first starts at 1. In "Einer kommt dazu" the result stays visible, so the change itself is irrelevant: just count the final frame. | Reinforces "too easy" for 4-year-olds. | Start level 4 in its upper range. Hide the frame briefly after the change and reveal it as the check. |

---

## 3. What works well

- **Large primary targets.** Stations 27–29 mm, answer cards 30–34 mm, baskets 53 mm, Memory cards 28 mm, tracing handle 18 mm, gift cards ≥ 34 mm. The figure cards and play buttons are huge. Only the deliberately small chrome is small.
- **No reading during play.** The speech bubble is hidden in rounds and every task is spoken. All 389 sentences have recorded clips (verified: 0 missing), so there is no voice mix.
- **Gentle error language.** No red, no "falsch", a questioning "hm" tone, items stay tappable, and wild tapping is calmed down. The automatic re-ordering into ten-frames after a wrong guess in "Wo sind mehr?" is excellent scaffolding.
- **Tap *or* drag** in Farben, Schatten and Schatulle, with a generous 6 vmin drop slack.
- **Rewards.**
  - The chest with a free choice, and the "Probier doch mal was anderes" nudge.
  - The castle is a real payoff: every gift reacts with sound and animation (`c-burg-alle-geschenke.png`). Nothing important hides under Fips even when all 26 gifts are owned; only the dog sits briefly under the bubble.
- **Parents' gate and limits.**
  - The gate (6–9 × 6–9) sits only behind the map and goodbye screens.
  - The daily limit never interrupts a running round, and the goodbye screen is calm and friendly.
  - A portrait-rotate hint is included.
- **Consistent visual language.** Thick ink outlines, a warm palette, the same card style across all stations, and one room per place.

---

## 4. What I could not judge

- **Real touch on a real iPad:**
  - Safari or home-screen gestures; whether swipes starting at Fips (feet ~8 px above the bottom edge, `css/app.css:76`) trigger the home indicator.
  - Palm rejection while drawing.
  - Multi-touch from two hands.
  - Latency of pointer capture on older iPads.
- **Audio:** speech quality, real clip lengths and pacing, and the real timing between the end of speech and child input. Headless Chromium plays silently, so the early-tap probe measured the `talking` state, not perceived speech.
- **Performance** on old iPads (SVG filters, drop-shadows on every item, the shading module, many concurrent CSS animations).
- **Real children:** comprehension, attention span, the true finger error of a 3-year-old (my 5 mm figure is an estimate from the literature), and whether the chest/castle loop holds up over days.
- **Not covered in this review:**
  - level 2 and 3 screens (except 16 and 17) and full end-to-end level-up paths in the browser
  - per-station measurements at 1180×820 (overview screens only)
  - an emulated reduce-motion run (judged from the CSS)
  - offline/service-worker behaviour
  - the TTS fallback
  - the Musikgarten (not built)
