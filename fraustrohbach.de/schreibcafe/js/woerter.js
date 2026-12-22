// Wortschatz: Hauptwörter nach Feldern. Zu jeder Bestellung werden 15 davon gezogen.
const w = s => s.trim().split(/\s+/);
export const FELDER = {
  kosmos: w(`Komet Umlaufbahn Mond Nebel Schwerkraft Satellit Milchstraße Sternwarte Finsternis Krater Rakete Teleskop Meteorit Vakuum Saturn Funkspruch Luftschleuse Asteroid Lichtjahr Raumanzug Sternbild Pulsar Horizont Kapsel Antenne Staubring`),
  nacht: w(`Mitternacht Schlaf Traum Kissen Laterne Dämmerung Schatten Eule Decke Flüstern Albtraum Kerze Schlaflied Nachtzug Fledermaus Wecker Dunkelheit Nachttisch Glühwürmchen Morgengrauen Stille Schlüsselloch Gähnen Vorhang`),
  wasser: w(`Ebbe Welle Anker Pfütze Brunnen Muschel Fluss Gischt Tropfen Treibholz Leuchtturm Ufer Strudel Regentonne Salz Möwe Hafen Floß Quelle Eisscholle Boje Schilf Kieselstein Netz Flaschenpost Schleuse`),
  haus: w(`Schlüssel Treppe Dachboden Fenster Türklinke Teppich Badewanne Schublade Spiegel Kellerlicht Tapete Schrank Klingel Stuhl Fußmatte Heizung Balkon Steckdose Lampe Regal Koffer Wäscheleine Kamin Glasscherbe`),
  kueche: w(`Kaffeetasse Zimt Löffel Brotkrume Pfanne Zucker Teekanne Birne Pfeffer Serviette Marmelade Kruste Haferschaum Messer Topf Zitrone Walnuss Rezept Dampf Teller Krug Honigmelone Kirschkern Hefe`),
  koerper: w(`Hand Knie Narbe Atem Zunge Schulter Wimper Puls Rippe Haut Daumen Nacken Gänsehaut Zahn Stirn Fingerabdruck Haarsträhne Ferse Handfläche Träne Rücken Lunge Sommersprosse Ellbogen`),
  tier: w(`Katze Pfote Krähe Schnurrhaar Fuchs Käfer Walfisch Spinne Schnecke Kolibri Igel Motte Wolf Feder Nest Libelle Hummel Tatze Reh Schwanz Ameise Schmetterling Fell Rabe Krake`),
  pflanze: w(`Moos Wurzel Distel Farn Rinde Knospe Klee Mohn Efeu Samen Dorn Lichtung Pilz Kastanie Blüte Brennnessel Ast Löwenzahn Birke Stamm Laub Unkraut Tulpenzwiebel Harz`),
  stadt: w(`Haltestelle Ampel Kiosk Rolltreppe Baustelle Kreuzung Parkbank Taube Schaufenster Tunnel Plakat Hinterhof Straßenbahn Fahrstuhl Litfaßsäule Waschsalon Brücke Gerüst Bordstein Neonröhre Dachrinne Gullydeckel Spielplatz Sirene`),
  reise: w(`Landkarte Bahnsteig Kompass Grenze Umweg Fahrkarte Rucksack Heimweh Postkarte Abschied Zelt Fernweh Fährte Gepäckband Wegweiser Herberge Pass Autobahn Andenken Ankunft Reisebegleitung Sackgasse Fernglas Verspätung`),
  zeit: w(`Uhrzeiger Kalender Augenblick Pendel Erinnerung Sanduhr Jahrhundert Gestern Minute Verfallsdatum Zukunft Zahnrad Jubiläum Pause Vergangenheit Archiv Fossil Zeitkapsel Echo Rost Anfang Ende Wiederholung Jahresring`),
  wetter: w(`Gewitter Nebelbank Frost Regenschirm Windstille Hagel Wolke Blitz Tau Schneeflocke Sturm Donner Hitze Regenbogen Eiszapfen Brise Thermometer Schwüle Luftdruck Schneewehe Pfützenrand Föhn Böe Raureif`),
  klang: w(`Geige Trommel Summen Pfiff Akkord Knistern Metronom Refrain Glocke Schallplatte Klavier Rauschen Stimme Kassette Mikrofon Schrei Oktave Mundharmonika Applaus Stimmgabel Taktstrich Wiegenlied Lautsprecher Radio`),
  handwerk: w(`Faden Nadel Hammer Knopf Leim Säge Knoten Naht Ziegel Schere Werkbank Nagel Fingerhut Schraube Glas Kupfer Zirkel Pinsel Lehm Webstuhl Zange Flicken Leiter Schablone`),
  gefuehl: w(`Trotz Sehnsucht Mut Geduld Scham Neugier Zorn Trost Zweifel Heimlichkeit Verrat Leichtsinn Eifersucht Dankbarkeit Wehmut Langeweile Übermut Zärtlichkeit Hoffnung Erleichterung Angst Staunen Schuld Freude`),
  papier: w(`Brief Tinte Radiergummi Umschlag Fußnote Briefmarke Bleistift Komma Lesezeichen Tagebuch Zeitung Wörterbuch Seite Unterschrift Notizzettel Schreibmaschine Papierflieger Randnotiz Bibliothek Klecks Zeile Alphabet Quittung Einkaufszettel`),
  licht: w(`Prisma Funke Glut Streichholz Glühbirne Lichtschalter Spiegelung Flamme Asche Silber Scheinwerfer Feuerwerk Glanz Linse Sonnenfleck Projektor Fotografie Bernstein Polarlicht Morgenrot Blende Perle Blau Scherenschnitt`),
  mythos: w(`Drache Labyrinth Zauberspruch Maske Orakel Geist Amulett Riese Fluch Krone Hexe Einhorn Schwelle Wunsch Rätsel Flügel Verwandlung Sphinx Prophezeiung Knochen Kelch Doppelgänger Unterwelt Talisman`)
};

export function mischen(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// 15 verschiedene Wörter: 7 passend zum Thema, der Rest quer aus anderen Feldern (Reibung macht Bilder).
export function fuenfzehn(felder = [], behalten = []) {
  const raus = [...new Set(behalten)].slice(0, 15);
  const nimm = (liste, n) => { for (const x of mischen(liste)) { if (n <= 0 || raus.length >= 15) return; if (!raus.includes(x)) { raus.push(x); n--; } } };
  nimm(felder.flatMap(f => FELDER[f] || []), 7);
  for (const f of mischen(Object.keys(FELDER).filter(f => !felder.includes(f)))) nimm(FELDER[f], 1);
  nimm(Object.values(FELDER).flat(), 15);
  return raus;
}

// Kommt ein Hauptwort im Text vor? Auch gebeugt: Hand → Hände, Katze → Katzen.
const glatt = s => s.toLocaleLowerCase('de').replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
const ENDUNG = /^(e|en|er|ern|n|s|es|ns|se|ses|sen|nen)?$/;
export function benutzt(woerter, text) {
  const tokens = new Set(glatt(text).match(/\p{L}+/gu) || []);
  return new Set(woerter.filter(x => { const g = glatt(x); for (const t of tokens) if (t.startsWith(g) && ENDUNG.test(t.slice(g.length))) return true; return false; }));
}
