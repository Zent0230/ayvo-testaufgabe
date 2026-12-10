# Ayvo Testaufgabe – Licht-Kachel

Kleine Web-App zur Steuerung von Lichtern in Räumen (ähnlich Ayvo-Dashboard).

**Stack:** reines HTML, CSS und Vanilla JavaScript – kein Build-Schritt, keine Dependencies.

## Schnellstart

1. Repository klonen oder herunterladen
2. `index.html` im Browser öffnen  
   **oder** einen lokalen Server starten (empfohlen, damit `fetch` für `lights.json` funktioniert):

```bash
# Mit Python (meist schon vorhanden)
python -m http.server 8080

# oder mit npx
npx serve .
```

Dann im Browser öffnen: [http://localhost:8080](http://localhost:8080)

## Funktionen

- Drei Räume aus `lights.json` (Wohnzimmer, Küche, Schlafzimmer)
- Jede Licht-Kachel zeigt Name, Zustand (An/Aus) und Helligkeit
- **Klick auf die Kachel** schaltet das Licht um  
  – Beim Einschalten ohne Helligkeit startet es bei **100 %**
- **Schieberegler** steuert die Helligkeit (0–100 %)  
  – Bei 0 % geht das Licht aus  
  – Wird der Regler von 0 nach oben gezogen, geht das Licht an
- Dunkles, ruhiges Design, mobiltauglich (getestet ab ca. 375 px Breite)
- **Extra:** Zustand bleibt nach Reload erhalten (`localStorage`)
- **Extra:** „Alle aus“-Button pro Raum
- **Extra:** Tastatursteuerung (Tab + Enter / Leertaste)

## Dateistruktur

```
ayvo-testaufgabe/
├── index.html      # Markup
├── style.css       # Dark Theme + Layout
├── app.js          # Logik (Laden, Toggle, Slider, Persistenz)
├── lights.json     # Beispieldaten
└── README.md
```

## Verwendung von KI

Die Aufgabe wurde mit Unterstützung von **Grok (xAI)** umgesetzt:

- Struktur und Anforderungen aus dem Aufgaben-PDF / Screenshot extrahiert
- Grundgerüst (HTML/CSS/JS) und dunkles Design entworfen
- Logik für Toggle, Slider-Regeln und localStorage formuliert
- README und Kommentare im Code geschrieben

Der Code ist bewusst einfach und nachvollziehbar gehalten, damit er im Gespräch erklärt werden kann.

## Hinweise zur Bewertung

- Alles läuft ohne Fehler in der Browser-Konsole
- Code ist klar strukturiert und kommentiert
- Funktioniert auf schmalen Bildschirmen
- Projekt startet mit den obigen zwei Schritten ohne weitere Fragen
