# Buchstabenturm proposal: review by a Kita teacher (round 3)

Basis: the proposal, kit README, `konzept.md` §3 and §16–19, my round-2 report, the content and art files, `spuren.js`, `eltern.js`, `gen-audio.py`. I rendered every picture in the browser and ran `cleanName` on 38 real children's names (`scratchpad/panel3/k/`). Nothing in the repository was changed.

## 1. Verdict

**Yes to the direction, not yet to the details.** Tapping letters, sounds instead of names, the own name first, pictures inside letters and a Buchstabenbuch: that is how a good Vorschulgruppe and early Klasse 1 work, and I would recommend it for 4- and 5-year-olds. Before building, two things must change: "letters of your own name" breaks or teaches wrong sounds for many common names (Jonas, Max, Clara, Sophie, Theo), and a sound in a second voice inside Fips' sentence ("Wo ist [t]?") won't reach a child without an adult. Four picture words (Wal, Pony, Rose, Nest) will be named differently, and Klein asks too much of 3-year-olds.

## 2. Findings: 2 Critical, 8 Important, 7 Minor

### Critical

**K-C1 Own name: some letters have no sound, others make a different sound.**
- *Problem:* Klein builds letter friends from "the first four different letters" of the name. Many common names contain letters with no picture and no sound: Jonas, Jakob, Johanna (J); Max, Felix (X); Clara, Luca, Chiara, Charlotte (C); Eva, Valentina (V); Yusuf, Zeynep, Henry (Y); Ömer (Ö). In other names the letter doesn't make its usual sound: Sophie (P and H say /f/), Theo (silent H), Noah and Hannah (final H), Paul (A is part of "au").
- *Why it matters:* Theo would learn "[h] wie Hund" from a name in which he never hears /h/. Parents notice at once.
- *Fix:*
  - At Klein, use **only the first letter**, and only when its usual sound really starts the name. Otherwise start with A, M, O.
  - Show the other name letters as shapes only ("Der ist auch in deinem Namen!") and never sound out the name.
  - Add **J** (Jacke or Jo-Jo) as a full letter friend; /j/ is regular and very common in names.
  - In "Mein Name", treat C, V, X, Y, Q, Ä, Ö, Ü as shape-only tiles.
  - In the Elternbereich, play the first sound and ask: „So fängt der Name Ihres Kindes an – stimmt das?"

**K-C2 Sounds inside Fips' sentences, two voices in one sentence.**
- *Problem:* „Wo ist [t]? Wie bei Turm." and „Such alle [t]!" put Petra's 50–150 ms burst inside Anna's question. „alle [t]" isn't German.
- *Why it matters:* the burst is easily missed and the sentence melody breaks.
- *Fix:* take the proposal's option: **letters speak, Fips frames.** A sound comes only at the end of a complete Fips sentence or between two complete ones. It plays twice, from a visible source (the glowing card, or a small horn next to Fips). Fips never says a sound. Wording in Q1.

### Important

**K-I1 Picture words children will name differently.**
- *Problem:* the **Wal** looks like a fish ("Fisch" starts with F, the sound W is confused with). The **Pony** is called "Pferd" or "Einhorn". The **Rose** is "Blume" to most 3–4-year-olds. The **Nest** shows big eggs ("Eier"). The proposal also names "a wave" for W but lists "Wal" as the word.
- *Why it matters:* the key word is the anchor for the sound.
- *Fix:* W = Wurm, P = Pilz (the picture exists), R = Rakete, N = Nase. Use one key word per letter everywhere. Table in Q3.

**K-I2 Sound clips must match the key word.**
- *Problem:* "Ente" starts with a short [ɛ], but E in Lena, Emil and Leon is a long [eː]. Anna's "Sonne" starts with a voiced [z].
- *Fix:* use vowel words with a long, stressed vowel (Igel, Oma and Ufo already are): **Esel** instead of Ente, or keep Ente and record [ɛ]. Record S the way Anna says the start of "Sonne". Check every pair: Petra's sound, then Anna's word, and listen for a match.

**K-I3 Klein is too much for 3-year-olds.**
- *Problem:* 3-year-olds can recognise their own letter and match shapes, but not link isolated sounds to four letters.
- *Fix:* Klein = the first letter of the name plus A, M, O, with **one** new letter at a time. At level 1 the picture stays faintly inside the letter; at level 2 it fades (this fading is the point of Ehri's method). Offer Buchstaben-Freunde only from level 2. Mein Name and the Jagd are fine at Klein.

**K-I4 Mein Name must end with the whole name.**
- *Problem:* "first three letters, next round the next part": the child never sees the finished name.
- *Fix:* at Klein the child places 2–3 tiles, the rest are already in place, and every round ends with „Das ist dein Name!". Tiles use the case of the displayed name (L e n a).

**K-I5 Names lose letters, and the result goes over the gate.**
- *Problem:* `cleanName` turns **Ayşe into "Aye", Łucja into "Ucja", Šimon into "Imon" and Zoë into "Zo"**. Parents are told "Zeichen außer Buchstaben … werden weggelassen", but ş is a letter.
- *Fix:* map ş→s, ğ→g, ı→i, ł→l, č/ć→c, š/ś→s, ž/ż→z, ë→e. Show parents the result and let them correct it before the name goes on the gate.

**K-I6 Erste Wörter: the candidate words can't be blended from single sounds.**
- *Problem:* Rose, Nase, Hose, Ente and Igel end in a weak -e or -el, so the E clip produces "Rosee". Mond and Hund end in [t]. In Turm the R hardly sounds. And O. M. A. played with gaps is three noises, not a word.
- *Fix:* Oma, Opa, Ufo, Wal, Dino, Hut, Sofa, Lama, Limo, Kamel; sounds almost without gaps, then once more closer together.

**K-I7 The letter order breaks its own rule.**
- *Problem:* B (15), D (16) and P (18) sit almost together, and K (17) and G (19) are close.
- *Fix:* e.g. A M O L S I E U R N F T B H W K D Z P G, then J. Above all, enforce in code that confusable pairs (M/N, E/F, F/W, B/D/P/R, T/D, G/K) are never both in practice, since names reorder everything ("Mina").

**K-I8 "Known" is inflated at Klein and invites pressure.**
- *Problem:* with two cards, pure guessing reaches "three first-try successes" one time in eight.
- *Fix:* count "known" only from tasks with 3+ cards or a sound-only prompt. In the Elternbereich write „Diese Buchstaben hat Ihr Kind schon kennengelernt", without counts or "noch nicht".

### Minor

- **K-M1 Was fängt so an?** At level 4 use non-key words (Maus, not Mond), or the child only recalls the pair. Cards without pictures; in the reverse task Fips names every picture first. Giraffe is often "Schiraffe": use Gans for G.
- **K-M2 Jagd:** don't rotate letters (N turned on its side is Z); tilt them at most 15°. Keep the background calm and the letters at least about 2 cm high.
- **K-M3 Pictures:**
  - A flag on its pole reads as P, so draw F with two pennants.
  - The orange cat looks like a "Fuchs"; make it grey or tabby.
  - The bath duck becomes a "Quietscheente"; draw a real duck.
- **K-M4 Writing animation:** M and N start bottom left; most Druckschrift courses start at the top.
- **K-M5 Drawing wall** stops growing: keep unscored free painting in the castle.
- **K-M6 Elternbereich:**
  - The current text says the voice can't speak sounds; replace it (Q6).
  - "Was fängt so an?" and the Musikgarten's "Wie fängt es an?" are easily confused in the parents' table. Call the tower station "Erster Buchstabe".
- **K-M7 Level 4:** lowercase and Erste Wörter together are too much at once. Show lowercase only as a partner on each Buchstabenbuch page ("M m") and in the name, without testing it.

## 3. Answers

### Q1 Sentences

Fips never says a sound or a consonant's name (no "Em", "Te", "das T"); he says "der/dein Buchstabe". [x] = the letter speaks (Petra).

| Draft | Problem | Proposed wording |
|---|---|---|
| „Schau mal, aus dem Turm wird ein Buchstabe! Er klingt so: [T]. [T] wie Turm." | Good. Needs a version for letters without an embedded picture. | „Schau mal! Aus dem Turm wird ein Buchstabe." (or „Schau mal! Ein neuer Buchstabe.") – Fips writes it – „Hör mal, wie er klingt!" – [t] … [t] – „Wie Turm!" |
| „Wo ist [T]? Wie bei Turm." | Sound inside the question. "Wie bei Turm" means nothing to a 3-year-old. | „Wer macht so?" – [t] … [t] (children know this pattern from animal sounds) |
| „Ja! [T] wie Turm." | Works as a dialogue. | Card: [t] – „Ja! Wie Turm!" |
| „Such alle [T]! Wie bei Turm." | „alle [t]" isn't German. | Fips holds up the letter, it says [t]: „Such alle, die genauso aussehen!" Each find plays [t]. End: „Alle gefunden!" |
| „Mond. Womit fängt Mond an?" | "Womit" is hard for 4-year-olds and DaZ children. „Mit welchem Buchstaben" is long. | „Mond! Wie fängt Mond an? Tipp auf den Buchstaben!" Right answer: [m] – „Mond!" |
| „[M]. Was fängt so an?" | Fine if the pictures are named first. | „Mond. Haus. Fisch." – [m] … [m] – „Was fängt so an? Tipp auf das Bild!" |
| „Leg deinen Namen!" | Unclear for 3-year-olds. | Klein: „Das ist dein Name! Zieh jeden Buchstaben auf seinen Schatten." Groß: „Leg deinen Namen nach!" Level 4: „Weißt du noch, wie dein Name aussieht? Leg ihn!" |
| „Wo steht dein Name?" | Natural. | Keep. Then: „Ja! Da steht dein Name." |
| „Dein Name steht jetzt über dem Burgtor!" | Natural. | „Schau mal! Jetzt steht dein Name über dem Burgtor." |
| „Hör gut zu: [O] – [M] – [A]. Was ist das?" | Fips would make sounds. "Was ist das?" asks the child to speak, not tap. | „Hör gut zu!" – the letters light up and speak [o][m][a], twice – „Welches Bild ist das? Tipp drauf!" |

### Q2 Kita and Klasse 1 today

**In the Kita** there is no formal teaching: name cards, a writing corner, "Ich sehe was … und das fängt mit mmm an". In the last year, phonological training ("Hören, lauschen, lernen", with a letter add-on), often with the Grundschule's Anlauttabelle on the wall. "Buchstabe der Woche" exists but is debated; some groups use Lautgebärden.

**In Klasse 1** a Fibel course (1–2 letters a week, key picture, often a Lautgebärde) runs alongside an Anlauttabelle; sounds first, the ABC with names later; both cases together ("M m") in Druckschrift or Grundschrift, whose capitals are identical.

**Fit:** good. Small conflicts:
- capitals only (K-M7)
- long or short vowel sounds (K-I2)
- stroke starts in the animation (K-M4)
- key words that differ from the school's table. This is harmless if parents are told that the sound stays the same.

### Q3 Picture words (rendered)

| Letter | Word | Verdict | Suggestion |
|---|---|---|---|
| A B D G H I L M S | Apfel, Banane, Dino, Gabel, Hund, Igel, Löwe, Mond, Sonne | Known, clear, regionally neutral, clean first sound | Keep, picture beside the letter |
| E | Ente | [ɛ] doesn't match [eː]; drawn as a bath duck | Esel |
| F | Fahne | Good | Two pennants form the F |
| N | Nest | Children say "Eier" | Nase, drawn in a simple face (the lone nose in `pics.js` can read as a drop) |
| O | Oma | Good; Fips names it | The round face forms the O |
| P | Pony | Children say "Pferd"; the ear tuft looks like a horn ("Einhorn") | Pilz (the existing fly agaric is unmistakable) |
| R | Rose | Children say "Blume" | Rakete |
| T | Turm | Good; the current tower is a block, not a T | Redraw: slim tower with a wide top = T |
| U | Ufo | Fine from 4 | Keep |
| W | Wal | Children say "Fisch" | Wurm bent into a W |
| Z | Zebra | Good | Z-shaped stripes |
| J (new) | – | Needed for names | Jacke or Jo-Jo |

### Q4 Own name

At 3 children know their Garderobe symbol and see the name as a picture; at 4 they find their name card, mostly by the first letter (Lena/Leon mix-ups); at 5 most write it, usually in capitals, often mirrored. For the station:
- Mixed case ("Lena") is the right default, with capitals as an option. Tiles always follow the case shown.
- Distractor names at Klein start with other letters; at level 4 they share the first letter.
- The name over the gate works like the name sign at the Garderobe: put the child's figure beside it and spell it correctly (K-I5).
- At Klein, first show the child's initial on the castle flag: „Das ist dein Buchstabe!"

### Q5 Two voices

Children accept several voices when each belongs to a visible character, and are confused when one character changes voice mid-sentence (K-C2). An isolated /m/ has little voice character; the difference will show mostly on vowels.

**What to listen for (on the iPad speaker):**
- No letter names (Em, Te, Ka, Ef, Zett, Er).
- B D G K P T are one short burst with no "ö" after it. B–P, D–T and G–K must be clearly different.
- M N L S F W R are steady, about 0.6 s, with no "ö" or "hm" around them. W buzzes and F hisses. S isn't "sch". Z is "ts".
- H is an audible breath, not "ha" (`gen-audio.py` boosts at most 4 dB; its 15 ms fade can cut short bursts).
- Vowels are pure and closed ([oː] as in Oma), with no glide.
- M and N may be faint on the iPad speaker.

Try 3–4 clips on real children before generating all.

### Q6 Elternbereich

> Fips' Buchstaben sprechen ihren Laut, nicht ihren Namen: „mmm", nicht „Em" – wie in der Schule. m, n, l, s, f, w, r, h dürfen lang klingen; b, d, g, k, p, t sind ein kurzer Knall ohne „ö". In der Schule gibt es vielleicht andere Bilder (A wie Affe) – der Laut bleibt gleich. Benutzt Kita oder Schule Lautgebärden, machen Sie sie mit. Name: groß anfangen, dann klein (Lena). Großbuchstaben und gespiegelte Buchstaben sind mit vier und fünf normal – loben statt verbessern. Suchen Sie „seinen" Buchstaben auf Schildern und Packungen, und lesen Sie jeden Tag vor. Malen mit dicken Wachsmalstiften, Kreide, Kneten und Schneiden bereiten die Hand vor; Wischen auf dem Bildschirm übt den Stiftgriff nicht. Ihr Kind muss vor der Schule weder lesen noch schreiben können.

### Q7 What is missing

- **Lautgeschichten**, one line per Buchstabenbuch page: „mmm – lecker", „fff – die Katze faucht", „rrr – der Hund knurrt", „iii – eine Spinne!".
- **Lautgebärden:** only in the Elternbereich, because the systems differ between schools. Optionally the letter could show its mouth shape.
- **No ABC song**, because it teaches letter names.
- **The child's first letter** on the castle flag; **J**; **free painting** in the castle.
- **Siblings sharing one iPad:** only one name can stand over the gate.

## 4. What is good

- Tapping instead of tracing scores; sounds, not names; a picture word for every letter.
- The picture inside the letter, which also appears as help.
- Few new letters at a time with review; A, M, O is a good start.
- The Musikgarten trains hearing the sounds and the tower links them to letters: the combination that prepares children for reading.
- "Wo steht dein Name?" and the name over the gate.
- Anlaut tasks only at Groß, and the crayons-and-paper advice for parents.

## 5. What I could not judge

- The Petra clips (not generated yet), the new pictures and the picture-to-letter animation.
- Whether 3–4-year-olds understand that the letter is speaking. This needs a test with real children, including DaZ children.
- Which Druckschrift course and Anlauttabelle the local schools use.
- The Ehri research (not checked) and how fast children reach "known" in daily play.
