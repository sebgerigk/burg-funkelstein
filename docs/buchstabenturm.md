# Buchstabenturm – Konzept, 2. Fassung

Stand: 01.12.2026 · Status: Konzept nach dem QA-Panel (Runde 3), noch nicht gebaut.
Grundlage: der erste Vorschlag (`docs/qa/round3/proposal.md`) und die drei Berichte in `docs/qa/reports3/`
(Frühpädagogik P-…, UI/UX U-…, Erzieherin K-…). Alle drei Prüfer: bauen, mit den Änderungen unten.

Der Schreibturm heißt jetzt **Buchstabenturm**. Das Kind malt nicht mehr, es lernt Buchstaben kennen:
wie sie aussehen, wie sie klingen, welche Wörter mit ihnen anfangen – und am Ende legt es seinen eigenen Namen.
Alles ist Antippen oder Ziehen. Der Musikgarten bleibt der Ort zum **Hören** (Silben, Reime, Rhythmus, hoch und tief);
der Buchstabenturm verbindet die Laute mit **Buchstaben**. „Wie fängt es an?" ist schon hierher umgezogen
(`schreib-anlaut`, 13.12.2026).

---

## 1. Grundsätze

- **Die Buchstaben sprechen selbst, Fips rahmt** (K-C2, U-I5, P-Q2). Der Laut kommt nie mitten in Fips' Satz,
  sondern zwischen zwei ganzen Sätzen, **zweimal**, aus einer sichtbaren Quelle (der Buchstabe oder die Bildkarte
  pulsiert, Schallbögen). Fips' Mund bleibt dabei zu, er schaut hin. Die Buchstaben haben ihre eigene Stimme
  (Petra), Fips spricht wie immer mit Anna.
- **Laute, keine Namen.** Fips sagt nie „Em", „Te" oder „das T", sondern „der Buchstabe", „dein Buchstabe".
- **Großbuchstaben.** Auf Stufe 4 steht im Buchstabenbuch und im Namen der kleine Partner dabei („M m"),
  ohne Aufgaben dazu (K-M7).
- **Wenige Buchstaben auf einmal, verteilt geübt** (P-I1). Wiederholung über Tage, nicht in einer Sitzung.
- **Bild im Buchstaben, wo es passt** (Ehri u. a.). Wo die Form nicht passt, steht das Bild daneben (P-Q4).
- **Ein Schlüsselwort je Buchstabe, in der ganzen App** (K-I1, P-Q8) – auch im Musikgarten.
- **Antworten sind Antippen oder Ziehen.** Ein Klang beim Antippen einer Karte ist Rückmeldung, kein Erkunden
  (U-I6): richtig → Laut und Lob; falsch → der Laut dieser Karte, dann noch einmal der gesuchte.
- **Hilfe wie überall:** 1. Fehler → der gesuchte Laut noch einmal; 2. Fehler → das Bild erscheint auf der
  richtigen Karte, sie leuchtet. Nie ein beschämender Ton.

## 2. Schritt 0: die Laute

Ohne gute Laute wird nichts gebaut (P-C1). Werkzeug: `python3 tools/laute.py` auf dem Mac – erzeugt mehrere
Versuche je Buchstabe mit „Petra (Premium)", zeigt sie auf einer Seite zum Anhören, nimmt bei Bedarf selbst auf,
prüft Paare und macht einen Blindtest; „Fertig" schreibt `assets/audio/laute/` mit `index.json`.

| Buchstaben | Laut | So muss er klingen |
|---|---|---|
| A E I O U | [aː eː iː oː uː] | lang, gleichmäßig, 0,6–0,8 s, rein (kein Gleiten) |
| M N L | [mː nː lː] | gesummt, kein Vokal davor oder danach |
| F / W | [fː] / [vː] | zischt (stimmlos) / summt (stimmhaft), kein englisches w |
| S | [zː] | summt wie der Anfang von „Sonne", nie „sch", nie „Es" |
| R | [ʁː] | hinten geknurrt, kein „er" |
| H | [h] | hörbarer Hauch, etwa 0,4 s |
| J | [j] | wie der Anfang von „Jacke", kein „Jot" |
| Z | [ts] | kurz, kein „Zett" |
| P T K | [pʰ tʰ kʰ] | ein Knall mit hörbarer Luft, kein Vokal |
| B D G | [b d ɡ] | ein weicher Knall; höchstens ein ganz kurzes, leises ö |

**Hörprüfung** (auf der Seite eingebaut):
1. Blindtest: Zwei Erwachsene (am besten eine Erzieherin) erkennen jeden Laut in zufälliger Reihenfolge.
2. Paare klar verschieden: B/P, D/T, G/K, F/W, M/N, S/Z, E/I, O/U.
3. Kein Buchstabenname, kein angehängtes ö, richtige Stimmhaftigkeit, ohne Knacken, so laut wie Anna.
4. Laut, dann Schlüsselwort (Anna): derselbe Anfang?
5. Im Zusammenhang am iPad-Lautsprecher (beim Bauen von Stufe 1).

Ein Buchstabe ohne geprüften Laut kommt im Spiel nicht vor.

## 3. Buchstaben und Schlüsselwörter

21 Buchstaben (neu: **J**, wegen der vielen Namen mit J). C, Q, V, X, Y und die Umlaute haben keinen Laut;
sie erscheinen nur als Form (im Namen, in der Jagd als Ähnlicher).

| | Wort | Bild | Hinweis |
|---|---|---|---|
| A | Apfel | daneben | |
| B | Banane | daneben | |
| D | Dino | daneben | |
| E | **Esel** (statt Ente) | daneben | langes e passt zum Laut (P-I3, K-I2) |
| F | Fahne | **im Buchstaben**: Stange mit zwei Wimpeln | darf nicht wie P aussehen (K-M3, U-M3) |
| G | Gabel | daneben | nicht Giraffe („Schiraffe") |
| H | Hund | daneben | |
| I | Igel | daneben | |
| J | **Jacke** (neu) | daneben | |
| K | Katze | daneben | grau oder getigert, nicht orange (sonst „Fuchs") |
| L | Löwe | daneben | |
| M | Mond | daneben | |
| N | **Nase** (statt Nest) | daneben, in einem Gesicht | Nest zeigt Eier („Eier") |
| O | Oma | **im Buchstaben**: ihr rundes Gesicht | |
| P | **Pilz** (statt Pony) | daneben | Pony heißt „Pferd" oder „Einhorn" |
| R | **Rutsche** (statt Rose) | **im Buchstaben**: Leiter, Plattform, Rutschbahn | Rose heißt „Blume" |
| S | Sonne | daneben | |
| T | Turm | **im Buchstaben**: schlanker Turm, oben breit | der jetzige Turm ist kein T |
| U | Ufo | daneben | ab vier bekannt |
| W | **Wurm** (statt Wal) | **im Buchstaben**: gebogen | der Wal sieht aus wie ein Fisch |
| Z | Zebra | **im Buchstaben**: Z-förmige Streifen | |

Jedes neue Bild wird mit einem Kind geprüft („Was ist das?"): Das Wort, das es von selbst sagt, muss mit dem
Buchstaben anfangen (P-M5).

**Reihenfolge:** eigener erster Buchstabe, dann A M O L S I E U R N F T B H W K D Z P G J. Wichtiger als die
Liste: Partner sind **nie gleichzeitig in Übung** – E/F, M/N, B/D/P/R, F/W, T/D, G/K, S/Z (P-I1, K-I7). Das gilt
auch, wenn der Name die Reihenfolge ändert (Mina: erst M, N viel später).

## 4. Klein (Stufe 1–2): der eigene Buchstabe

Dreijährige lernen zuerst „ihren" Buchstaben als Form (P-C2, K-I3). Deshalb:
- **Nur der erste Buchstabe des Namens**, und nur, wenn sein Laut den Namen wirklich beginnt (nicht bei Ch-, Ph-,
  Sch-, St-, Sp-, Th- …; nicht bei C, V, X, Y, Q, Umlaut). Sonst A, dann M, dann O. Danach höchstens **ein**
  weiterer Buchstabe zur Zeit.
- **Stufe 1:** nur Formaufgaben (deinen Buchstaben finden, Jagd, Name auf die Schatten). Der Laut ist dabei,
  aber nie die Frage: „Das ist dein Buchstabe!" – [l] … [l] – „Damit fängt dein Name an."
- **Stufe 2:** „Wer macht so?" – [m] … [m] – zwei Karten.
- **Kein Zählen von „kann ich" bei Klein**, keine Zahlen im Elternbereich.

## 5. Groß (Stufe 3–4): das Lernmodell

- Ein Buchstabe ist **neu**, **in Übung** oder **sicher**. Höchstens zwei in Übung, höchstens ein neuer am Tag.
- **Sicher:** auf Anhieb gefunden in drei Runden an mindestens zwei Tagen, mindestens einmal mit drei oder mehr
  Karten oder in der Jagd bzw. bei „Erster Buchstabe". Mit zwei Karten kommt man sonst durch Raten zu oft durch
  (Simulation: ein Drittel nach drei Runden).
- **Wiederholen** nach 1, 3, 7, 14 Tagen, Schwächstes und Überfälliges zuerst. Ein Fehler: eine Stufe zurück;
  zwei Fehler in verschiedenen Runden: wieder in Übung.
- **Abkürzung für Fünfjährige:** Vor der Einführung „Kennst du den schon?" mit vier Karten; zweimal auf Anhieb in
  zwei Runden → gleich zum Wiederholen.
- Eine Runde: 5 Aufgaben – der neue Buchstabe zweimal, drei Wiederholungen.

## 6. Stationen

Neue ids (alte bleiben nicht stehen, sonst fehlt die Zeige-Hand und die Fußspur führt falsch, U-I10).
Sie öffnen sich nach dem Lernstand, nicht nach der Reihenfolge.

| id | Station | ab |
|---|---|---|
| `schreib-freunde` | **Buchstaben-Freunde** | immer (Klein: dein Buchstabe) |
| `schreib-jagd` | **Buchstaben-Jagd** | 3 Buchstaben kennengelernt (Klein: 1) |
| `schreib-meinname` | **Mein Name** | Name eingetragen |
| `schreib-anfang` | **Erster Buchstabe** | Groß, 4 Buchstaben kennengelernt, „Wie fängt es an?" (`schreib-anlaut`) geschafft |
| `schreib-woerter` | **Erste Wörter** | Stufe 4, 6 sichere Buchstaben mit Vokal |

### 6.1 Buchstaben-Freunde
- **Einführung höchstens 6 s ohne Antippen** (U-I4): Der Buchstabe zeichnet sich über das Bild (Strich für Strich,
  Startpunkt oben), Anna: „Schau mal! Aus dem Turm wird ein Buchstabe." (ohne Bild im Buchstaben: „Schau mal!
  Ein neuer Buchstabe.") Dann wackelt der Buchstabe: „Tipp mal drauf!" – das Kind tippt: [t] … [t] – „Wie Turm!"
- Spätere Runden: 1 s das Bild, dann [t] – „Wie Turm!" (etwa 2 s). Wiederholte Buchstaben: nichts extra.
- **Finden:** oben in der Mitte die Bildkarte (16 vmin) – sie pulsiert und spricht [t] … [t]; Fips: „Wer macht so?"
  2–4 Buchstabenkarten (22 vmin; bei vier 169 px, die Buchstaben 25 mm hoch), eine Farbe für alle.
- Klein Stufe 1: „Wo ist dein Buchstabe?" – zwei klar verschiedene Formen.

### 6.2 Buchstaben-Jagd
- Fips hält den Buchstaben hoch, er spricht [t] … [t]: „Such alle, die genauso aussehen!" Jeder Fund spricht [t]
  und fliegt in einen von N Ringen oben rechts (man sieht, wie viele noch fehlen). Zum Schluss: „Alle gefunden!"
- Raster 4 × 3 mit leichtem Versatz (≤ 20 %), je Feld ein Träger (Fahne, Schild, Fass), Trefferfläche ≥ 15 vmin.
- Buchstaben **aufrecht und still** (≤ 10° geneigt), nie gespiegelt oder gedreht; gleich dicke Striche
  (14 % der Höhe, mindestens 8 px), Farbe ≥ 3:1 zum Träger.
- Klein: 5 Träger à 18 vmin, 2 zu finden. Groß: höchstens 10, 3–4 zu finden; Ähnliche nur auf Stufe 4 und nicht
  in der kleinsten Größe. Q darf hier als Ähnlicher vorkommen.
- Hilfe nicht nach zwei Fehlern insgesamt, sondern nach zwei Fehlern hintereinander.

### 6.3 Mein Name
- Kacheln in der Schreibweise des Namens („L e n a" oder „LENA"). **Die Plätze füllen sich von links**: Jede
  Kachel, die auf den Streifen gezogen oder danach angetippt wird, kommt an den nächsten Platz (wie bei „Was kommt
  zuerst?"). Gleiche Buchstaben sind austauschbar, I und l zählen nach Form; der Bindestrich steht schon da.
- **Jede Runde endet mit dem ganzen Namen:** „Das ist dein Name!" (K-I4).
- Klein: 2–3 Kacheln selbst, der Rest steht schon. Groß: höchstens 6 Kacheln je Runde (17 vmin); der ganze Name
  auf einmal nur bis 8 Buchstaben. Stufe 4: aus dem Kopf, mit „Schau mal"-Knopf (≥ 12 vmin, weit weg von den Kacheln).
- „Wo steht dein Name?": drei Namenskarten **untereinander** (14 vmin hoch, 80 % breit); Klein mit anderen
  Anfangsbuchstaben, Stufe 4 mit demselben.
- Buchstaben ohne Laut sind nur Form; der Name wird nie lautiert (Sophie, Chiara).
- **Der Name an der Burg:** ein Holzschild zwischen den Türmen (bis 50 vmin breit, Buchstaben 5 vmin, bei
  12 Buchstaben mindestens 3,5 vmin). Beim ersten Mal fliegen die Buchstaben einzeln herein; bei Klein wächst das
  Schild mit jedem Stück (fehlende grau). Antippen: Die Buchstaben hüpfen, Fips: „Das ist dein Name!"
  Bei Klein steht vorher schon der erste Buchstabe auf der Burgfahne: „Das ist dein Buchstabe!"

### 6.4 Erster Buchstabe (Groß)
- „Mond! Wie fängt Mond an? Tipp auf den Buchstaben!" – richtig: [m] – „Mond!" Karten ohne Bilder.
- Umgekehrt: Fips nennt erst die Bilder („Mond. Haus. Fisch."), dann spricht der Buchstabe [m] … [m]:
  „Was fängt so an? Tipp auf das Bild!"
- Stufe 4 mit anderen Wörtern als den Schlüsselwörtern (Maus statt Mond). Nur kennengelernte Buchstaben, nie
  verwechselbare Laute zusammen (Regeln des Musikgartens plus S/Z).

### 6.5 Erste Wörter (Stufe 4)
- Nur Wörter aus einzelnen Lauten: **Oma, Opa, Ufo, Dino, Hut, Sofa, Lama, Kiwi, Iglu, Radio, Puma, Limo**
  (P-I4, K-I6). Nicht: Rose, Nase, Hose, Ente, Igel (Schwa am Ende), Mond, Hund (d klingt wie t), Nest, Turm.
- „Hör gut zu!" – die Buchstaben leuchten nacheinander und sprechen, gedehnt und fast ohne Pausen, dann noch einmal
  dichter – „Welches Bild ist das? Tipp drauf!" Ein falsches Bild fängt mit demselben Buchstaben an.
- Vorher im Musikgarten (Stufe 4): Fips spricht wie ein Roboter („O-m-a"), das Kind tippt das Bild.

### 6.6 Buchstabenbuch
- Ein Buch unten rechts im Turm (leuchtet „+1" nach einem neuen Buchstaben), auch von der Burg aus erreichbar.
- Ein Raster (6 × 4, Felder 130 px): die kennengelernten Buchstaben und 2–3 Umrisse der nächsten.
- Antippen: groß mit Bild, Laut und Wort, Fips schreibt ihn noch einmal, eine Lautgeschichte („mmm – lecker",
  „fff – die Katze faucht"); auf Stufe 4 mit kleinem Partner. Schließen oben rechts.

## 7. Was sonst dazugehört

- **Namen richtig übernehmen** (P-I2, K-I5): Akzente und Sonderzeichen werden umgewandelt statt weggelassen
  (Ayşe → Ayse, Łucja → Lucja, Zoë → Zoe; heute: „Aye", „Ucja", „Zo"). Die Eltern sehen das Ergebnis und können es
  ändern, bevor der Name an die Burg kommt. Sie hören den ersten Laut und bestätigen: „So fängt der Name Ihres
  Kindes an – stimmt das?"
- **Freies Malen in der Burg**, ohne Bewertung – die Bilderwand wächst weiter (P-I7, K-M5).
- **Elternbereich:** Text zu Lauten (wie in der Schule, „mmm", nicht „Em"; andere Bilder in der Schule sind kein
  Problem; Lautgebärden mitmachen, wenn die Kita sie nutzt; Großbuchstaben und Spiegelschrift sind mit vier und fünf
  normal; Wachsmalstifte, Kreide, Kneten, Schneiden; vorlesen). Liste „Diese Buchstaben hat Ihr Kind schon
  kennengelernt" ohne Zahlen. Die Versionsnummer der App (U-M5).
- **Musikgarten:** dieselben Schlüsselwörter; seine Hilfe nutzt die neuen Laute („Mmmond – [m]").
- **Aufräumen:** Drachenwege, Wellen und Zinnen, Formen malen, Buchstaben spuren und der alte Name verschwinden mit
  ihrem Code; ihr Spielstand wird einmal bereinigt (gespielt, Stufe, Übung, gesehen), damit die Karte nicht ewig
  auf den Turm zeigt. Bilder an der Bilderwand bleiben. Über dem Turm einmal „neu".
- **Zeige-Hand:** höchstens über drei Dinge; bei Kacheln zeigt sie das Ziehen auf den Streifen.

## 8. Berührung (schon umgesetzt)

Siehe `docs/konzept.md` §19 und `tools/touchsize.cjs`: Ein fest drückender Finger zählt; Finger und Hand werden nach
Bewegung unterschieden, nicht nur nach Größe; ein Finger, der schon während Fips' Ansage aufliegt, zieht oder malt,
sobald Fips fertig ist; das Ding in „In die Kiste" bleibt unter dem Finger.

## 9. Reihenfolge des Baus

0. Berührung (fertig, wartet auf Freigabe). Laute mit `tools/laute.py` erzeugen und prüfen. Die neuen Bilder mit
   einem Kind testen.
1. Lernmodell, Buchstaben-Freunde, Mein Name mit Schild an der Burg, Buchstabenbuch, Namen übernehmen, Elternbereich,
   freies Malen in der Burg; alte Stationen entfernen und Spielstand bereinigen.
2. Buchstaben-Jagd, Erster Buchstabe, alle Buchstabenbilder.
3. Erste Wörter (mit dem Roboter-Hören im Musikgarten), kleine Partner auf Stufe 4.

Jede Stufe: Durchspielen auf allen Stufen, Prüfungen in `tools/audit.mjs` (keine Ähnlichen oder verwechselbaren
Laute, wo sie nicht hingehören; Regeln für Namen und erste Laute; jedes Schlüsselwort einmal), dann das Panel.

## 10. Offen

- In welcher Richtung beginnen M und N? Die Striche aus der Schatzinsel beginnen unten links; viele
  Druckschrift-Lehrgänge beginnen oben (K-M4). Vor dem Bau mit der Schrift der örtlichen Grundschule abgleichen.
- Ob Drei- und Vierjährige verstehen, dass der Buchstabe spricht – nur mit echten Kindern zu klären.
- Geschwister an einem iPad: Es passt nur ein Name an die Burg.
