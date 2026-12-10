# Ayvo Testaufgabe – Licht-Kachel

Kleine, polished Web-App zur Steuerung von Lichtern in Räumen (ähnlich Ayvo-Dashboard).

**Stack:** reines HTML, CSS und Vanilla JavaScript – kein Build, keine Dependencies.

---

## Schnellstart

```bash
# Im Projektordner:
python -m http.server 8080
```

Dann öffnen: **http://localhost:8080**

> Tipp: Die App funktioniert auch, wenn `lights.json` nicht geladen werden kann  
> (Fallback-Daten sind im JS eingebettet). Du kannst `index.html` notfalls auch direkt öffnen.

---

## Funktionen

### Pflicht
- Drei Räume aus `lights.json` (Wohnzimmer, Küche, Schlafzimmer)
- Jede Kachel: Name, Zustand (An/Aus), Helligkeit
- **Klick auf die Kachel** schaltet um – beim Einschalten ohne Helligkeit → **100 %**
- **Schieberegler** 0–100 % – bei 0 geht das Licht aus, nach oben ziehen schaltet an
- Dunkles, ruhiges Design, mobiltauglich (~375 px)

### Extras
- Zustand bleibt nach Reload (`localStorage`)
- „Alle aus“-Button pro Raum
- Tastatursteuerung (Tab + Enter / Leertaste)
- Live-Zähler „X / Y aktiv“ im Header
- Visuelles Glow je nach Helligkeit
- Eingebetteter Fallback, falls `lights.json` 404 liefert
- Favicon (kein 404 mehr)

---

## Dateistruktur

```
ayvo-testaufgabe/
├── index.html      # Markup
├── style.css       # Dark Theme + Layout
├── app.js          # Logik (Laden, Toggle, Slider, Persistenz, Fallback)
├── lights.json     # Beispieldaten
└── README.md
```

---

## Verwendung von KI

Umgesetzt mit Unterstützung von **Grok (xAI)**:

- Anforderungen aus der Aufgabenbeschreibung extrahiert
- Struktur, dunkles Design und Interaktionslogik entworfen
- Fallback für robustes Laden + localStorage ergänzt
- README und Code-Kommentare geschrieben

Der Code bleibt bewusst einfach und erklärbar (kein Framework).

---

## Hinweise

- Keine Fehler in der Browser-Konsole (außer harmlosem Hinweis, wenn Fallback greift)
- Code klar strukturiert und kommentiert
- Funktioniert auf schmalen Bildschirmen
- Start mit einem Befehl – ohne weitere Fragen
