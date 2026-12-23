# Geisterschicht

Ein Browserspiel von Fast-Shift_J Studios. Du bist Nachtwache in Museum, Hotel und Aquarium und beobachtest von 0 bis 6 Uhr sechs Überwachungskameras. Findest du eine Veränderung, meldest du Raum und Art. Bei vier ungemeldeten Veränderungen gleichzeitig ist die Nacht verloren.

## Spielarten

- **Geschichte:** fünf Nächte, die immer schwerer werden, mit einem Dienstbuch zwischen den Nächten
- **Freie Nacht:** Ort und Schwierigkeit frei wählbar
- **Endlos:** Es wird nie sechs, der Rekord wird je Ort gespeichert

Unterwegs fallen Kameras und Strom aus, und ein Geist wandert durch die Räume, bis man ihn mit Licht vertreibt. Das Sammelbuch zeigt alle 232 Veränderungen, die man richtig gemeldet hat. Spielstand, Rekorde und Sammelbuch liegen nur im eigenen Browser.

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
| L | Licht an und aus |
| R | Kamera neu starten, nächste Sicherung einschalten |

Schreckmomente lassen sich am Start und in der Pause abschalten.

## Aufbau

- `js/kit.js`: Texturen, Materialien, Formen
- `js/figures.js`, `js/figures2.js`: Statuen, Tiere, Gestalten, Geist
- `js/paintings.js`, `js/paintings2.js`: Gemälde
- `js/rooms.js`: Raumgerüst und Museum
- `js/hotel.js`, `js/aquarium.js`: die beiden anderen Orte
- `js/story.js`: Orte, Nächte und Geschichte
- `js/camera.js`: Darstellung und Kamerarauschen
- `js/audio.js`: Geräusche
- `js/game.js`: Spielablauf und Bedienung

Lizenzen von three.js und den Schriften: `LIZENZEN.txt`
