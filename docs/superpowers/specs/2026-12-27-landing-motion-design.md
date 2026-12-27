# TravelMap Landingpage: eine Flugroute

Stand: 27.12.2026, Entwurf, wartet auf Marins Freigabe.

## Ziel und Warum

`travel.marinpesa.dev` ist Marin zu statisch und zu basic. Die Seite soll so lebendig werden wie `rackblick.vercel.app`, aber mit eigenem Thema. Inhaltlich bleibt der Auftrag gleich: zeigen, was die App macht, und zum App Store führen.

**Erfolg:** Wer die Seite öffnet, versteht in wenigen Sekunden ohne Lesen, was TravelMap ist, probiert etwas aus und findet jederzeit den App-Store-Button.

**Von Marin entschieden:** mehr Motion, Prinzip von Rackblick, Inhalt bleibt, Seite ist interaktiv.

**Nicht-Ziele:** keine Web-Version der App, kein Login, kein Speichern von Pins, kein neues Logo, keine Änderung an der App. Lumiq bekommt ein eigenes Design.

**Darf nicht passieren:** ruckelnde Seite auf dem Handy, Scrollen wird gekapert, der Store-Button erscheint erst nach dem Intro, Look wie eine Rackblick-Kopie.

## Leitidee

Eine goldene Flugroute verbindet alles: Sie fliegt im Intro über den Globus, läuft beim Scrollen durch die Abschnitte und landet als Pin im Logo. Look aus App und Launch-Film: Nachtblau, Indigo, Gold, Schrift Geist.

## Ablauf

1. **Hero.** Das Intro läuft einmal von selbst, höchstens 6 Sekunden: "Wo warst du schon?", ein Flugzeug fliegt New York, London, Istanbul, der Globus dreht sich nach Europa, Pins ploppen auf. Das letzte Bild ist der fertige Hero: "Deine Reisen auf einer Weltkarte." links, Globus rechts, auf dem Handy untereinander. Store-Button und Navigation sind von Anfang an da. "Nochmal abspielen" startet neu.
2. **Ausprobieren, direkt am Hero-Globus.** Globus mit Maus oder Finger drehen. In einem Suchfeld eine Stadt eintippen und auswählen: Das Flugzeug fliegt hin, der Pin landet, das Land färbt sich ein, der Zähler "3 Städte, 2 Länder" springt hoch. Ab dem dritten Pin erscheint "In der App weitermachen" mit Store-Link. Neu laden setzt alles zurück.
3. **Jeder Pin hat eine Geschichte.** Lissabon-Pin öffnet sich zur Story im iPhone. Fotos lassen sich durchtippen, die Sprachnotiz zeigt eine laufende Welle ohne Ton, dazu der Song.
4. **Sieh zu, wie die Welt aufleuchtet.** Umschalter Städte und Länder am iPhone, die Länder füllen sich der Reihe nach.
5. **Gemeinsam.** Gruppenkarte, die Pins der Freunde fallen mit ihren Kürzeln hinein. Tippen auf eine Person hebt ihre Pins hervor.
6. **Kein Abo. Keine Werbung. Kein Tracking.** Drei große Zeilen, dazu ein Satz zur Offline-Suche mit fast 70.000 Städten.
7. **Landung.** Die Route landet im Logo, großer Store-Button.
8. **Footer als Abflugtafel.** Datenschutz, Impressum, Support, Kontakt und "Nach oben" als Klapptafel, darunter "TravelMap" riesig.

Die Navigation ist eine kleine Route mit Stopps, das Flugzeug steht am aktiven Abschnitt. Auf dem Handy: Logo, Sprache, Store-Button.

Der große Kasten zur abgeschalteten Web-Version zieht auf die Support-Seite um. `map.html` erklärt es alten Lesezeichen ohnehin schon und bleibt unverändert.

## Bewegung

- Animationen starten, wenn ein Abschnitt ins Bild kommt, und laufen dann in ihrem eigenen Tempo. Nur die Route folgt der Scrollposition. Gescrollt wird immer normal.
- Auf dem Handy dreht waagerechtes Wischen den Globus, senkrechtes scrollt die Seite.
- Mit "Bewegung reduzieren" stehen überall sofort die fertigen Bilder.
- Ohne JavaScript oder WebGL bleiben Texte, Bilder und Store-Link vollständig nutzbar.

## Ansätze

| Ansatz | Dafür | Dagegen |
|---|---|---|
| **A: Echte Animation im Browser, statische Seite (empfohlen)** | interaktiv, scharf, zweisprachig, nutzt Code aus dem Film, Repo bleibt ohne Bundler | am meisten Arbeit |
| B: Next.js wie bei Rackblick | gleiche Technik wie dort | zweites Build-System nur für eine Seite |
| C: Launch-Film einbetten | schnell | hochkant, englisch, nicht interaktiv |

Marin hat "interaktiv" gewählt, damit scheidet C aus. A ist mein Vorschlag, B bringt Besuchern nichts Zusätzliches.

## Technik

- Bleibt in `landing/`, reines HTML, CSS und ES-Module, Firebase Hosting, dieselbe Adresse. JS und CSS brauchen `?v=`, weil Hosting sie ein Jahr lang zwischenspeichert.
- Aus `~/Developer/lumiq-marketing/launch/film`: Globus (`globe.js`), Federn (`lib.js`), Three.js, Länder- und Lichterdaten, Geist. Der Globus wird von festen 1080 x 1920 auf jede Größe umgebaut, auf dem Handy mit kleinerer Textur.
- App-Bilder werden mit den vorhandenen Capture-Skripten auf Deutsch und Englisch neu aufgenommen und als WebP gespeichert.
- Suche: kleiner Auszug der größten Städte aus `data/places.json`, lädt erst beim Antippen des Suchfelds. Die Suche läuft nur im Browser.
- Alles liegt auf der eigenen Domain. Es werden keine Eingaben gespeichert oder gesendet, die Datenschutzerklärung ändert sich dadurch nicht.
- Bestehen bleiben: Titel und SEO-Daten, `app-version.json`, `.well-known`, `map.html`, Datenschutz und Einladungslinks. Die SEO-Screenshots werden durch die neuen ersetzt.
- `support.html` liegt gespiegelt im Repo, geändert wird die Quelle in der Wurzel.

**Zielwerte:** Text und Store-Button erscheinen vor dem Globus. Höchstens 1 MB bis zum fertigen Hero. Außerhalb des Bildes pausieren alle Animationen.

## Fotos

Die Lissabon-Bilder sind KI-generiert, Name, Freunde und Song sind erfunden. Im Footer steht: "Die Fotos in der Beispiel-Story sind mit KI erstellt." Eigene Fotos von Marin können sie später ersetzen. Dazu kommt der Hinweis auf die Kartendaten (OpenStreetMap, GeoNames).

## Prüfung

- Vor der Freigabe Screenshots und Durchlauf in 375, 768, 1440 und 1920 px, auf Deutsch und Englisch, in Chrome und Safari (WebKit).
- Geprüft werden: Intro, Neustart, Drehen, Suche per Tastatur, Story, Umschalter, Gruppe, reduzierte Bewegung, ohne JavaScript, Store-Links, Einladungslink.
- Stadtsuche und Zähler bekommen einen kleinen Test, `npm test` bleibt grün.
- Marin sieht die Seite zuerst lokal. Veröffentlicht wird erst nach seinem Ja.

## Dem Umsetzer überlassen

Genaue Zeiten, Kurven, Abstände, Zuschnitt der iPhone-Ebenen, Größe des Städte-Auszugs und die Feinheiten der Abflugtafel.
