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
cp docs/konzept.md assets/audio/texts.json <ordner>/
```
Jeder Prüfer bekommt: README zuerst lesen, alle Bildschirme 00–08, Abläufe 10–21, jede Station auf Stufe 1 und 4; Code nur lesen; Spiel unter http://localhost:8140 (Playwright). Bericht: Urteil (3–5 Sätze), Befunde nach Schwere (Kritisch/Wichtig/Klein) mit Beleg und konkreter Lösung, was gut ist, was nicht beurteilbar war.

## Stand
29.11.2026: erster Durchlauf durch das Nutzungslimit unterbrochen, bevor die Berichte geschrieben waren. Die drei Prüfer können nach dem Zurücksetzen des Limits dort weitermachen, wo sie aufgehört haben (gleiche Sitzung); sonst mit dieser Anleitung neu starten. Nächster Schritt: Berichte zusammenführen, priorisieren, mit dem Auftraggeber abstimmen, dann umsetzen.
