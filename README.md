# Geisterschicht

Ein Browserspiel von Fast-Shift_J Studios. Du bist Nachtwache in einem alten Museum und beobachtest von 0 bis 6 Uhr sechs Überwachungskameras. Findest du eine Veränderung, meldest du Raum und Art. Bei vier ungemeldeten Veränderungen gleichzeitig ist die Nacht verloren.

## Starten

`index.html` in einem aktuellen Browser öffnen. Es gibt keinen Build-Schritt, und das Spiel lädt nichts von fremden Servern nach.

## Steuerung

| Eingabe | Wirkung |
| --- | --- |
| Bild antippen oder anklicken | heran- und wegzoomen |
| Wischen, ← →, 1 bis 6 | Kamera wechseln |
| D, B, F, G | Figur gedreht, Bild verändert, Gegenstand fehlt, Gestalt erschienen |
| Eingabetaste | melden |
| A, M, P | Archivbild, Ton, Pause |

Schreckmomente lassen sich am Start und in der Pause abschalten.

## Aufbau

- `js/kit.js`: Texturen, Materialien, Formen
- `js/figures.js`: Statuen, Tiere, Gestalten
- `js/paintings.js`: Gemälde
- `js/rooms.js`: die sechs Räume und ihre Veränderungen
- `js/camera.js`: Darstellung und Kamerarauschen
- `js/audio.js`: Geräusche
- `js/game.js`: Spielablauf und Bedienung

Lizenzen von three.js und den Schriften: `LIZENZEN.txt`
