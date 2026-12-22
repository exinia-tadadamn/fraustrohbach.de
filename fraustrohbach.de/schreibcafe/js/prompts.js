// Die Speisekarte: Schreibimpulse, Formen und Zutaten.
import { fuenfzehn, mischen } from './woerter.js';

export const KATEGORIEN = {
  gedicht: { name: 'Gedicht', getraenk: 'Espresso Lyrik', info: 'kurz, stark, mit Nachhall' },
  journal: { name: 'Journaling', getraenk: 'Hafermilch-Innenschau', info: 'warm, ehrlich, nur für dich' },
  fiktion: { name: 'Fiction', getraenk: 'Mokka Fantastik', info: 'dunkel geröstet, mit Wendung' },
  frei: { name: 'Freies Blatt', getraenk: 'Leere Tasse', info: 'ohne Impuls, einfach los' }
};

const p = (t, ...f) => ({ t, f });
const IMPULSE = {
  gedicht: [
    p('Beschreibe den Mond, ohne ihn zu nennen. Er schuldet dir noch etwas.', 'kosmos', 'nacht'),
    p('Ein Gegenstand in deiner Küche hat alles mitgehört. Gib ihm das Wort.', 'kueche', 'haus'),
    p('Schreib die Gebrauchsanweisung für eine Umarmung.', 'koerper', 'handwerk'),
    p('Deine Katze ist in Wahrheit Astronomin. Was trägt sie nachts in ihr Logbuch ein?', 'tier', 'kosmos'),
    p('Ein Brief an das Wasser, in dem du schwimmen gelernt hast.', 'wasser', 'papier'),
    p('Was sagt der Fahrstuhl, wenn er zwischen zwei Stockwerken anhält?', 'stadt', 'klang'),
    p('Das letzte Geräusch, bevor ein Haus einschläft.', 'nacht', 'klang', 'haus'),
    p('Fang mit einem Geruch an. Nenne den Menschen erst in der letzten Zeile.', 'kueche', 'koerper'),
    p('Die Zeit hat heute frei. Was tut sie mit ihren Händen?', 'zeit', 'koerper'),
    p('Eine Liebeserklärung an ein Wort, das kaum noch jemand benutzt.', 'papier', 'zeit'),
    p('Du findest eine Narbe an einem Baum. Sie passt genau zu deiner.', 'pflanze', 'koerper'),
    p('Ein Komet kommt alle siebzig Jahre an deinem Fenster vorbei. Diesmal hält er an.', 'kosmos', 'haus'),
    p('Inventur: Was liegt in der untersten Schublade deines Gedächtnisses?', 'haus', 'zeit'),
    p('Schreib über Wut, aber benutze nur Wetter.', 'wetter', 'gefuehl'),
    p('Der Schatten kündigt. Er nennt drei Gründe.', 'nacht', 'licht'),
    p('Ein Gespräch zwischen einem Streichholz und der Sonne.', 'licht', 'kosmos'),
    p('Schreib das Gedicht, das auf der Rückseite einer Quittung steht.', 'papier', 'stadt'),
    p('Eine Stadt, in der nur nachts gesprochen werden darf.', 'stadt', 'nacht'),
    p('Dein Heimweh hat eine Postadresse. Wer wohnt dort inzwischen?', 'reise', 'gefuehl'),
    p('Der Regen fällt nach oben, und niemand außer dir wundert sich.', 'wetter', 'mythos'),
    p('Beschreibe eine Farbe für jemanden, der nur hören kann.', 'licht', 'klang'),
    p('Das Meer räumt auf. Was gibt es zurück?', 'wasser', 'zeit'),
    p('Ein Schlaflied für eine ausgediente Raumsonde.', 'kosmos', 'klang'),
    p('Alles, was du nicht gesagt hast, sitzt jetzt mit dir am Tisch.', 'gefuehl', 'kueche'),
    p('Eine Pflanze bricht durch den Asphalt. Schreib ihre Rede.', 'pflanze', 'stadt'),
    p('Nimm eine Erinnerung und lass sie rückwärts laufen.', 'zeit', 'reise'),
    p('Du bist die Naht zwischen zwei Stoffen, die sich nicht mögen.', 'handwerk', 'gefuehl'),
    p('Ein Drache lernt, eine Tasse zu halten.', 'mythos', 'kueche'),
    p('Was denkt der Spiegel, wenn niemand im Zimmer ist?', 'haus', 'licht'),
    p('Schreib über einen Abschied am Bahnsteig. Verrate nicht, wer fährt.', 'reise', 'gefuehl'),
    p('Dreimal hast du neu angefangen. Gib jedem Anfang eine Strophe.', 'zeit', 'pflanze'),
    p('Die Krähen halten Gericht. Du bist nur als Zeugin oder Zeuge geladen.', 'tier', 'mythos'),
    p('Eine Landkarte deines Körpers: Wo ist die Hauptstadt, wo das Niemandsland?', 'koerper', 'reise'),
    p('Du öffnest ein altes Buch, und jemand hat dich an den Rand gezeichnet.', 'papier', 'mythos'),
    p('Das kleinste Wunder dieser Woche, vergrößert auf Planetengröße.', 'kosmos', 'licht'),
    p('Ein Knopf fehlt. Erzähl davon, als wäre es ein Weltuntergang.', 'handwerk', 'haus'),
    p('Schreib an die Person, die nach dir in deiner Wohnung leben wird.', 'haus', 'papier'),
    p('Die Stille hat einen Akzent. Woher kommt sie?', 'klang', 'reise'),
    p('Was der Fuchs über Menschen erzählt, wenn seine Kinder nicht schlafen.', 'tier', 'nacht'),
    p('Ein Echo antwortet mit einem anderen Satz als deinem.', 'klang', 'mythos')
  ],
  journal: [
    p('Welcher Moment heute hätte ein eigenes Foto verdient? Beschreibe, was knapp außerhalb des Bildes lag.', 'licht', 'zeit'),
    p('Schreib einen Brief, den du nie abschickst. Fang an mit: „Was ich dir nicht gesagt habe …“', 'papier', 'gefuehl'),
    p('Wenn dein heutiger Tag ein Wetter wäre: Wie lautet der Bericht, und wie die Aussicht?', 'wetter', 'gefuehl'),
    p('Lass deine Müdigkeit und deine Neugier miteinander reden. Wer fängt an?', 'gefuehl', 'nacht'),
    p('Nenne fünf Dinge, die du gerade siehst, vier, die du hörst oder spürst. Welches davon will mehr Platz?', 'koerper', 'klang'),
    p('Was trägst du für andere mit dir herum? Pack den Rucksack aus, Stück für Stück.', 'reise', 'gefuehl'),
    p('Wann hast du zuletzt die Zeit vergessen? Was genau haben deine Hände dabei getan?', 'zeit', 'koerper'),
    p('Schreib deinem Ich von vor zehn Jahren drei Sätze, die es wirklich brauchen könnte.', 'zeit', 'papier'),
    p('Welche Regel in deinem Leben hast du nie selbst aufgestellt?', 'haus', 'gefuehl'),
    p('Beschreibe einen Ort, an dem dein Atem langsamer wird. Geh in Gedanken durch die Tür.', 'pflanze', 'haus'),
    p('Was hat dich diese Woche zum Lachen gebracht, und wer hätte mitlachen sollen?', 'gefuehl', 'klang'),
    p('Eine Entscheidung klopft an. Biete ihr einen Kaffee an und frag, was sie will.', 'kueche', 'gefuehl'),
    p('Worauf bist du heimlich stolz? Schreib es so, wie es jemand sagen würde, der dich liebt.', 'gefuehl', 'licht'),
    p('Welcher Satz geht dir seit Tagen nach? Woher kennst du seine Stimme?', 'klang', 'papier'),
    p('Dein Körper schreibt dir eine kurze Nachricht. Was steht darin?', 'koerper', 'papier'),
    p('Was würdest du tun, wenn es garantiert mittelmäßig werden dürfte?', 'handwerk', 'gefuehl'),
    p('Such dir einen Gegenstand in Reichweite. Erzähl, wie er zu dir kam und warum er bleiben darf.', 'haus', 'handwerk'),
    p('Wovon möchtest du weniger, wovon mehr? Bleib bei Dingen, die man anfassen kann.', 'haus', 'kueche'),
    p('Beschreibe den heutigen Tag aus der Sicht einer Katze, die dich beobachtet hat.', 'tier', 'haus'),
    p('Welche Tür hast du zugemacht, ohne es zu merken?', 'haus', 'zeit'),
    p('Schreib auf, was du heute gelernt hast, auch wenn es winzig ist. Wer sollte es noch wissen?', 'papier', 'licht'),
    p('Was gibt dir Schwerkraft? Und was lässt dich schweben?', 'kosmos', 'gefuehl'),
    p('Erzähl von einem Geräusch deiner Kindheit, bis du den Raum dazu siehst.', 'klang', 'zeit'),
    p('Du darfst eine Sorge für heute in den Orbit schießen. Welche, und wann kommt sie wieder vorbei?', 'kosmos', 'gefuehl'),
    p('Wofür bist du dankbar, obwohl es anstrengend war?', 'gefuehl', 'pflanze'),
    p('Welche Frage würdest du gern gestellt bekommen? Stell sie dir und antworte.', 'mythos', 'papier'),
    p('Wie sieht ein guter, ganz gewöhnlicher Dienstag in einem Jahr aus? Geh Stunde für Stunde.', 'zeit', 'kueche'),
    p('Wo hast du heute Ja gesagt und Nein gemeint?', 'koerper', 'gefuehl')
  ],
  fiktion: [
    p('Im Café am Rand der Milchstraße bestellt jemand jeden Abend zwei Tassen und trinkt nur eine. Heute kommt die zweite Person.', 'kosmos', 'kueche'),
    p('Beginne mit dem Satz: „Die Katze war schon da, als die Station gebaut wurde.“', 'tier', 'kosmos'),
    p('In einer Bibliothek werden Bücher zurückgegeben, die noch niemand geschrieben hat. Auf einem steht dein Name.', 'papier', 'zeit'),
    p('Eine Uhrmacherin findet in einer Taschenuhr eine Stunde, die jemand versteckt hat.', 'zeit', 'handwerk'),
    p('Zwei Fremde teilen sich im Nachtzug ein Abteil. Beide lügen über ihr Ziel, aus demselben Grund.', 'reise', 'nacht'),
    p('Jemand verkauft auf dem Flohmarkt Erinnerungen in Marmeladengläsern. Eine davon gehört dir.', 'zeit', 'kueche'),
    p('Das Dorf stimmt jedes Jahr darüber ab, was vergessen wird. Dieses Jahr fehlt eine Stimme.', 'stadt', 'mythos'),
    p('Ein Funkspruch aus der Zukunft besteht nur aus einem Rezept.', 'kosmos', 'kueche'),
    p('Die Leuchtturmwärterin bemerkt, dass ein Schiff seit elf Jahren dieselbe Strecke fährt.', 'wasser', 'zeit'),
    p('Erzähl eine Trennung nur über die Gegenstände, die in der Wohnung bleiben.', 'haus', 'gefuehl'),
    p('Eine Hexe hat Schreibblockade, und das ist für alle gefährlich.', 'mythos', 'papier'),
    p('Nach dem Stromausfall leuchtet in der ganzen Stadt genau ein Fenster.', 'stadt', 'licht'),
    p('Ein Doppelgänger taucht auf. Er führt dein Leben etwas besser als du.', 'mythos', 'gefuehl'),
    p('Auf dem Dachboden steht ein Koffer, der jedes Mal schwerer ist.', 'haus', 'reise'),
    p('Die Gärtnerin zieht Pflanzen, die Gespräche wiederholen. Eine sagt etwas, das niemand gesagt haben will.', 'pflanze', 'klang'),
    p('Schreib eine Szene, in der zwei Menschen über Suppe streiten und in Wahrheit über das Erbe.', 'kueche', 'gefuehl')
  ]
};

// Aus drei Töpfen gewürfelt: Figur + Ort + Störung ergibt über 2000 Geschichten.
const FIGUR = [
  ['Eine Kartografin, die sich ständig verläuft,', 'reise'], ['Ein pensionierter Zauberer', 'mythos'], ['Eine Astronautin mit Höhenangst', 'kosmos'],
  ['Eine Klavierstimmerin, die nichts mehr hören will,', 'klang'], ['Ein sprechender Kater ohne Ausweis', 'tier'], ['Eine Archivarin für verlorene Dinge', 'papier'],
  ['Ein Nachtwächter, der tagsüber träumt,', 'nacht'], ['Eine Schneiderin mit einem Geheimnis im Saum', 'handwerk'], ['Ein Kind, das nur in Fragen spricht,', 'gefuehl'],
  ['Eine Zeitreisende, die immer zu spät kommt,', 'zeit'], ['Ein Taxifahrer, der jede Lüge riecht,', 'stadt'], ['Eine Botanikerin von einem Planeten ohne Grün', 'pflanze'], ['Ein Geist mit Lampenfieber', 'mythos']
];
const ORT = [
  ['strandet in einem Waschsalon auf dem Mars.', 'kosmos'], ['wartet an einer Haltestelle, die auf keinem Plan steht.', 'stadt'], ['übernimmt für eine Nacht das Katzen-Space-Café.', 'tier'],
  ['zieht in ein Haus mit einem Zimmer zu viel.', 'haus'], ['steigt in den falschen Nachtzug.', 'reise'], ['sitzt auf einer Insel fest, die langsam wandert.', 'wasser'],
  ['wacht in einem Theater auf, mitten in der Vorstellung.', 'klang'], ['betritt einen Wald, in dem es rückwärts schneit.', 'wetter'], ['findet unter der Stadt einen zweiten Himmel.', 'licht'],
  ['muss eine Nacht im Museum für Zukunft verbringen.', 'zeit'], ['landet auf der Hochzeit einer völlig fremden Familie.', 'gefuehl'], ['öffnet ein Restaurant für Gespenster.', 'kueche']
];
const STOERUNG = [
  'Dann klingelt ein Telefon, das nicht angeschlossen ist.', 'Jemand dort kennt den Namen, den sonst niemand kennt.', 'Es gibt nur eine Regel, und sie ist schon gebrochen.',
  'Um Mitternacht fehlt ein Gegenstand, und alle sehen in dieselbe Richtung.', 'Ein Brief wartet dort, geschrieben in der eigenen Handschrift.', 'Der einzige Ausweg verlangt die Wahrheit.',
  'Alle anderen scheinen auf genau diesen Moment gewartet zu haben.', 'Eine Tür geht auf, die vorher gemalt war.', 'Bis zum Morgen muss jemand verziehen haben.',
  'Etwas Kleines, Warmes atmet in der Manteltasche.', 'Und die Uhr zählt nicht vorwärts, sondern herunter.', 'Der Preis für die Rückfahrt ist eine Erinnerung.', 'Das Echo erzählt die Geschichte anders.', 'Nur die Katze bleibt völlig ruhig.'
];

const f = (id, name, info, extra = {}) => ({ id, name, info, ...extra });
export const FORMEN = {
  gedicht: [
    f('frei', 'Freier Vers', 'Kein Reim, kein festes Maß. Dein Werkzeug ist der Zeilenbruch: Brich dort, wo ein Atemzug oder eine Überraschung sitzt.'),
    f('haiku', 'Haiku', 'Drei Zeilen mit 5, 7 und 5 Silben. Ein Augenblick, gern mit Jahreszeit, und zwischen zwei Bildern ein Schnitt.', { mass: 'silben', soll: [5, 7, 5] }),
    f('tanka', 'Tanka', 'Fünf Zeilen mit 5, 7, 5, 7 und 7 Silben. Oben das Bild, unten das Gefühl dazu.', { mass: 'silben', soll: [5, 7, 5, 7, 7] }),
    f('elfchen', 'Elfchen', 'Elf Wörter in fünf Zeilen: 1, 2, 3, 4 und am Ende wieder 1.', { mass: 'woerter', soll: [1, 2, 3, 4, 1] }),
    f('sonett', 'Sonett', 'Vierzehn Zeilen: zwei Vierzeiler, zwei Dreizeiler. Zwischen Zeile 8 und 9 dreht sich der Gedanke.', { zeilen: 14 }),
    f('pantun', 'Pantun', 'Vierzeiler. Zeile 2 und 4 jeder Strophe kehren als Zeile 1 und 3 der nächsten wieder. Die Wiederholung verändert den Sinn.'),
    f('akrostichon', 'Akrostichon', 'Die Anfangsbuchstaben der Zeilen ergeben von oben nach unten ein Wort. Nimm eines der fünfzehn.'),
    f('liste', 'Listengedicht', 'Eine Aufzählung, in der jeder Punkt etwas konkreter oder seltsamer wird. Der letzte tut weh oder leuchtet.'),
    f('prosa', 'Prosagedicht', 'Ein Block ohne Zeilenbruch, aber mit der Dichte eines Gedichts. Rhythmus und Bild tragen alles.'),
    f('rondell', 'Rondell', 'Acht Zeilen. Zeile 2, 4 und 7 sind gleich. Such dir dafür einen Satz, der dreimal anders klingen kann.', { zeilen: 8 }),
    f('zweizeiler', 'Zweizeiler', 'Strophen aus je zwei Zeilen. Der Leerraum dazwischen darf etwas verschweigen.'),
    f('ghasel', 'Ghasel', 'Zweizeiler, die jeweils auf dasselbe Wort enden. Jedes Paar darf für sich stehen wie eine Perle.'),
    f('anapher', 'Anapher', 'Beginne jede Zeile mit denselben Worten, zum Beispiel „Ich erinnere mich“. Brich das Muster genau einmal.'),
    f('spoken', 'Spoken Word', 'Für die Bühne: Binnenreime, Wiederholung, Tempo. Schreib so, dass dein Atem mitkommt.')
  ],
  journal: [
    f('fluss', 'Schreibfluss', 'Nicht absetzen, nicht korrigieren. Fällt dir nichts ein, schreib genau das hin, bis etwas kommt.'),
    f('brief', 'Brief', 'Mit Anrede und Gruß. Du musst ihn niemandem zeigen.'),
    f('dialog', 'Dialog', 'Zwei Stimmen im Wechsel. Lass beide ausreden, auch die unbequeme.'),
    f('stichworte', 'Stichworte', 'Zehn Punkte, höchstens ein Satz pro Punkt. Unterstreiche in Gedanken den wärmsten.'),
    f('drei', 'Drei Blicke', 'Ein Absatz dazu, was geschah. Einer dazu, was du fühltest. Einer dazu, was du jetzt darüber denkst.'),
    f('logbuch', 'Logbuch', 'Datum, Position, Wetter, Vorkommnisse. Nüchtern anfangen, dann darf es kippen.')
  ],
  fiktion: [
    f('szene', 'Szene', 'Ein Ort, eine Zeit, jemand will etwas. Steig spät ein und früh wieder aus.'),
    f('mini', 'Minigeschichte', 'Höchstens 300 Wörter. Eine Veränderung genügt.', { maxWoerter: 300 }),
    f('dialog', 'Nur Dialog', 'Keine Beschreibung, keine Begleitsätze. Man muss trotzdem merken, wer spricht.'),
    f('briefe', 'In Briefen', 'Zwei oder drei Briefe. Das Wichtigste steht zwischen ihnen.'),
    f('ich', 'Unzuverlässiges Ich', 'Ich-Form. Die erzählende Person verschweigt etwas, und wir kommen ihr auf die Schliche.'),
    f('anfang', 'Romananfang', 'Nur die erste Seite. Am Ende soll man umblättern müssen.')
  ]
};

const ZUTATEN = {
  gedicht: ['Kein einziges Adjektiv.', 'Das Wort „Herz“ ist heute aus.', 'Baue eine Frage ein, die offen bleibt.', 'Eine Zeile besteht aus nur einem Wort.', 'Ein Geschmack muss vorkommen.', 'Ende mit einem Bild, nicht mit einer Erklärung.', 'Verwende eine Zahl, die etwas verrät.', 'Lass zwei Wörter, die sich nie begegnen, nebeneinander stehen.', 'Schreib alles im Präsens.', 'Irgendwo schnurrt etwas.', 'Kein „wie“: Mach aus jedem Vergleich eine Metapher.', 'Sprich jemanden direkt an.', 'Die erste und die letzte Zeile teilen sich ein Wort.', 'Erfinde ein zusammengesetztes Hauptwort.', 'Nenne ein Material, das man anfassen kann.', 'Streich am Ende deine erste Strophe und schau, ob etwas fehlt.'],
  journal: ['Schreib mit der Hand am Kaffee: in aller Ruhe.', 'Ein Satz darf kindisch sein.', 'Das Wort „müssen“ bleibt heute draußen.', 'Beginne drei Sätze mit „Vielleicht“.', 'Eine Farbe muss vorkommen.', 'Ende mit etwas, das du morgen tun kannst.', 'Sei zu dir so höflich wie zu einem Gast.', 'Benenne das Gefühl genauer als „gut“ oder „schlecht“.', 'Erlaube dir einen Widerspruch.', 'Beschreibe ein Detail, das sonst niemand bemerkt hätte.'],
  fiktion: ['Niemand sagt, was er wirklich will.', 'Eine Katze weiß mehr als die Figuren.', 'Ein Gegenstand wechselt den Besitzer.', 'Der wichtigste Satz ist gelogen.', 'Benutze einen Geruch, um die Stimmung zu drehen.', 'Alles geschieht in weniger als zehn Minuten.', 'Der erste Satz enthält ein Geräusch.', 'Jemand lacht im falschen Moment.', 'Kein Wort über Gefühle. Man muss sie sehen.', 'Der letzte Satz ist kürzer als fünf Wörter.', 'Das Wetter arbeitet gegen alle.', 'Eine Figur hat eine seltsame Angewohnheit mit ihren Händen.']
};

// Kartenstapel: Es wiederholt sich erst etwas, wenn alles einmal dran war. Der Stand bleibt auf dem Gerät.
function ziehe(name, liste) {
  const key = 'schreibcafe.stapel.' + name;
  let rest = [];
  try { rest = JSON.parse(localStorage.getItem(key)) || []; } catch (_) { /* neuer Stapel */ }
  rest = rest.filter(i => i < liste.length);
  if (!rest.length) rest = mischen(liste.map((_, i) => i));
  const i = rest.pop();
  try { localStorage.setItem(key, JSON.stringify(rest)); } catch (_) { /* voll: dann eben mit Wiederholung */ }
  return liste[i];
}

export function bestellen(kat, formId = '') {
  if (kat === 'frei') return { kat, prompt: '', form: '', zutat: '', felder: [], woerter: fuenfzehn() };
  let imp;
  if (kat === 'fiktion' && Math.random() < .5) {
    const a = ziehe('figur', FIGUR), b = ziehe('ort', ORT);
    imp = p(`${a[0]} ${b[0]} ${ziehe('stoerung', STOERUNG)}`, a[1], b[1]);
  } else imp = ziehe(kat, IMPULSE[kat]);
  const form = FORMEN[kat].find(x => x.id === formId) || ziehe('form.' + kat, FORMEN[kat]);
  return { kat, prompt: imp.t, form: form.id, zutat: ziehe('zutat.' + kat, ZUTATEN[kat]), felder: imp.f, woerter: fuenfzehn(imp.f) };
}
export const formVon = (kat, id) => (FORMEN[kat] || []).find(x => x.id === id) || null;

export const silben = zeile => (zeile.toLocaleLowerCase('de').match(/aa|ee|oo|ie|ei|ey|ai|ay|au|äu|eu|[aeiouyäöü]/g) || []).length;
export const woerterIn = s => (s.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu) || []).length;
