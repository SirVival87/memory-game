# Memory

Memory-Spiel für zwei Spieler (Blau und Orange) mit vier Themes, drei Spielfeldgrößen und eigenem Design je Theme. Umgesetzt nach dem Figma-Design „Memory“ mit Vite, TypeScript und SCSS, ohne Framework.

## Starten

```bash
npm install
npm run dev       # Entwicklungsserver
npm run build     # Typprüfung (tsc) und Build nach dist/
npm run preview   # Build lokal ansehen
```

Die App ist für den Pfad `/memory-game/` gebaut (`base` in `vite.config.ts`).

## User Stories

| User Story | Umsetzung |
|---|---|
| **US1** Startseite | Homescreen nach Figma, Play-Button führt zu den Settings, großer Controller unten links, Controller-Icon im Button kippt beim Hover, der Pfeil wächst. |
| **US2** Auswahl | Spieler Blau/Orange, Spielfeld 16/24/36 Karten, 4 Themes. Start ist erst möglich, wenn alles gewählt ist. |
| **US3** Layouts | Das Theme ändert Farbschema, Schriften und die Motive der Karten. |
| **US4** Spielfeld | Spielfeld in der gewählten Größe, Punktestand, aktueller Spieler und „Exit game“ über dem Spielfeld, Karten drehen sich mit 3D-Animation. |
| **US5** Spielende | Das letzte Paar bleibt kurz sichtbar, dann „Game over“ mit Endstand und nach 4 Sekunden Gewinner oder Unentschieden, Button zurück zum Start für eine neue Runde. |

## Extras

- **4 Themes statt 2:** Code vibes, Gaming, DA Projects und Food, jeweils mit eigenen Farben, Schriften, Kartenmotiven, Buttons, Popup und Result-Screens nach Figma.
- **Unentschieden-Screen** („It's a draw“) mit Waage zusätzlich zum Gewinner-Screen.
- **Exit-Popup** als `<dialog>` mit Rückfrage, Texte und Buttons je Theme wie in Figma.
- **Settings:**
  - Gewählte Option wird mit einem gelben Pfeil animiert hervorgehoben, beim Hover erscheinen Punkt und Pfeil als Vorschau.
  - Eine Auswahl lässt sich durch erneutes Klicken wieder abwählen.
  - Die Leiste unten zeigt die Auswahl, die Quadrate an den Trennern erscheinen Schritt für Schritt mit jeder Auswahl.
  - Vorschau-Bild je Theme, wechselt schon beim Hover über ein Theme. Solange kein Theme gewählt ist, wird die Vorschau grau und blass angezeigt, damit sie nicht wie eine Auswahl wirkt.
- **Responsive bis 280 px Breite:**
  - Große Überschriften wachsen mit der Fensterbreite (`fluid()`), bei 1440 px genau die Figma-Werte. Die Schrift wächst auch beim Zoomen mit.
  - Settings mit Container Queries: Die Spalten bleiben nebeneinander, solange es passt. Ist die rechte Spalte zu schmal, rutscht der Start-Button unter die Auswahl, und die Vorschau wird kleiner.
  - Das Spielfeld füllt den Platz unter der Kopfzeile: Die Spaltenzahl mit den größten Karten wird berechnet (z. B. 4 × 9 statt 6 × 6 auf dem Handy), die Kartengröße passt sich Breite und Höhe an und ist höchstens so groß wie in Figma.
- **Widescreen ab 1440 px:** Inhalt bleibt 1440 px breit und mittig, Hintergrund und der lange Konfettistreifen gehen über die volle Breite.
- **Keine Verschiebungen im Layout:** Die Leiste in den Settings und der Punktestand im Spiel reservieren die Breite ihres längsten möglichen Inhalts, die Kopfzeile im Spiel hat eine feste Mitte. Vorschaubilder und der Pokal werden vorgeladen, damit sie ohne Verzögerung erscheinen.
- **Barrierefreiheit:** Labels für Buttons ohne sichtbaren Text, Überschrift für Screenreader auf der Spielseite, Fieldsets mit Legend in den Settings.
- **Schriften lokal** eingebunden (kein Google-Fonts-CDN).

## Bewusste Abweichungen vom Design

- **„Choose starting player“ statt „Choose player“:** Die Auswahl legt fest, welcher Spieler beginnt. Die neue Überschrift beschreibt das genauer.
- **Spielfeld mit 24 Karten:** Am Desktop 6 × 4 wie im Figma-Design. Die Checkliste nennt „4x6“. Auf schmalen Bildschirmen (z. B. Handy hochkant) wählt das Spiel automatisch 4 × 6.
- **Spielfeld auf kleinen Bildschirmen:** Die Aufteilung kann vom Figma-Layout abweichen (z. B. 4 × 9 bei 36 Karten), damit die Karten so groß wie möglich bleiben.
- **Konfetti:** Laut Figma nur im Theme Code vibes. Ab 1440 px hat der lange Streifen eine feste Höhe, damit er auf sehr breiten Bildschirmen den Text nicht überdeckt.

## Aufbau

```
src/
├─ main.ts
├─ ts/
│  ├─ types.ts, constants.ts, state.ts
│  ├─ navigation.ts       Wechsel zwischen den Seiten
│  ├─ settings.ts         Auswahl, Vorschau, Start-Button
│  ├─ game-logic.ts       Deck, Züge, Punkte, Gewinner (nur State)
│  ├─ game.ts             Klicks, Anzeige, Spielfeld-Layout, Exit-Popup
│  └─ templates/          HTML-Templates je Seite
└─ styles/
   ├─ abstracts/          Variablen, Funktionen (px-to-rem, fluid), Mixins
   ├─ base/               Reset, Schriften, Typografie, Layout
   ├─ themes/             Farben und Schriften je Theme als CSS-Variablen
   ├─ components/         Button, Karte, Radio, Punktestand, Popup
   └─ pages/              Home, Settings, Spiel, Result
```

Das gewählte Theme steht als `data-theme` am `<body>`. Farben und Schriften wechseln über CSS-Variablen, die Kartenbilder über den Pfad.
