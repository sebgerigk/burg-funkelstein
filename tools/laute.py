#!/usr/bin/env python3
"""Die Laute der Buchstaben (mmm, sss, ein kurzes t …) für den Buchstabenturm: erzeugen, anhören, auswählen.

Aufruf auf dem Mac (im Projektordner):  python3 tools/laute.py
Dann öffnet sich eine Seite im Browser (am besten Safari, mit Kopfhörern oder dem iPad-Lautsprecher im Ohr):
  1. Zu jedem Buchstaben gibt es mehrere Versuche der Stimme „Petra (Premium)" – anhören, den besten wählen.
  2. Passt keiner, den Laut selbst aufnehmen (Mikrofon) – eine Erzieherin oder Sie selbst, ganz kurz.
  3. Paare prüfen (B/P, D/T …) und den Blindtest machen: Jemand anderes hört zu und tippt, welcher Buchstabe es war.
  4. „Fertig" schreibt die gewählten Laute nach assets/audio/laute/ (mit index.json). Danach wie immer
     committen und pushen.

Warum so: Ein Laut, der falsch klingt („Te" statt t, „me" statt mmm), würde hunderte Male das Falsche beibringen.
Computerstimmen können einzelne Laute schlecht – deshalb mehrere Versuche, Ausschnitte aus Wörtern und die
Aufnahme als Ausweg. Fips' Sätze bleiben bei „Anna (Premium)"; die Buchstaben sprechen mit ihrer eigenen Stimme.

Die Stimme laden: Systemeinstellungen > Bedienungshilfen > Gesprochene Inhalte > Systemstimme >
Stimmen verwalten … > Deutsch > Petra (Premium).
Andere Stimme:  python3 tools/laute.py "Petra (Erweitert)"
"""
import array
import hashlib
import http.server
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "audio", "laute")
PROBE = os.path.join(ROOT, "tools", ".laute-probe")     # Versuche und Aufnahmen (nicht im Repository)
PORT = 8150
RATE = 44100
BITRATE = 64000
WORD_VOICE = "Anna (Premium)"   # die Stimme von Fips, für den Vergleich mit dem Schlüsselwort
LEAD_MS = 150                   # Stille vor dem Laut (sonst verschluckt die Tonausgabe gern den Anfang)
TAIL_MS = 60
TARGET_DB = -16.0               # wie Fips' Sätze (tools/gen-audio.py)
MAX_BOOST_DB = 14.0             # leise Laute (h) dürfen stärker angehoben werden als Sätze
PEAK_DB = -1.0
HOLD_MAX_MS = 900               # Dauerlaute (mmm, sss) höchstens so lang

# Versuche: ("text", Text) – so spricht die Stimme es; ("cut", Text, ms) – nur der Anfang des Gesprochenen,
# ab dem ersten Ton so viele Millisekunden (für t, k, p und Ausschnitte aus Wörtern).
def T(text):
    return ("text", text)


def C(text, ms):
    return ("cut", text, ms)


# Buchstabe, Lautschrift, wie es klingen soll (für die Person, die zuhört), Schlüsselwort, Art, Versuche
# Art: "vokal", "dauer" (darf lang klingen), "kurz" (ein kurzer Knall)
LAUTE = [
    ("A", "aː", "langes a wie in „Abend“ – rein, ohne Gleiten", "Apfel", "vokal", [T("Aah"), T("Ah"), C("Aaabend", 650)]),
    ("E", "eː", "langes e wie in „Esel“ – nicht ä wie in „Ente“", "Esel", "vokal", [T("Eeh"), T("Eh"), C("Eeesel", 650)]),
    ("I", "iː", "langes i wie in „Igel“", "Igel", "vokal", [T("Iih"), T("Ih"), C("Iiigel", 650)]),
    ("O", "oː", "langes o wie in „Oma“ – geschlossen, ohne Gleiten", "Oma", "vokal", [T("Ooh"), T("Oh"), C("Ooma", 600)]),
    ("U", "uː", "langes u wie in „Ufo“", "Ufo", "vokal", [T("Uuh"), T("Uh"), C("Uufo", 600)]),
    ("M", "mː", "gesummt: mmm – ohne Vokal davor oder danach", "Mond", "dauer", [T("Mmm"), T("Mmmmm"), C("Mmmmond", 450)]),
    ("N", "nː", "gesummt durch die Nase: nnn – ohne Vokal", "Nase", "dauer", [T("Nnn"), T("Nnnnn"), C("Nnnnase", 450)]),
    ("L", "lː", "lll – ohne „el“", "Löwe", "dauer", [T("Lll"), T("Lllll"), C("Llllöwe", 450)]),
    ("F", "fː", "fff – stimmlos gezischt, wie die fauchende Katze", "Fahne", "dauer", [T("Fff"), T("Fffff"), C("Fffahne", 450)]),
    ("W", "vː", "www – gesummt (stimmhaft), kein englisches w, kein „We“", "Wurm", "dauer", [T("Www"), T("Wwwww"), C("Wwwurm", 450)]),
    ("S", "zː", "sss wie am Anfang von „Sonne“ – summend (stimmhaft), nie „sch“, nie „Es“", "Sonne", "dauer", [T("Sss"), T("Sssss"), C("Sssonne", 450), C("Sonne", 160)]),
    ("R", "ʁː", "rrr – hinten im Hals geknurrt, kein „er“", "Rutsche", "dauer", [T("Rrr"), T("Rrrrr"), C("Rrrutsche", 400)]),
    ("H", "h", "ein hörbarer Hauch, etwa eine halbe Sekunde – kein „ha“", "Hund", "dauer", [T("Hhh"), C("Hhhund", 300), C("Hut", 140)]),
    ("J", "j", "jjj wie am Anfang von „Jacke“ – kein „Jot“", "Jacke", "dauer", [T("Jjj"), C("Jjjacke", 350), C("Jacke", 120)]),
    ("Z", "ts", "ts – kurz, kein „Zett“, kein summendes s", "Zebra", "kurz", [T("Ts"), T("Tss"), C("Zoo", 130), C("Zebra", 120)]),
    ("P", "pʰ", "ein kurzer Knall mit Luft: p – kein „Pe“, kein ö danach", "Pilz", "kurz", [C("Pu", 60), C("Pu", 90), C("Pa", 60), C("Pa", 90)]),
    ("T", "tʰ", "ein kurzer Knall mit Luft: t – kein „Te“, kein ö danach", "Turm", "kurz", [C("Tu", 60), C("Tu", 90), C("Ta", 60), C("Ta", 90)]),
    ("K", "kʰ", "ein kurzer Knall mit Luft: k – kein „Ka“, kein ö danach", "Katze", "kurz", [C("Ku", 70), C("Ku", 100), C("Ka", 70), C("Ka", 100)]),
    ("B", "b", "ein weicher, kurzer Knall: b – kein „Be“, höchstens ein ganz kurzes, leises ö", "Banane", "kurz", [C("Bu", 45), C("Bu", 70), C("Ba", 45), C("Ba", 70)]),
    ("D", "d", "ein weicher, kurzer Knall: d – kein „De“, höchstens ein ganz kurzes, leises ö", "Dino", "kurz", [C("Du", 45), C("Du", 70), C("Da", 45), C("Da", 70)]),
    ("G", "g", "ein weicher, kurzer Knall: g – kein „Ge“, höchstens ein ganz kurzes, leises ö", "Gabel", "kurz", [C("Gu", 50), C("Gu", 75), C("Ga", 50), C("Ga", 75)]),
]
PAARE = [("B", "P"), ("D", "T"), ("G", "K"), ("F", "W"), ("M", "N"), ("S", "Z"), ("E", "I"), ("O", "U")]
BY_LETTER = {row[0]: row for row in LAUTE}


# ---------- Ton ----------

def read_wav(path):
    """16-Bit-Mono-Daten einer WAV-Datei (auch im erweiterten WAV-Format von say) als array('h')."""
    raw = open(path, "rb").read()
    i = raw.index(b"data")
    size = int.from_bytes(raw[i + 4:i + 8], "little")
    data = raw[i + 8:i + 8 + size]
    pcm = array.array("h")
    pcm.frombytes(data[:len(data) // 2 * 2])
    if sys.byteorder != "little":
        pcm.byteswap()
    return pcm


def write_wav(path, pcm):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        out = array.array("h", pcm)
        if sys.byteorder != "little":
            out.byteswap()
        w.writeframes(out.tobytes())


def rms(pcm):
    return math.sqrt(sum(s * s for s in pcm) / len(pcm)) if len(pcm) else 0.0


def frames(pcm, ms=5):
    win = RATE * ms // 1000
    return win, [rms(pcm[i:i + win]) for i in range(0, max(0, len(pcm) - win + 1), win)]


def fade(pcm, n_in, n_out):
    pcm = array.array("h", pcm)
    n = len(pcm)
    for k in range(min(n_in, n)):
        pcm[k] = int(pcm[k] * k / n_in)
    for k in range(min(n_out, n)):
        pcm[n - 1 - k] = int(pcm[n - 1 - k] * k / n_out)
    return pcm


def shape(pcm, kind, cut_ms=None):
    """Stille vorn und hinten kürzen, Dauerlaute begrenzen, gleich laut machen (wie Fips' Sätze)."""
    win, fr = frames(pcm)
    if not fr or max(fr) == 0:
        return pcm
    loud = max(fr) * (0.02 if cut_ms else 0.04)
    active = [k for k, r in enumerate(fr) if r > loud]
    start = max(0, active[0] * win - RATE * 10 // 1000)
    if cut_ms:
        end = min(len(pcm), active[0] * win + RATE * cut_ms // 1000)
        body = fade(pcm[start:end], RATE * 3 // 1000, RATE * min(12, cut_ms // 4) // 1000)
    else:
        end = min(len(pcm), (active[-1] + 1) * win + RATE * TAIL_MS // 1000)
        body = pcm[start:end]
        if kind != "kurz" and len(body) > RATE * HOLD_MAX_MS // 1000:
            body = body[:RATE * HOLD_MAX_MS // 1000]
        body = fade(body, RATE * 3 // 1000, RATE * (60 if kind != "kurz" else 10) // 1000)
    # Lautstärke des tönenden Teils angleichen, Spitzen begrenzen
    w2, fr2 = frames(body)
    spoken = array.array("h")
    top = max(fr2) if fr2 else 0
    for k, r in enumerate(fr2):
        if r > top * 0.1:
            spoken.extend(body[k * w2:(k + 1) * w2])
    level = rms(spoken) or 1.0
    gain_db = min(MAX_BOOST_DB, TARGET_DB - 20 * math.log10(level / 32768))
    peak = max((abs(s) for s in body), default=1) or 1
    gain_db = min(gain_db, PEAK_DB - 20 * math.log10(peak / 32768))
    g = 10 ** (gain_db / 20)
    body = array.array("h", (max(-32768, min(32767, int(s * g))) for s in body))
    return array.array("h", [0] * (RATE * LEAD_MS // 1000)) + body


def to_m4a(pcm, target):
    with tempfile.TemporaryDirectory() as tmp:
        clean = os.path.join(tmp, "clip.wav")
        write_wav(clean, pcm)
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", str(BITRATE), "-q", "127", "-c", "1", clean, target], check=True)


def speak(voice, text):
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, "say.wav")
        subprocess.run(["say", "-v", voice, f"--data-format=LEI16@{RATE}", "-o", raw, "[[slnc 200]] " + text], check=True)
        return read_wav(raw)


def check_voice(voice):
    listing = subprocess.run(["say", "-v", "?"], capture_output=True, text=True, check=True).stdout
    names = [m.group(1) for m in (re.match(r"^(.*?)\s+([a-z]{2,3}_[A-Z]{2})\s+#", line) for line in listing.splitlines()) if m]
    if voice not in names:
        german = sorted(m.group(1) for m in (re.match(r"^(.*?)\s+de_DE\s+#", line) for line in listing.splitlines()) if m)
        sys.exit(f"Die Stimme „{voice}\" ist nicht installiert.\n"
                 "Laden: Systemeinstellungen > Bedienungshilfen > Gesprochene Inhalte > Systemstimme >\n"
                 f"Stimmen verwalten … > Deutsch > {voice}.\n"
                 f"Installierte deutsche Stimmen: {', '.join(german) or 'keine'}")


# ---------- Versuche ----------

def cand_id(letter, spec):
    return letter.lower() + "-" + hashlib.sha1(json.dumps(spec, ensure_ascii=False).encode()).hexdigest()[:8]


def make_candidates(voice):
    """Alle Versuche erzeugen (vorhandene bleiben). Ergebnis: {Buchstabe: [{id, label, quelle}]}."""
    os.makedirs(PROBE, exist_ok=True)
    out = {}
    total = sum(len(row[5]) for row in LAUTE)
    n = 0
    for letter, _ipa, _how, word, kind, specs in LAUTE:
        out[letter] = []
        for spec in specs:
            n += 1
            cid = cand_id(letter, [voice] + list(spec))
            path = os.path.join(PROBE, cid + ".m4a")
            if not os.path.exists(path):
                print(f"[{n}/{total}] {letter}: {spec[1]}" + (f" (die ersten {spec[2]} ms)" if spec[0] == "cut" else ""), flush=True)
                pcm = speak(voice, spec[1])
                to_m4a(shape(pcm, kind, spec[2] if spec[0] == "cut" else None), path)
            label = f"„{spec[1]}“" + (f", Anfang {spec[2]} ms" if spec[0] == "cut" else "")
            out[letter].append({"id": cid, "label": label, "quelle": f"{voice}: {label}"})
        # Das Schlüsselwort, wie Fips es sagt – zum Vergleich: Klingt der Laut wie der Anfang des Wortes?
        wpath = os.path.join(PROBE, "wort-" + letter.lower() + ".m4a")
        if not os.path.exists(wpath):
            try:
                to_m4a(speak_plain(WORD_VOICE, word), wpath)
            except subprocess.CalledProcessError:
                pass
    # Eigene Aufnahmen von früher
    for f in sorted(os.listdir(PROBE)):
        m = re.match(r"^([a-z])-aufnahme-(\d+)\.m4a$", f)
        if m and m.group(1).upper() in out:
            out[m.group(1).upper()].append({"id": f[:-4], "label": f"Aufnahme {m.group(2)}", "quelle": "Aufnahme"})
    return out


def speak_plain(voice, text):
    """Ein Wort, nur mit gekürzter Stille (für den Vergleich, keine Begrenzung der Länge)."""
    pcm = speak(voice, text)
    win, fr = frames(pcm)
    loud = max(fr) * 0.03 if fr else 0
    active = [k for k, r in enumerate(fr) if r > loud] or [0]
    return pcm[max(0, active[0] * win - RATE // 50):min(len(pcm), (active[-1] + 1) * win + RATE // 20)]


def save_recording(letter, wav_bytes):
    """Eine Aufnahme aus dem Browser (WAV, beliebige Abtastrate) wie die Versuche aufbereiten."""
    kind = BY_LETTER[letter][4]
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "in.wav")
        conv = os.path.join(tmp, "conv.wav")
        open(src, "wb").write(wav_bytes)
        subprocess.run(["afconvert", "-f", "WAVE", "-d", f"LEI16@{RATE}", "-c", "1", src, conv], check=True)
        pcm = read_wav(conv)
    k = 1
    while os.path.exists(os.path.join(PROBE, f"{letter.lower()}-aufnahme-{k}.m4a")):
        k += 1
    cid = f"{letter.lower()}-aufnahme-{k}"
    to_m4a(shape(pcm, kind), os.path.join(PROBE, cid + ".m4a"))
    return {"id": cid, "label": f"Aufnahme {k}", "quelle": "Aufnahme"}


def load_index():
    path = os.path.join(OUT, "index.json")
    return json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}


def adopt(choices, cands):
    """Die gewählten Versuche nach assets/audio/laute/ kopieren und index.json schreiben."""
    os.makedirs(OUT, exist_ok=True)
    index = load_index()
    done = []
    for letter, cid in choices.items():
        if letter not in BY_LETTER or not re.match(r"^[a-z]-[\w-]+$", cid or ""):
            continue
        src = os.path.join(PROBE, cid + ".m4a")
        if not os.path.exists(src):
            continue
        digest = hashlib.sha1(open(src, "rb").read()).hexdigest()[:8]
        name = f"{letter.lower()}-{digest}.m4a"
        shutil.copyfile(src, os.path.join(OUT, name))
        quelle = next((c["quelle"] for c in cands.get(letter, []) if c["id"] == cid), cid)
        index[letter] = {"file": name, "laut": BY_LETTER[letter][1], "wort": BY_LETTER[letter][3], "quelle": quelle, "probe": cid}
        done.append(letter)
    keep = {v["file"] for v in index.values()}
    for f in os.listdir(OUT):
        if f.endswith(".m4a") and f not in keep:
            os.remove(os.path.join(OUT, f))
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as f:
        json.dump(dict(sorted(index.items())), f, ensure_ascii=False, indent=1)
    missing = [row[0] for row in LAUTE if row[0] not in index]
    return done, missing


# ---------- Die Seite zum Anhören ----------

PAGE = r"""<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Laute anhören</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
 :root { --ink:#2b2340; --soft:#6b6385; --line:#e3ddf0; --ok:#2e8b57; --warn:#c0392b; --accent:#7a4fd6; --bg:#faf8ff; }
 body { font: 16px/1.45 -apple-system, system-ui, sans-serif; color: var(--ink); background: var(--bg); margin: 0; padding: 16px; }
 main { max-width: 980px; margin: 0 auto; }
 h1 { font-size: 26px; margin: 8px 0; } h2 { font-size: 20px; margin: 28px 0 8px; }
 .box { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; margin: 10px 0; }
 ol, ul { margin: 6px 0 6px 20px; padding: 0; }
 .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; }
 .card { background: #fff; border: 2px solid var(--line); border-radius: 14px; padding: 12px; }
 .card.chosen { border-color: var(--ok); }
 .head { display: flex; align-items: center; gap: 12px; }
 .big { font: 700 44px/1 -apple-system, system-ui, sans-serif; width: 56px; text-align: center; }
 .how { color: var(--soft); font-size: 14px; }
 .row { display: flex; align-items: center; gap: 8px; margin: 6px 0; }
 button { font: inherit; border: 1px solid var(--line); background: #f3effc; border-radius: 10px; padding: 6px 10px; cursor: pointer; color: var(--ink); }
 button:hover { background: #e9e2fb; } button.primary { background: var(--accent); color: #fff; border-color: var(--accent); }
 button.rec { background: #fdecea; } button.rec.on { background: var(--warn); color: #fff; }
 label { flex: 1; font-size: 14px; }
 .status { font-size: 14px; margin-top: 6px; } .status.ok { color: var(--ok); } .status.no { color: var(--warn); }
 .pairs button, .letters button { min-width: 56px; }
 [hidden] { display: none !important; }
 .letters { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; } .letters button { font-size: 24px; font-weight: 700; }
 #result { white-space: pre-wrap; }
 @media (prefers-color-scheme: dark) { :root { --ink:#eeeaf8; --soft:#b9b1d3; --line:#3d3555; --bg:#17131f; } .box, .card { background:#211b2d; } button { background:#2c2440; } button:hover { background:#372d52; } button.rec { background:#4a2323; } }
</style></head><body><main>
<h1>Laute für den Buchstabenturm</h1>
<div class="box">
 <b>So geht's</b>
 <ol>
  <li>Mit Kopfhörern oder am iPad-Lautsprecher hören. Zu jedem Buchstaben die Versuche anhören und den besten wählen.</li>
  <li>Ein guter Laut: <b>kein Buchstabenname</b> (Em, Te, Ka, Ef, Zett, Er), <b>kein „ö“ danach</b> bei b d g k p t,
   s summt wie am Anfang von „Sonne“ (nie „sch“), w summt, f zischt, z ist „ts“, h ist ein Hauch, Vokale lang und rein.</li>
  <li>Danach „wie <i>Wort</i>“ anhören: Klingt der Laut wie der Anfang des Wortes?</li>
  <li>Passt keiner: <b>selbst aufnehmen</b> (2 Sekunden, nah am Mikrofon, den Laut nur einmal kurz bzw. eine knappe Sekunde lang).</li>
  <li>Unten die Paare prüfen und den <b>Blindtest</b> machen – am besten hört jemand anderes zu.</li>
  <li>„Fertig – übernehmen“ speichert die gewählten Laute. Dann committen und pushen.</li>
 </ol>
</div>
<div class="grid" id="cards"></div>

<h2>Paare: klar verschieden?</h2>
<div class="box pairs" id="pairs"></div>

<h2>Blindtest</h2>
<div class="box">
 <p>Jemand anderes hört zu. Jeder gewählte Laut kommt einmal in zufälliger Reihenfolge. Tippen, welcher Buchstabe es war. Jeder Laut muss erkannt werden.</p>
 <div class="row"><button class="primary" id="blindStart">Blindtest starten</button><button id="blindAgain" hidden>Noch mal hören</button><span id="blindInfo"></span></div>
 <div class="letters" id="blindLetters" hidden></div>
 <div id="blindResult" class="status"></div>
</div>

<h2>Übernehmen</h2>
<div class="box">
 <div class="row"><button class="primary" id="done">Fertig – übernehmen</button></div>
 <div id="result" class="status"></div>
</div>
</main>
<script>
const $ = s => document.querySelector(s);
let DATA = null, choice = {};
const player = new Audio();
const play = src => new Promise(res => { player.pause(); player.src = src; player.onended = res; player.onerror = res; player.play().catch(res); });
const clip = id => `/clip/${id}.m4a`;
async function load() {
  DATA = await (await fetch('/daten.json')).json();
  choice = { ...DATA.gewaehlt };
  render();
}
function render() {
  $('#cards').innerHTML = DATA.laute.map(l => `
    <div class="card ${choice[l.b] ? 'chosen' : ''}" data-b="${l.b}">
      <div class="head"><div class="big">${l.b}</div><div><div><b>[${l.ipa}]</b> wie ${l.wort}</div><div class="how">${l.wie}</div></div></div>
      ${DATA.versuche[l.b].map((c, k) => `<div class="row"><button data-play="${c.id}">▶ ${k + 1}</button>
        <label><input type="radio" name="c-${l.b}" value="${c.id}" ${choice[l.b] === c.id ? 'checked' : ''}> ${c.label}</label></div>`).join('')}
      <div class="row"><button data-word="${l.b}">▶ wie ${l.wort}</button><button data-both="${l.b}">▶ Laut, dann Wort</button></div>
      <div class="row"><button class="rec" data-rec="${l.b}">● Aufnehmen</button><label><input type="radio" name="c-${l.b}" value="" ${choice[l.b] ? '' : 'checked'}> noch keiner</label></div>
    </div>`).join('');
  $('#pairs').innerHTML = DATA.paare.map(([a, b]) => `<button data-pair="${a}${b}">▶ ${a} – ${b}</button>`).join(' ');
}
document.addEventListener('change', e => {
  const m = e.target.name && e.target.name.match(/^c-(.)$/);
  if (!m) return;
  if (e.target.value) choice[m[1]] = e.target.value; else delete choice[m[1]];
  e.target.closest('.card').classList.toggle('chosen', !!choice[m[1]]);
});
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.play) play(clip(t.dataset.play));
  if (t.dataset.word) play(`/wort/${t.dataset.word}.m4a`);
  if (t.dataset.both) { const b = t.dataset.both; if (!choice[b]) return alert('Erst einen Versuch wählen.'); await play(clip(choice[b])); await new Promise(r => setTimeout(r, 350)); play(`/wort/${b}.m4a`); }
  if (t.dataset.pair) {
    const [a, b] = t.dataset.pair.split('');
    if (!choice[a] || !choice[b]) return alert('Für beide Buchstaben erst einen Versuch wählen.');
    for (const x of [a, b, a, b]) { await play(clip(choice[x])); await new Promise(r => setTimeout(r, 400)); }
  }
  if (t.dataset.rec) record(t);
});

// Aufnehmen: 2 Sekunden über das Mikrofon, als WAV an den Mac
async function record(btn) {
  const letter = btn.dataset.rec;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
  catch { return alert('Kein Zugriff aufs Mikrofon. In den Browser-Einstellungen erlauben.'); }
  const ctx = new AudioContext();
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const chunks = [];
  proc.onaudioprocess = ev => chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
  src.connect(proc); proc.connect(ctx.destination);
  btn.classList.add('on'); btn.textContent = '● Jetzt sprechen …';
  await new Promise(r => setTimeout(r, 2000));
  proc.disconnect(); src.disconnect(); stream.getTracks().forEach(t => t.stop());
  const rate = ctx.sampleRate; await ctx.close();
  btn.classList.remove('on'); btn.textContent = '● Aufnehmen';
  const n = chunks.reduce((a, c) => a + c.length, 0);
  const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const s = (o, str) => [...str].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  s(36, 'data'); v.setUint32(40, n * 2, true);
  let o = 44; for (const c of chunks) for (const x of c) { v.setInt16(o, Math.max(-1, Math.min(1, x)) * 32767, true); o += 2; }
  const res = await fetch(`/aufnahme/${letter}`, { method: 'POST', body: buf });
  if (!res.ok) return alert('Die Aufnahme ließ sich nicht speichern: ' + await res.text());
  const c = await res.json();
  DATA.versuche[letter].push(c);
  render();
  play(clip(c.id));
}

// Blindtest: jeder gewählte Laut einmal, zufällig
let queue = [], cur = null, wrong = [];
$('#blindStart').onclick = () => {
  const have = DATA.laute.map(l => l.b).filter(b => choice[b]);
  if (have.length < 2) return alert('Erst Laute wählen.');
  queue = have.sort(() => Math.random() - 0.5); wrong = [];
  $('#blindLetters').innerHTML = DATA.laute.map(l => `<button data-guess="${l.b}">${l.b}</button>`).join('');
  $('#blindLetters').hidden = false; $('#blindAgain').hidden = false; $('#blindResult').textContent = '';
  nextBlind();
};
$('#blindAgain').onclick = () => cur && play(clip(choice[cur]));
function nextBlind() {
  cur = queue.shift();
  if (!cur) {
    $('#blindLetters').hidden = true; $('#blindAgain').hidden = true; $('#blindInfo').textContent = '';
    $('#blindResult').className = 'status ' + (wrong.length ? 'no' : 'ok');
    $('#blindResult').textContent = wrong.length ? 'Nicht erkannt: ' + wrong.map(([a, b]) => `${a} (gehört: ${b})`).join(', ') + ' – diese Laute neu wählen oder aufnehmen.' : 'Alle Laute erkannt.';
    return;
  }
  $('#blindInfo').textContent = `noch ${queue.length + 1}`;
  play(clip(choice[cur]));
}
$('#blindLetters').addEventListener('click', e => {
  const g = e.target.closest('button'); if (!g || !cur) return;
  if (g.dataset.guess !== cur) wrong.push([cur, g.dataset.guess]);
  nextBlind();
});

$('#done').onclick = async () => {
  const res = await fetch('/fertig', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(choice) });
  const r = await res.json();
  $('#result').className = 'status ' + (r.fehlen.length ? 'no' : 'ok');
  $('#result').textContent = `Gespeichert: ${r.gespeichert.join(' ') || '–'}\n` + (r.fehlen.length ? `Noch ohne Laut: ${r.fehlen.join(' ')}\n` : 'Alle Buchstaben haben einen Laut.\n') +
    `\nJetzt im Terminal (Ctrl-C beendet diese Seite):\n  git add assets/audio/laute\n  git commit -m "Laute für den Buchstabenturm"\n  git push`;
};
load();
</script></body></html>
"""


class Handler(http.server.BaseHTTPRequestHandler):
    cands = {}

    def log_message(self, *args):
        pass

    def send(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/":
            return self.send(200, PAGE.encode("utf-8"), "text/html; charset=utf-8")
        if path == "/daten.json":
            gewaehlt = {k: v.get("probe") for k, v in load_index().items() if v.get("probe")}
            data = {
                "laute": [{"b": b, "ipa": ipa, "wie": how, "wort": word} for b, ipa, how, word, _k, _s in LAUTE],
                "versuche": Handler.cands, "paare": PAARE,
                "gewaehlt": {k: v for k, v in gewaehlt.items() if any(c["id"] == v for c in Handler.cands.get(k, []))},
            }
            return self.send(200, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json")
        m = re.match(r"^/clip/([a-z]-[\w-]+)\.m4a$", path) or re.match(r"^/wort/([A-Z])\.m4a$", path)
        if m:
            name = m.group(1) + ".m4a" if path.startswith("/clip/") else "wort-" + m.group(1).lower() + ".m4a"
            f = os.path.join(PROBE, name)
            if os.path.exists(f):
                return self.send(200, open(f, "rb").read(), "audio/mp4")
        self.send(404, b"nicht gefunden", "text/plain")

    def do_POST(self):
        size = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(size)
        m = re.match(r"^/aufnahme/([A-Z])$", self.path)
        if m and m.group(1) in BY_LETTER:
            try:
                c = save_recording(m.group(1), body)
            except Exception as err:   # noqa: BLE001 – der Fehler geht an die Seite
                return self.send(500, str(err).encode("utf-8"), "text/plain; charset=utf-8")
            Handler.cands[m.group(1)].append(c)
            print(f"Aufnahme für {m.group(1)} gespeichert ({c['id']})", flush=True)
            return self.send(200, json.dumps(c).encode("utf-8"), "application/json")
        if self.path == "/fertig":
            choices = json.loads(body.decode("utf-8") or "{}")
            done, missing = adopt(choices, Handler.cands)
            print(f"Übernommen: {' '.join(done) or '–'}; noch ohne Laut: {' '.join(missing) or '–'}", flush=True)
            return self.send(200, json.dumps({"gespeichert": done, "fehlen": missing}).encode("utf-8"), "application/json")
        self.send(404, b"nicht gefunden", "text/plain")


def main():
    voice = sys.argv[1] if len(sys.argv) > 1 else "Petra (Premium)"
    check_voice(voice)
    check_voice(WORD_VOICE)
    Handler.cands = make_candidates(voice)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    url = f"http://localhost:{PORT}/"
    print(f"\nDie Seite zum Anhören: {url}  (beenden mit Ctrl-C)", flush=True)
    if shutil.which("open"):
        threading.Timer(0.5, lambda: subprocess.run(["open", "-a", "Safari", url], check=False)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBeendet.")


if __name__ == "__main__":
    main()
