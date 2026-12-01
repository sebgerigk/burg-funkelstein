# Buchstabenturm proposal and touch fix: UX review, round 3

Reviewer: UI/UX for children's touch apps. Probes in Playwright/Chromium with real-size touch contacts (42, 62 and 84 px); scripts, sizing mock-ups and screenshots are in `panel3/u/`. Scale: 1024×768 and 1180×820 are 5.2 px/mm; the iPad mini (1133×744) is 6.42 px/mm, so the same layout is about 19 % smaller there.

## 1. Verdict

The direction is right: tapping and dragging replaces the interaction that failed, and every station fits the existing layout at proven sizes (22 vmin cards, gaps of 40 px or more). Four parts need redesign before building:
- the introduction keeps the child passive for about 11–13 s;
- letter sounds are spliced into Fips's sentences with no visible source;
- there is no room for the name above the gate;
- reusing station ids skips the demo, sends the footprints to the wrong station and can pin the map flag on the tower.

The touch fix is correctly reasoned and its test passes (6/6), but it is not the whole story. **A finger that lands while Fips speaks is never picked up**, the **"In die Kiste" item sits 7 mm off the finger**, and the 100 px limit now lets a resting hand edge win (3 of 3 probes).

**0 Critical, 10 Important, 9 Minor.**

## 2. Findings

### Important

**U-I1 – A finger that touches down during the instruction is ignored for the whole gesture.**
- **Evidence:** `round.js:116-122` blocks `pointerdown` in the capture phase while the task area is `.listening`, so the drag and pen code never see the touch. `lockdrag.cjs`: finger down 1.5 s into a 2 s prompt, moving 2.4 s. Schatten: the item stayed still in all 5 samples after the unlock. Formen L3: **0 ink paths**.
- **Impact:** A child who starts the circle as "Mal einen Kreis!" ends gets no line at all, which is a likely part of "tracking does not work". In the new tower every early tile drag fails the same way.
- **Fix:** During the lock, let `pointerdown` reach draggables and block only the judging (a drop during the lock returns with a wiggle and no miss), or adopt any pointer still down on an item when the lock ends.

**U-I2 – "In die Kiste": the dragged item jumps half its size down and to the right.**
- **Evidence:** `.item` is centred with CSS `translate: -50% -50%`, and the drag replaces that with `it.style.translate = dx dy` (`zaehlen.js:369`). `dragtrack.cjs`: item centre minus finger is **(+38, +35) px** for a 74 px item, at both finger sizes. The other 5 drag stations stay within 3 px.
- **Fix:** `translate: calc(-50% + dx px) calc(-50% + dy px)`, or use `pickAndPlace`. Add an offset check to `touchsize.cjs`.

**U-I3 – With the 100 px limit, a resting hand edge (84 px) beats the finger.**
- **Evidence (`palm.cjs`):**
  - **Farben:** the hand rests on another gem, the finger drags a gem to its chest → 0 of 1 placed (the hand holds the `busy` lock, `drag.js:22`).
  - **Kiste:** the hand rests on the last item, the finger taps item 0 → **the item under the hand** goes into the box and the finger's tap is ignored.
  - **Formen L2:** the hand rests 250 ms with ±2 px jitter, then the finger draws the exact shape → rejected and counted as a miss. `travel` adds up the jitter, so the 14 px `BARELY` limit is passed after about 5 moves.
- **Why size alone cannot work:** a firm child finger and a small hand edge report the same quantised steps (63 or 84 px).
- **Fix (needed for the tiles):** lock a pointer only once it passes the 12 px drag threshold; with two or more contacts, the smaller or the moving one wins; a contact still for more than 600 ms is "resting" and its lift is not a tap; in pen code, measure net displacement. Add these cases to `touchsize.cjs`.

**U-I4 – The introduction would be the longest passive stretch in the app.**
- **Estimate:** speech runs at 0.080 s per character (120 measured clips): first sentence ≈ 3.4 s, "Er klingt so:" 1.0 s, [T] 0.5 s, "[T] wie Turm." 1.2 s, plus four clip joins. Fips writing, timed like `together()`: T 1.7 s, E 3.4 s. Morph 1–1.5 s, find prompt about 2.1 s. **In sequence: ≈11–13.5 s before the first tap counts.** In round 2 most locks were 1.2–3 s, and I already called the 7.3 s maximum too long.
- **Taps during it:** they do nothing unless the letter is in the `NUDGE` list (`round.js:115`). Children trained by the old tower will try to trace along with Fips's pen.
- **Fix:** **keep the locked part to 6 s or less.**
  - One animation: the letter stroke draws itself over the picture while Anna speaks. Fips's pen moves to the book.
  - Then the letter wiggles ("Tipp mal drauf!"); the child's tap plays [T], then "T wie Turm".
  - Add the letter to `NUDGE`; ignore taps on Fips during the intro.
  - Later rounds: a 1 s picture flash plus "[T] wie Turm" (≈2 s). Review letters: nothing extra.

**U-I5 – Two voices: no sound inside a sentence; every sound needs a visible source.**
- **Problem:** "Wo ist [T]? Wie bei Turm." makes Anna say a fragment with wrong intonation. Two German female voices are hard to tell apart. Plosives (100–250 ms) get lost between words. `.talking` moves Fips's mouth for the whole `say()` array, so the sound looks like his.
- **Recommendation:** the letters speak themselves. In find tasks the sound comes from a **cue card**: the key-word picture, 16 vmin, top centre. It pulses while it sounds and replays on tap.
  - Sequence: complete Anna sentence → 300 ms → source pulses and Petra says the sound twice → 300 ms → complete Anna sentence ("Wie bei Turm. Wo ist er?").
  - The speaking object scales 1.0 → 1.1 with sound arcs; Fips's mouth stays shut and he turns his head toward it (`.tilt`).
  - Match Petra's loudness to Anna's; hold continuants for 600–800 ms.

**U-I6 – "Tapping any card plays its sound" clashes with tap-to-answer.**
- **Problem:** exploring the sounds piles up misses: two bring help, count as "hard" and spoil the first-try data for the "known" model. During the lock a card sound would talk over Fips.
- **Fix:**
  - In tasks the sound is feedback. Right: [T] and praise. Wrong: that card's own sound, then "Wir suchen …" with the cue card pulsing.
  - No sound during the lock, only the wiggle. Free tap-to-hear belongs in the intro and the book.
  - Keep the app's help order: 1st miss → the cue sound again; 2nd miss → the picture on the right card plus the glow. The proposal shows the picture after the first miss, which gives the answer away.

**U-I7 – Buchstaben-Jagd: the geometry fits; the search does not.**
- **Mock:** 12 carriers on a 4×3 grid at 15 vmin = 115 px (22 mm; 17 mm on the mini), smallest gap 99 px; glyphs 8–15 mm.
- **Problems:**
  - "Such alle" shows no count, so a 3-year-old stops after one find.
  - A free scene clusters items and varies the hit areas.
  - Waving flags and slanted shields skew the very shape being learned.
  - The stroke thins with size (about 6 px at 7 vmin), so a small E looks like another letter.
  - The two-miss rule fires constantly with 3–4 targets among 8.
- **Fix:**
  - N empty rings top right; each find flies into its ring and leaves the field, which also stops double taps.
  - A hit area of at least 15 vmin per carrier, one per cell of a jittered grid (jitter ≤ 20 %).
  - Letters upright and still; glyphs 9–13 vmin with a constant stroke of about 14 % of the letter height (at least 8 px); colour ≥ 3:1 against the carrier.
  - Groß: at most 10 items, no look-alikes at the smallest size. Klein: 5 carriers at 18 vmin.

**U-I8 – Mein Name: 12 slots and 13 tiles are too fine; side-by-side name cards are unreadable.**
- **Mock, MAXIMILIAN-JO:**
  - Slots are 60 px (11.5 mm; 10.7 mm on the mini) on a 13 mm pitch.
  - 13 tiles in two rows are 84 px (16 mm) and fill the whole height (653 of 653 px).
  - Three name cards side by side leave **18 px (3.5 mm) per letter**.
- **Fix:**
  - **Slots fill left to right.** Any drop on the strip, or a tap on it, goes to the next slot (as in "Was kommt zuerst?"). Only the tile choice then needs aim.
  - Groß: at most 6 tiles per round at 17 vmin (25 mm). Build the whole name at once only if it has 8 letters or fewer.
  - Hyphen pre-filled; identical letters interchangeable.
  - Lift a dragged tile about 6 vmin above the finger so the letter stays visible.
  - **Stack the name cards:** 3 × 14 vmin at 80 % width (684×108 px, 9.6 mm capitals). This fits all three viewports.
  - Peek button at least 12 vmin and at least 40 px from the tiles.

**U-I9 – Name above the castle gate: there is no room.**
- **Evidence (`castle-1024.png`):** gate about 80 px, keep 130 px, wall between the towers 200 px, with the garland gift right above the gate. Twelve letters get 10–16 px each. The name cannot be spoken either: there is no clip, and it would fall back to the system voice.
- **Fix:**
  - A wooden sign between the towers, widening across them for long names (up to 50 vmin = 384 px). Letters 5 vmin for up to 8 letters, at least 3.5 vmin for 12; the garland moves up.
  - First time: the letters fly in one by one when the castle opens after the round.
  - Afterwards, a tap makes the letters bounce and Fips says "Das ist dein Name!" (existing clip). Never sound the name out letter by letter (Sophie, Chiara).
  - At Klein, each built chunk appears on the sign (missing ones grey), so there is a reward every round.

**U-I10 – Migration: reused ids and leftover save data break demos and suggestions.**
- **Problems:**
  - `firstVisit` (`round.js:35`): a child who played the old Buchstaben or Mein Name never sees the demo hand for the new drag game.
  - The footprints go to the first unplayed station (`place.js:24-26`), so they skip the reused Freunde and lead to Jagd before any letter has been met. Reused stations also show the gold "played" flag.
  - `map.js:34` counts every `schreib-*` practice flag. A flag on a removed station is never cleared, so **the map flag stays on the tower for good**.
  - The old `step` carries over: a child at tracing level 4 starts Freunde with 4 cards and look-alikes.
  - `UNLOCK` (`level.js`) points at removed stations. The new "Was fängt so an?" has no rule, so children without an age setting never get it. "Level 4 only" cannot be expressed: `minStep` 3 would show Erste Wörter to every 4-year-old.
- **Fix:**
  - New ids, or a one-time cleanup of `played`, `step`, `recent`, `practice`, `seen` and `today` for the removed and reused ids.
  - Gate stations by letter progress: Freunde first; Jagd from 3 letters met; Anlaut from 4 letters, at Groß; Wörter from 6 known letters including a vowel, at level 4.
  - Raise a one-time "new" flag over the tower, then count the tower from the average of the other places.

### Minor

- **U-M1 – Buchstabenbuch: a grid, not pages.**
  - A 6×4 grid of 130 px cells (25 mm; 21 mm on the mini) holds 20 letters plus the extras from the child's name.
  - Show the letters met plus 2–3 silhouettes of what comes next, not 16 empty pages for a Klein child.
  - Tapping a letter zooms it with picture, sound and word; a tap anywhere goes back.
  - **Close button top right:** top left is the place screen's back button, so a double tap would leave for the map.
  - Make it a book object at the bottom right of the place screen (that area is free), glowing "+1" after a new letter; reachable from the castle too.
- **U-M2 – I and l look the same.** In `nameletters.js` 'I' and 'l' are the same path, so the tiles for Ilka or Isabell are indistinguishable. Accept tiles by shape, or give the l a hook.
- **U-M3 – Picture-in-letter.**
  - Keep the letter outline exact: a flag drawn as one closed rectangle reads as P, not F.
  - The proposal pictures W as a wave (Welle), but `LETTER_WORDS` says Wal. Use one key word per letter.
  - Show the picture only in the intro, the help and the book, never on answer cards.
  - Do not morph with CSS `d` (Safari ignores it); use a stroke-draw plus cross-fade.
- **U-M4 – Letter cards.** The 4-card mock gives 169 px cards (32.5 mm; 25.5 mm on the mini) with 25 mm letters; P, R, B, D stay distinct. Keep one ink colour outside the Jagd so colour never becomes the cue. No speaker icon.
- **U-M5 – The owner may be testing old code.** The service worker answers from its cache and updates in the background (`sw.js:49-56`), so the first launch after an update still runs the old `pen.js`. Show the build number in the Elternbereich.
- **U-M6 – Demo hand.** It glides over every option, which is very long with 12 Jagd items. Limit it to 3; for tiles, show a drag to the strip.
- **U-M7 – Erste Wörter.** Letters must light up exactly with each Petra clip, which needs a per-clip callback from `fips.say`.
- **U-M8 – Two stations sound alike.** "Was fängt so an?" (tower) and "Wie fängt es an?" (Musikgarten) need clearly different icons.
- **U-M9 – Growing contacts.** `drag.js` checks contact size only at `pointerdown`; iPad contacts often start small and grow.

## 3. Answers

1. **Sizes and counts.** Task area: 855×653 px at 1024×768, 1000×697 at 1180×820, 969×632 on the mini (98 mm tall, the tightest). Freunde: U-M4. Jagd: U-I7. Name: U-I8. Book: U-M1.
2. **Introduction.** About 11–13.5 s locked as proposed. Cut it to 6 s or less, end on the child's own tap, and use a 2 s recap later (U-I4).
3. **Two voices.** The letters speak themselves, from a visible, pulsing source between complete Anna sentences (U-I5). In tasks, card sounds are feedback (U-I6).
4. **Visual design.** Legible from 9 vmin at a 14 % stroke weight; constant weight, no skewing, no look-alikes at the smallest size (U-I7, U-M3, U-M4).
5. **Touch fix.** The reasoning holds: WebKit reports width as twice iOS's `majorRadius`, in steps of about 21 pt (42, 63, 84, 104+ px), so 100 px sits between steps; `touchsize.cjs` passes 6/6. Further causes and risks: U-I1, U-I2, U-I3, U-M5. Checked and fine: coordinate mapping, pointer capture, `touch-action`, blocked scrolling and zoom (no `pointercancel`), coalesced events.
6. **Rewards.** The own name is the most motivating reward, but it will only be found if it is built up in the castle (where every round ends) and grows with each chunk (U-I9). The book works as a visible collection if it is an object on the place screen, also reachable from the castle, glows "+1", and shows met letters plus the next few (U-M1).
7. **Migration.** U-I10. The drawings on the castle's drawing wall can stay.

## 4. What is good

- **Dropping tracing removes the least reliable judgement in the app.** Every interaction is now a tap or a drag with a clear right or wrong.
- The stations reuse proven patterns: answer cards, Schatten-style shape matching, Ablauf-style slots, tap-then-tap.
- **Capitals only, from one stroke set**, with look-alikes only at level 4; the own name comes first.
- The touch fix is well diagnosed and tested with real contact sizes.

## 5. What I could not judge

- Real iPad contact sizes for children's fingers, hand edges and palms; whether iPadOS filters palms before the page; Safari's coalesced events and touch latency.
- How Petra's isolated sounds and the cross-voice joins sound.
- Real clip lengths for the new sentences (estimated from the clip rate).
- How children react to the morph, the cue card and a 6 s introduction.
