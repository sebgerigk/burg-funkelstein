# QA-Panel

Drei unabhängige Prüfer (Unteragenten) begutachten das Spiel anhand eines Prüf-Pakets:

1. **Frühpädagogik (3–5 Jahre):** Altersgemäßheit je Station, Lernfortschritt, Eindeutigkeit der Aufgaben, Rückmeldung und Belohnung, Sprache, Klischees. → `reports/paedagogik.md`
2. **UI/UX für Kinder-Apps:** Tippflächen (Größe, Abstand, versehentliches Tippen), Klarheit, Rückmeldung, Navigation, Konventionen, Leistung; spielt selbst im Browser und misst. → `reports/ux.md`
3. **Erzieherin (Kita/Vorschule):** Verstehen Kinder Fips' Sätze ohne Erwachsene? Natürliches Deutsch, erkennbare Bilder, Bezug zu Kita und Vorschule. → `reports/kita.md`

## Prüf-Paket erzeugen
```bash
python3 tools/serve.py 8140 &
node tools/qa-kit.cjs <ordner>/screens
cp docs/qa/kit-README.md <ordner>/README.md
cp docs/konzept.md docs/qa/umsetzung.md assets/audio/texts.json <ordner>/
```
`tools/qa-kit.cjs` nutzt den Testmodus der App (`window.__test`, `window.__go`, `window.__t`): alle Bildschirme, wichtige Momente im Ablauf (20–31) und jede Station auf Stufe 1, 3 und 4.
Jeder Prüfer bekommt: README zuerst lesen, alle Bildschirme 00–08, Abläufe 10–21, jede Station auf Stufe 1 und 4; Code nur lesen; Spiel unter http://localhost:8140 (Playwright). Bericht: Urteil (3–5 Sätze), Befunde nach Schwere (Kritisch/Wichtig/Klein) mit Beleg und konkreter Lösung, was gut ist, was nicht beurteilbar war.

## Stand
29.11.2026: erster Durchlauf abgeschlossen. Berichte in `reports/`: Frühpädagogik (2 kritisch, 13 wichtig, 11 klein), UI/UX (3 kritisch, 8 wichtig, 14 klein), Erzieherin (2 kritisch, ca. 10 wichtig, 15 klein). Zentrale Befunde am Code nachgeprüft. Alles umgesetzt (siehe `umsetzung.md`, `konzept.md` §16), live seit 30.11.2026.

30.11.2026: zweiter Durchlauf mit denselben drei Rollen gestartet. Jeder Prüfer prüft zuerst seine Befunde aus Runde 1 (Berichte jetzt im Paket unter `round1/`) und sucht dann neue. Berichte kommen nach `reports2/`.

01.12.2026: dritter Durchlauf zum Vorschlag „Buchstabenturm" (`round3/proposal.md`), dieselben drei Rollen. Berichte in `reports3/`: Frühpädagogik (2 kritisch, 7 wichtig, 6 klein), UI/UX (0 kritisch, 10 wichtig, 9 klein; misst auch die Berührung nach), Erzieherin (2 kritisch, 8 wichtig, 7 klein). Alle drei: bauen, mit Änderungen.
