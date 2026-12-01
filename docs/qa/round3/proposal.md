# Proposal for review: Schreibturm becomes Buchstabenturm

Status: proposal, nothing built yet (01.12.2026). For the QA panel, round 3.

## Background

Burg Funkelstein is a German iPad learning web app for children aged 3–5 (landscape, no reading needed, everything is spoken by Fips, a little dragon). The general mechanics (rounds of 5 tasks, 4 levels per station, help after mistakes, treasure chest, own castle) are described in `docs/qa/kit-README.md` and `docs/konzept.md`.

The Schreibturm today has five stations, all based on finger drawing: Drachenwege (drag Fips along a road / draw lines), Wellen und Zinnen (waves, zigzags), Formen malen (circle, house, …), Buchstaben (trace capital letters, Groß only) and Mein Name (trace the own name). Code: `js/games/spuren.js`, `drawing.js`, `rhythm.js`, `pen.js`, content `js/content/paths.js`, `letters.js`, `nameletters.js`.

The owner's feedback after trying it on the iPad:
1. Finger tracking does not work properly.
2. Drawing lines and circles has little to do with writing in the end.
3. Request: a full redesign where the child actually learns letters, rather than drawing letters or parts of them.

**Cause of point 1 (found and fixed, commit on the working branch):** every touch reported wider than 46 px counted as a resting palm (`pen.js`, `drag.js`, and "In die Kiste" in `zaehlen.js`). iPad Safari reports touch size as twice iOS's coarse finger radius: a light fingertip about 42 px, a firm or flat finger 63 or 84 px. A firmly pressing finger therefore drew nothing or lost its line, and tapping or dragging could fail in "Farben sortieren" and "In die Kiste" too. The limit is now 100 px everywhere (`isPalm` in `pen.js`); when two contacts arrive almost together, the smaller one draws. Test: `node tools/touchsize.cjs` (the old code fails 5 of 6 checks, the new code passes all). Even with this fixed, finger tracing stays weak at this age: the finger covers the line, and judging a shaky line is guesswork.

## Owner's decisions so far
- The tower is renamed **Buchstabenturm** (the internal place id `schreib` stays, so saved progress is kept).
- **Single letter sounds** (/m/, /s/, …) are generated with the macOS voice **"Petra (Premium)"**. All of Fips' sentences stay with "Anna (Premium)". (The current voice cannot say isolated sounds cleanly; this was an open item.)
- The touch-size fix above.

## Core idea

The tower stops being about drawing. The child gets to know letters one at a time as **letter friends**: what a letter looks like, which sound it makes, which words start with it, and finally their own name built from letters. Every interaction is tapping or dragging (tap-then-tap also works, as in the rest of the app). Nothing depends on tracing accuracy.

The Musikgarten stays the place for **hearing** sounds (syllables, rhymes, "Wie fängt es an?" with pictures only). The Buchstabenturm links those sounds to **letters**.

## Principles
- **Sounds, not letter names:** "Mmm wie Mond", as German schools teach with an Anlauttabelle. Letter names (Em, Es) are not used.
- **Own name first:** children usually know the letters of their own name first, especially the first letter.
- **Few new letters at a time:** at most two letters "in practice" at once; the rest of each round repeats known letters. A letter counts as **known** once the child has found it right on the first try in three different rounds; two misses in a row put it back into practice.
- **Picture inside the letter (embedded mnemonic):** where possible, the picture forms the letter, e.g. T = a tower with a wide top (Turm), F = a flag on its pole (Fahne), W = a wave (Welle). Research with kindergarten children (Ehri, Deffner & Wilce 1984 and later studies) found that a picture integrated into the letter's shape helps letter–sound learning more than a picture beside it. Where no shape fits, the picture sits next to the letter. Note: the first draft also said "S = snake" — that does not work in German, because Schlange starts with /ʃ/.
- **Letters always look the same:** thick school print drawn from the existing letter stroke data (`letters.js`). Capitals only; lowercase is considered for level 4. (Exception: "Mein Name" already shows the name in school form, e.g. "Lena", if the parents chose that.)
- **Gentle help stays as in the rest of the app:** hint after a miss, answer glows after two; never a "wrong" sound that shames.

## Stations

Levels: 1–2 = "Klein" (about 3 years), 3–4 = "Groß" (about 4–5 years).

### 1. Buchstaben-Freunde (`schreib-buchstaben`, reused id)
- **Introduction of a new letter** (first task of a round when a new letter is due): the picture turns into the letter (animation), Fips writes the letter slowly with an animated pen (no tracing by the child), the letter "says" its sound (Petra), Fips says the word.
- **Then:** "Wo ist …?" — 2–4 letter cards, the child taps the right one. Tapping any card plays that card's sound.
- **Round:** 5 tasks — new letter twice, three review letters (weakest / least recently seen first).
- **Klein:** only letters of the child's own name (at most the first four different letters in name order); without a name A, M, O. Two cards; the other card is a clearly different shape.
- **Groß:** all letters over time; level 3 three cards, level 4 four cards, look-alikes (E/F, M/N, P/R/B, O/Q) only at level 4.
- Help after a miss: the letter's picture appears over the right card.

### 2. Buchstaben-Jagd (`schreib-jagd`, new)
- A castle picture with letters on flags, shields, barrels, in different colours and sizes: "Such alle …!" The child taps every matching letter.
- **Klein:** 2 to find among 3 others. **Groß:** 3–4 among 8; look-alikes at level 4.
- Teaches that a letter stays the same letter in another colour or size.

### 3. Was fängt so an? (`schreib-anlaut`, new, Groß only)
- Picture plus word: "Mond. Womit fängt Mond an?" — the child picks the first letter from 2 (level 3) or 3 (level 4) cards.
- Reverse version: a letter is shown and sounded; the child picks the picture that starts with it.
- Only letters the child has already met; never easily confused sounds together (same rule set as the Musikgarten: F/W, M/N, T/D, B/P, G/K, S/Sch).

### 4. Mein Name (`schreib-name`, reused id, needs a name from the parents)
- Build the own name from letter tiles (drag or tap-then-tap). Find the own name among three name cards.
- **Klein:** first three letters onto their shadows (shape matching), next round the next part.
- **Groß:** whole name into empty slots with the name shown above; one extra tile; at level 4 from memory with a "peek" button.
- When the whole name is built the first time, it appears above the gate of the child's own castle.

### 5. Erste Wörter (`schreib-woerter`, new, level 4 only)
- Fips sounds out a short word made only of known letters while the letters light up one by one (O – M – A), then the child picks the matching picture from three.
- Candidate words with existing pictures: Oma, Ufo, Wal, Rose, Nase, Hose, Dino, Nest, Mond, Hund, Igel, Ente, Turm.

### Buchstabenbuch (not a round)
- Every letter the child has met gets a page with its picture; tapping plays the sound and the word. Opened from the tower; it is the visible progress.
- The Elternbereich shows the same list: known letters, letters in practice.

## Letter order
Own name first, then: A M O L S I E U R N F T W H B D K P G Z.
Look-alikes and confusable sounds are kept apart (M well before N, E before F, B/D/P spread out). C, Q, V, X, Y, J and the umlauts stay out, as now. Current picture words per letter (`LETTER_WORDS` in `js/content/texts.js`): Apfel, Banane, Dino, Ente, Fahne, Gabel, Hund, Igel, Katze, Löwe, Mond, Nest, Oma, Pony, Rose, Sonne, Turm, Ufo, Wal, Zebra. Sound groups for the Musikgarten: `SOUNDS` and `SOUND_CONFUSE` in `js/content/words.js`.

## Draft sentences (Anna; [S] = the letter's own sound clip by Petra)
- Introduction: „Schau mal, aus dem Turm wird ein Buchstabe! Er klingt so: [T]. [T] wie Turm."
- Find: „Wo ist [T]? Wie bei Turm." — Done: „Ja! [T] wie Turm."
- Jagd: „Such alle [T]! Wie bei Turm."
- Anlaut: „Mond. Womit fängt Mond an?" — reverse: „[M]. Was fängt so an?"
- Name: „Leg deinen Namen!" — „Wo steht dein Name?" — „Dein Name steht jetzt über dem Burgtor!"
- Erste Wörter: „Hör gut zu: [O] – [M] – [A]. Was ist das?"
Option to judge: instead of mixing voices inside one sentence, the letter cards themselves "speak" with Petra (the letters' own voice) and Fips never says a sound himself.

## What goes
- Drachenwege, Wellen und Zinnen, Formen malen and letter tracing are removed with their code (drawing and rhythm scoring). Their saved progress is dropped; drawings already on the castle's drawing wall stay.
- For pre-writing, the Elternbereich suggests crayons and paper.

## What it needs
- About 20 single-sound clips (Petra) plus new sentences (Anna), generated on the owner's Mac as usual.
- About 20 new letter-friend pictures in the existing SVG style.

## Build order
1. Buchstaben-Freunde, Mein Name, letter progress model, Buchstabenbuch; remove the drawing stations.
2. Buchstaben-Jagd, Was fängt so an?, all letter-friend pictures.
3. Erste Wörter and possibly lowercase at level 4.
Each stage: play-throughs on all levels, an audit of distractors (no look-alikes or confusable sounds where not intended), then the panel again.
