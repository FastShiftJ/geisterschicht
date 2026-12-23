/* Geisterschicht: die drei Orte und die Geschichte zwischen den Nächten. */
(() => {
  'use strict';
  GS.orte = {
    museum: { name: 'Museum', ganz: 'Städtisches Museum', raeume: ['Eingangshalle', 'Skulpturensaal', 'Gemäldegalerie', 'Ägyptische Kammer', 'Naturkundesaal', 'Depot'], spalten: [4, 4, 4, 4, 5, 3], zahl: 80, funk: { 1: 'Ein Uhr. Alle Türen sind verriegelt.', 2: 'Zwei Uhr. Außer dir ist niemand im Haus.', 3: 'Drei Uhr. Halt die Augen offen.', 4: 'Vier Uhr. Da war etwas auf Leitung zwei.', 5: 'Fünf Uhr. Nur noch eine Stunde.' } },
    hotel: { name: 'Hotel', ganz: 'Hotel Meridian', raeume: ['Empfangshalle', 'Flur im 3. Stock', 'Zimmer 313', 'Speisesaal', 'Küche', 'Waschkeller'], spalten: [4, 4, 4, 4, 4, 4], zahl: 74, funk: { 1: 'Ein Uhr. Das Haus steht seit Jahren leer.', 2: 'Zwei Uhr. Der Fahrstuhl ist abgeschaltet. Eigentlich.', 3: 'Drei Uhr. Zimmer 313 hat gerade geklingelt.', 4: 'Vier Uhr. Niemand hat Frühstück bestellt.', 5: 'Fünf Uhr. Bald ist Abreise.' } },
    aquarium: { name: 'Aquarium', ganz: 'Falks Aquarium', raeume: ['Kassenhalle', 'Großes Becken', 'Quallensaal', 'Pinguinbucht', 'Tropenhaus', 'Pumpenraum'], spalten: [4, 4, 4, 4, 4, 4], zahl: 78, funk: { 1: 'Ein Uhr. Die Pumpen laufen ruhig.', 2: 'Zwei Uhr. Der Wasserstand stimmt.', 3: 'Drei Uhr. Im großen Becken ist niemand. Schau trotzdem nach.', 4: 'Vier Uhr. Jemand hat an die Scheibe geklopft.', 5: 'Fünf Uhr. Gleich wird es hell über dem Wasser.' } },
  };

  /* erste: Zeit bis zur ersten Veränderung; von/bis: Abstand zu Beginn und am Ende; frist: Mindestabstand vor der vierten offenen.
     kam, strom: Abstand der Störungen; geist: Beginn, Zeit je Raum, Ruhe nach dem Vertreiben. Alles in Sekunden. */
  GS.naechte = [
    { ort: 'museum', titel: 'Der Schlüsselbund', cfg: { erste: 32, von: 36, bis: 27, frist: 28, archiv: 5 },
      text: ['Das Museum hat lange nach jemandem für die Nacht gesucht. Dich haben sie nach zwei Fragen genommen: Schläfst du leicht ein? Zählst du gern?',
        'Der Reeder Aurelius Falk hat das Haus 1913 gegründet und gefüllt mit allem, was er tragen lassen konnte. Zum Schlüsselbund bekommst du ein altes Dienstbuch. Du sollst es weiterführen.',
        'Der letzte Eintrag ist vom 12. Oktober 1974: „0 Uhr, Schicht übernommen. M. Lind.“ Darunter ist eine Zeile frei. Danach kommen nur noch leere Seiten.'],
      neu: 'Präg dir die Räume ein und melde, was sich verändert. Bei vier offenen Veränderungen zur selben Zeit ist die Nacht verloren.' },
    { ort: 'museum', titel: 'Die freie Zeile', cfg: { erste: 28, von: 32, bis: 23, frist: 25, archiv: 4, kam: [55, 85] },
      text: ['„Marta Lind“, sagt der Mann von der Frühschicht und rührt lange in seinem Kaffee. „Zwanzig Jahre lang die Nachtwache hier. Eines Morgens hing ihr Mantel am Haken, der Kaffee war noch warm, und sie war fort.“',
        'Er zeigt dir ein Foto der Skulpturenhalle aus jenem Herbst. Du siehst es dir zweimal an. Der Löwe, die Büste, die Fackelträgerin: Alles steht darauf so, wie es heute Nacht stand, bevor du es gemeldet hast.'],
      neu: 'Die alten Leitungen machen Ärger. Fällt eine Kamera aus, starte sie neu. Das dauert ein paar Sekunden, und die Uhr läuft weiter.' },
    { ort: 'hotel', titel: 'Zimmer 313', cfg: { erste: 25, von: 30, bis: 20, frist: 22, archiv: 4, kam: [75, 110], strom: [85, 125] },
      text: ['Falk gehörte auch das Hotel Meridian am Hafen. Als es schloss, kam die halbe Einrichtung ins Depot des Museums. Der Rest steht noch dort, und heute Nacht passt du darauf auf.',
        'Im Gästebuch findest du ihren Namen. Zimmer 313, für ein ganzes Jahr im Voraus bezahlt. Marta Lind hat hier nach ihren Schichten geschlafen.',
        'Das Bett ist frisch bezogen. Der Portier schwört, dass seit 1974 niemand einen Schlüssel für dieses Zimmer hatte.'],
      neu: 'Im Hotel fällt der Strom aus. Dann sind alle Kameras dunkel, bis du die vier Sicherungen wieder eingeschaltet hast.' },
    { ort: 'aquarium', titel: 'Unter Wasser', cfg: { erste: 25, von: 29, bis: 20, frist: 22, archiv: 4, kam: [85, 120], geist: [40, 20, 55] },
      text: ['Falks drittes Haus. Vor jeder Schicht hat Marta hier die Fische gefüttert, dann ist sie zu Fuß hinüber ins Museum gegangen. Ihre Tasse steht noch im Pumpenraum.',
        'Der Hausmeister erzählt es dir leise. Seit Jahren geht nachts jemand durch die Räume. Immer derselbe Weg, immer in Ruhe, vor jedem Becken ein kurzer Halt.',
        'Du kennst diesen Gang. Du gehst ihn jede Nacht mit den Augen. Das ist kein Spuk. Das ist ein Rundgang.'],
      neu: 'Jemand wandert durch die Räume und lässt nichts, wie es war. Such den hellen Schein und leuchte ihn an, bis er weicht. Schau nicht zu lange ohne Licht hin. Der Akku ist klein.' },
    { ort: 'museum', titel: 'Der letzte Rundgang', cfg: { erste: 20, von: 25, bis: 16, frist: 18, archiv: 3, kam: [75, 110], strom: [120, 165], geist: [60, 16, 45] },
      text: ['Jetzt verstehst du es. Sie dreht die Statuen, damit sie zählen kann. Sie nimmt mit, was im Weg steht. Sie rückt das Haus zurecht, wie es am 12. Oktober 1974 war, denn für sie ist es immer noch diese Nacht.',
        'Eine Wache darf erst gehen, wenn sie ausgetragen ist. Und in der Zeile unter ihrem Namen steht nichts.',
        'Du nimmst einen Stift mit. Halte bis sechs Uhr durch, dann gehört das Dienstbuch dir. Und dein Licht sagt ihr so lange, was sie wissen muss: Hier wacht schon jemand.'],
      neu: 'Alles auf einmal: gestörte Kameras, Stromausfälle und der Rundgang.' },
  ];
  GS.epilog = { titel: 'Sechs Uhr', text: ['Du schlägst das alte Dienstbuch auf und schreibst in die freie Zeile: „6 Uhr, Schicht beendet. Keine besonderen Vorkommnisse. Ausgetragen für M. Lind.“',
    'Die Tinte trocknet. Unten in der Eingangshalle geht das Portal auf, von innen, und fällt sanft wieder ins Schloss. Auf Kamera 1 liegt ein Streifen Morgenlicht auf der Treppe.',
    'In der nächsten Nacht steht jede Statue still. Um Punkt null Uhr findest du auf deinem Pult eine zweite Tasse Kaffee. Sie ist noch warm.'] };
})();
