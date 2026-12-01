# Buchstabenturm proposal: early-literacy review (panel round 3)

Reviewer: early-childhood pedagogy and developmental psychology, focus on early literacy.

**Basis:** the proposal, kit README, konzept §3/16/17/19, my round-2 report, and the content and game code (read-only). Two scratch scripts: a guessing simulation of the "known" rule and a name-cleaning test. Nothing in the repository was changed.

## 1. Verdict

**Build it, with changes.** Letter–sound learning instead of finger tracing is right for 4- and 5-year-olds, and the core ideas (sounds not names, own name first, few letters at a time, picture-to-letter mnemonics, tap-only answers, name tiles) are sound.

**Two things must change before stage 1:**
- Every isolated sound clip must pass a defined listening check before anything is built on it (P-C1).
- "Klein" should become a gentle exposure level around the child's own name, not a letter–sound mastery programme with a "known" rule that guessing can pass (P-C2).

**Also before stage 1:** the spacing of the "known" rule, names the 20 letters do not cover, the vowel and S sounds, and the case of the name. **Before stage 3:** a new word list for Erste Wörter.

## 2. Findings

### Critical

**P-C1: The single-sound clips are untested, and every station depends on them.**
- **Problem:** A clip that comes out as a letter name ("Te"), with an added vowel ("me"), with the wrong voicing (S, W) or the wrong vowel (E as [ɛ]) would teach the wrong sound hundreds of times. Nobody has heard Petra's sounds yet; stops, H and R are hard for any text-to-speech voice.
- **Fix:** Make the clips step 0 of stage 1, specified and checked as in Q2. Use only clips that pass; record failures with a human voice (an Erzieherin or speech therapist, about 15 minutes for 20 clips). If the letters "own" that voice (Q2), it will not jar.

**P-C2: Klein gives 3-year-olds a mastery programme they cannot yet use, and guessing can pass its "known" rule.**
- **Problem:** Klein introduces up to four name letters, asks sound-to-letter questions on two cards and counts letters as "known".
  - Most 3-year-olds cannot yet isolate a first sound. For them, "[t] wie Turm" is an arbitrary pairing of sound and shape.
  - In my simulation, a child who only guesses gets a letter marked "known" within 3 rounds in 33 % of cases and within 5 rounds in 55 % (with 3 cards: 12 % and 25 %).
  - The Buchstabenbuch and Elternbereich would then report "known" letters after lucky taps.
- **Evidence:** Before 4, letter knowledge is mostly the own first letter, learned as "my letter" (Treiman & Broderick 1998; Justice et al. 2006). The German letter–sound programmes (Hören, lauschen, lernen 2; Schneider, Roth & Ennemoser 2000) target the last Kita year.
- **Fix, at Klein:**
  - Teach the child's first letter: „Das ist dein Buchstabe! [l]. Damit fängt dein Name an.“ Add at most one more letter (without a name: A, then M, then O).
  - Level 1: shape tasks only (find your letter, Jagd, name onto shadows). The clip plays as exposure, not as the question.
  - Level 2: „Wo ist [m]? [m] wie Mond!“ on two cards.
  - No known/in-practice tracking and no letter counts at Klein.

### Important

**P-I1: The "known" rule needs spacing, firmer evidence and a fast track.**
- **Problem:** Three first-try finds can happen in one 10-minute session on easy cards; nothing schedules review once a letter is known; a 5-year-old who already knows 15 capitals waits through one introduction after another.
- **Fix:**
  - **Known:** first-try finds in 3 rounds on at least 2 days, at least once with 3+ choices or in Jagd/Anlaut.
  - **Review** on an expanding schedule (1, ~3, ~7, ~14 days), weakest and most overdue first. A miss moves a letter back one step; two misses in different rounds return it to practice.
  - **Pace:** at most one new letter per day.
  - **Fast track:** before introducing a letter, ask „Kennst du den schon?“ among four cards; two first-try finds in two rounds send it straight to review.
  - **Partners:** no letter is introduced while its look-alike or sound-alike is in practice (E/F, M/N, B/D/P/R, F/W, T/D, G/K, S/Z).
- **Evidence:** Distributed phonics practice outperformed the same time massed (Seabrook, Brown & Solity 2005). Letter cycles with frequent review beat letter-of-the-week (Jones & Reutzel 2012).

**P-I2: "Own name first" has no rule for names the 20 letters do not cover.**
- **Problem:** Many names start with J (Jonas, Julia, Jakob, Jule), C (Clara, Charlotte), V or Y, or contain umlauts; in some the first letter does not make its usual sound (Charlotte, Philipp, Stella). `cleanName` also drops letters: Şeyma → "eyma", Çağla → "Cala", İlayda → "layda", Zoë → "Zo". With the name over the castle gate, this hurts.
- **Fix:** Add J (regular /j/, can be held; Jacke or Jojo). Other letters outside the set appear only as tiles in Mein Name, with no clip. If the name's first sound differs from its letter's clip (Ch-, Ph-, St-, Sp-), Fips says only „Damit fängt dein Name an“ (add an audit rule). Strip accents generally (NFD), map ı, İ and Ł, and show the parents the result.

**P-I3: Vowels and S: each clip and its picture word must begin with the same sound.**
- **Problem:** Vowel clips will be long [aː eː iː oː uː] (as `LETTER_WORDS` notes), but Ente starts with short [ɛ], a different vowel quality. Apfel differs only in length, which is acceptable. Anna says Sonne with a voiced [z].
- **Fix:**
  - Use long vowel clips, and change E to Esel.
  - Make the S clip a voiced buzz [zː]. Tell parents that a southern "sss" is equally fine.
  - Add S/Z to the tower's confusable pairs: [z] and [ts] are similar sounds, and both letters are zigzag shapes.

**P-I4: Erste Wörter: 9 of the 13 candidate words cannot be blended from the letter clips** (Q6).

**P-I5: The case of the name conflicts with capital-only letter friends.** The proposal calls „Lena“ an exception, but mixed case is the default (`nameCaps` false). At Klein the letter friends would be L, E, N, A while the name shows e, n, a. Fix in Q5.

**P-I6: The order relative to the Musikgarten is undefined** (Q8).

**P-I7: Dropping all drawing also leaves the Bilderwand without new pictures and the child with nothing to produce** (Q7).

### Minor

- **P-M1: Letter order.** B and D are neighbours (positions 15 and 16) and will be in practice together; F and W are only two apart. Use the partner rule from P-I1 instead. It also covers pairs within a name (Mona: M and N).
- **P-M2: Jagd.** Letters must stay upright and never be mirrored: no waving distortion, at most ±10° tilt. Turned or mirrored, M becomes W, N becomes Z, and S looks like Z. Keep Q out of Buchstaben-Freunde, where it has no sound; as a look-alike in Jagd it is fine.
- **P-M3: Reused id.** `schreib-buchstaben` keeps its saved tracing level, so a child at level 4 would start Freunde with four look-alike cards. Reset reused ids to at most level 3. `UNLOCK` still points to the removed drawing stations.
- **P-M4: Wrong taps.** Specify that a wrong tap plays that card's own sound and word („[n] – wie Nest“) and counts as a miss. Taps during the introduction never count.
- **P-M5: Naming test.** Every new picture needs a naming test with a few children („Was ist das?“). The word a child says on their own must start with the letter. Known traps: Möwe → „Vogel“, Osterei → „Ei“, Pusteblume → „Löwenzahn“, Welle → „Meer“, Uhu → „Eule“.
- **P-M6: Wording and parents' area.** Say „Wo ist [t]? [t] wie Turm!“ (not „Wie bei Turm“). Do not show the number of known letters as a score; tell parents that letter names from songs or the Kita are not wrong.

## 3. Answers

**Q1. Is the approach sound?**
- **Groß:** yes. Letter–sound knowledge and phonological awareness work best combined (Schneider et al. 2000; NELP 2008); own name first matches how children start; recognition before production fits the age.
- **Klein:** sound-to-letter questions, four letters and mastery counting are too early (P-C2). The first letter, the whole name, shape matching and Jagd are fine.
- **Too easy for 5-year-olds:** there is no fast track (P-I1), and level 4 has no active task beyond picking a picture. Add „Wörter legen“ (Fips says "Oma", the child lays O-M-A from four tiles: writing without the motor demand), „Wo hörst du [m]?“ (start, middle or end), and lowercase pairs (Q5).

**Q2. How should the sounds be produced?** Letter names are not used, which is right; for vowels, sound and name are the same anyway. I recommend the option where **letters speak with their own voice** (Petra): tapping any letter plays its sound, and Fips says only words („wie Turm“). This avoids a change of voice in mid-sentence.

| Letters | Sound | Production |
|---|---|---|
| A E I O U | [aː eː iː oː uː] | long, steady, 0.6–0.8 s, pure vowel (no glide) |
| M N L | [mː nː lː] | hummed, no vowel before or after |
| F / W | [fː] / [vː] | voiceless hiss / voiced buzz, not English "w" |
| S | [zː] | voiced buzz, never [ʃ] |
| R | [ʁː] | uvular growl, no "er" |
| H | [h] | audible breath, about 0.4 s |
| Z | [ts] | not "tset", not [z] |
| P T K | [pʰ tʰ kʰ] | one release with an audible puff, no vowel |
| B D G | [b d ɡ] | one release, no puff; any vowel after it under ~80 ms and quiet; never "be/de/ge" |

**The listening check of the generated clips must verify:**
1. **Blind identification:** two or more native adults (ideally one Erzieherin or speech therapist) name the letter of each clip in random order; everyone must identify every clip.
2. **Pairs** played back to back are clearly different: B/P, D/T, G/K, F/W, M/N, S/Z, E/I, O/U.
3. **Each clip:** no letter name, no added vowel, right voicing, steady continuants, no clicks, loudness matched to Anna.
4. **Clip, then picture word (Anna):** same sound? (Sonne [z]; Giraffe [g], if used.)
5. **In context:** real sentences, iPad speaker.

**Q3. Order and the "known" rule.** The order starts well (vowels and holdable sounds first, M long before N, E before F), but B and D sit together (P-M1). "Two in practice" is good. The "known" rule is too weak and unspaced (P-I1).

**Q4. Pictures inside the letter.** The evidence (Ehri, Deffner & Wilce 1984; Shmidman & Ehri 2010; DiLorenzo et al. 2011) comes from small, short studies with young non-readers, mostly with lowercase or unfamiliar letters. It depends on a convincing fit and on the picture fading, which the proposed animation does. A forced fit adds nothing: put the picture beside the letter when the shape is weak, and run the naming test (P-M5).

| | Word | In the letter? | Note |
|---|---|---|---|
| A | Apfel | beside | no A-shaped picture with /a/; keep |
| B | Boot | mast = stem, two bellied sails | moderate fit; else Banane beside |
| D | Dino | beside | Drache would fit the app, but starts with Dr- |
| E | Esel | beside | replaces Ente (P-I3) |
| F | Fahne | pole, two pennants, open on the right | must not look like P |
| G | Gabel | beside | keep; avoid Giraffe |
| H | Hängematte | two posts, hammock as crossbar | good; else Hund beside |
| I | Igel | beside | keep |
| K | Katze | beside | Kaktus (one arm up, one down) is weak |
| L | Löwe | beside | keep |
| M | Mond | beside | keep; a gull (Möwe) gets called „Vogel“ |
| N | Nest | beside | keep |
| O | Oma | her round face fills the O | good |
| P | Pony | neck = stem, head = bowl | moderate fit |
| R | Rutsche | ladder = stem, platform = bowl, chute = leg | good |
| S | Sonne / Seepferdchen | beside / curved body = S | Seepferdchen is moderate and a long word |
| T | Turm | battlements overhang widely | the current straight tower picture is not a T |
| U | Ufo | beside | check that 3-year-olds know "Ufo"; Uhu gets called „Eule“ |
| W | Wurm (bent) or Welle | inside the W | a wave may get called „Meer“ |
| Z | Zebra | beside | keep |

About 9 of the 20 letters fit inside the picture. Among the current `LETTER_WORDS`, only Ente must change.

**Q5. Capitals, lowercase and the name.**
- **Capitals through level 3:** easier to tell apart, and what German children see and write first; uppercase is known earlier (Treiman & Kessler 2004).
- **Level 4: pairs** („großes M, kleines m“), same-shape pairs first (O o, S s, U u, W w, Z z, K k, P p); never b, d, p, q together.
- **The name:** keep the parents' choice (ask how the Kita writes it); the mixed-case default is fine. With mixed case, only the capital first letter is a letter friend at Klein, and the name is read as a whole word. At level 4 the name's lowercase letters become the first lowercase pairs.

**Q6. Erste Wörter: suitable for 5-year-olds?** Yes, as a stretch at level 4: blending 3–4 sounds is a last-Kita-year skill. Conditions: words built only from single-letter clips; blend stretched first („Ooommmaaa“, crossfaded clips), with gaps only later; at least one wrong picture starts with the same letter (otherwise it is only an Anlaut task); an oral version comes first in the Musikgarten (Q8).

- **Fine:** Oma, Ufo, Wal, Dino.
- **Not blendable:** Rose, Nase, Hose, Ente, Igel (final schwa, but the E clip is [eː]); Mond, Hund (final d sounds as [t]; Hund also has a short u); Nest (short e, voiceless s, cluster); Turm (short u, vocalised r).
- **Add (new pictures):** Opa (pairs with Oma), Sofa, Lama, Kiwi, Iglu, Hut, Radio, Puma.
- **Avoid:** double letters, a stretching h, digraphs, final b/d/g, the endings -e/-el/-en/-er, and an r after a vowel.

**Q7. Is dropping writing a problem?** Hardly: the motor benefit for letter learning comes from free handwriting with a pen, not from tracing or typing (Longcamp et al. 2005; James & Engelhardt 2012). Keep:
1. Fips writing each letter (start dot, stroke order), replayable in the Buchstabenbuch.
2. An unscored drawing page („Mal etwas, das mit [m] anfängt!“) that keeps the Bilderwand growing.
3. Per-letter prompts for parents (sand, crayons, saying the sound) and, above all, writing the name on paper, an early predictor of reading (NELP 2008).

**Q8. Musikgarten.** The overlap is good if ordered: the garden trains hearing, the tower links it to letters.
- Unlock „Was fängt so an?“ only after success in „Wie fängt es an?“.
- Use the new clips in the garden's help („Mmmond – [m]“); this lifts my round-2 limit (N4).
- One picture word per letter app-wide; add Esel, Rutsche etc. to `SOUNDS`.
- Before Erste Wörter, add oral blending at level 4 in the garden (Fips talks like a robot, the child picks the picture).
- Rename the tower station (e.g. „Welcher Buchstabe?“) so parents do not confuse the two.

## 4. What is good

- **The owner's diagnosis is correct:** judging finger tracing at this age is guesswork.
- **Sounds, not names, and tap-only answers.**
- **The picture-to-letter animation** is the fading the research describes, and the **help brings the picture back** (it teaches rather than only reveals).
- **Jagd** teaches that a letter stays the same in another colour or size.
- **The name above the castle gate** is meaningful print; **the Buchstabenbuch** shows progress without points.
- **Confusable-sound rules reused**, a **staged build with audits**, **honest citations**, and the S/Schlange catch.

## 5. What I could not judge

- **Petra's output**, and whether macOS can produce isolated stops at all.
- **Real children:** how 3-year-olds take to the name and shape tasks, and how fast 4-year-olds learn letters.
- **The pictures:** whether in-letter pictures can be drawn so that both letter and object read clearly.
- **Regional pronunciation** of S, R and Giraffe.
- **How many names P-I2 affects** (estimated from common name lists, not counted).
