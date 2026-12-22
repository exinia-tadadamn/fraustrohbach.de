// Externe Medien zum Hören & Lesen. Links öffnen in neuem Tab.
// Wo ein Kanal sich ändern kann, führt der Link zur Suche (bleibt immer gültig).
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

export default [
  { cat: 'Hören für den Anfang (A1–A2)', items: [
    { id: 'nos-mt', name: 'NOS Journaal in Makkelijke Taal', lvl: 'A2', kind: 'Video',
      what: 'Echte Nachrichten für Erwachsene – langsam und einfach erklärt. Das beste Alltagstraining.',
      tip: 'Erst mit niederländischen Untertiteln, am nächsten Tag dieselbe Folge ohne.',
      links: [['YouTube', yt('NOS Journaal in Makkelijke Taal')], ['NOS', 'https://nos.nl/l/2536458']] },
    { id: 'easy-dutch', name: 'Easy Dutch', lvl: 'A1–B1', kind: 'Video & Podcast',
      what: 'Straßeninterviews mit echten Niederländern, mit niederländischen und englischen Untertiteln.',
      tip: 'Pausiere nach jeder Antwort und sprich sie laut nach (Schattensprechen).',
      links: [['YouTube', yt('Easy Dutch')], ['Podcast', 'https://podcasts.apple.com/np/podcast/easy-dutch-learn-dutch-with-authentic-conversations/id1827465151']] },
    { id: 'smalltalk', name: 'Small Talk Café', lvl: 'A1–A2', kind: 'Podcast & Video',
      what: 'Kurze Alltagsgespräche – genau das, was am Familientisch passiert.',
      tip: 'Schreib dir pro Folge einen Satz auf, den du selbst sagen willst.',
      links: [['Podcast', 'https://podcasts.apple.com/podcast/1896940629'], ['YouTube', yt('Small Talk Café Dutch podcast')]] },
    { id: 'potje', name: 'Potje Nederlands (Uni Groningen)', lvl: 'A1', kind: 'Podcast',
      what: 'Sechs kurze Folgen ab A1 – ein ruhiger Einstieg.',
      tip: 'Gut für unterwegs oder im Zug.',
      links: [['Website', 'https://www.rug.nl/language-centre/develop-yourself/potje-nederlands?lang=en']] }
  ] },
  { cat: 'Hören für die Mitte (A2–B1)', items: [
    { id: 'jeugdjournaal', name: 'NOS Jeugdjournaal', lvl: 'B1', kind: 'Video',
      what: 'Kindernachrichten: schneller als Makkelijke Taal, mehr Themen, klare Sprache.',
      tip: 'Ideal, wenn Makkelijke Taal zu leicht wird.',
      links: [['Website', 'https://jeugdjournaal.nl'], ['YouTube', yt('NOS Jeugdjournaal')]] },
    { id: 'yas', name: 'Learn Dutch With Yas', lvl: 'A2–B1', kind: 'Podcast',
      what: 'Jede Woche ein Thema, immer in klarem, langsamem Niederländisch.',
      tip: 'Hör eine Folge zweimal: einmal nur zuhören, einmal mitsprechen.',
      links: [['Suchen', yt('Learn Dutch With Yas')]] },
    { id: 'fexingo', name: 'Learn Dutch with Fexingo', lvl: 'A1–B1', kind: 'Podcast',
      what: 'Langsame Geschichten, Alltagsgespräche und langsame Nachrichten.',
      tip: 'Die Geschichten eignen sich gut zum Einschlafen-Hören.',
      links: [['Podcast', 'https://podcasts.apple.com/podcast/id1894400648']] }
  ] },
  { cat: 'Deine Themen auf Niederländisch', items: [
    { id: 'yt-spokenword', name: 'Spoken Word auf Niederländisch', lvl: 'B1+', kind: 'Video',
      what: 'Niederländische Slam-Poetry und Spoken Word – Rhythmus und Melodie der Sprache.',
      tip: 'Such dir ein Gedicht aus und lies den Text mit, falls verfügbar.',
      links: [['YouTube', yt('spoken word Nederlands')], ['Poetry Slam', yt('poetry slam Nederland')]] },
    { id: 'yt-vegan', name: 'Vegan koken op z’n Nederlands', lvl: 'A2–B1', kind: 'Video',
      what: 'Vegane Rezepte auf Niederländisch – Wörter, die du in der Küche wirklich brauchst.',
      tip: 'Koch ein Rezept nach und sag jeden Schritt laut auf Niederländisch.',
      links: [['YouTube', yt('vegan recept Nederlands')]] },
    { id: 'yt-zen', name: 'Geleide meditatie', lvl: 'A2–B1', kind: 'Audio',
      what: 'Geführte Meditationen auf Niederländisch: langsam, ruhig, viele Wiederholungen.',
      tip: 'Perfekt zum Hören ohne Druck – du musst nicht alles verstehen.',
      links: [['YouTube', yt('geleide meditatie Nederlands')]] },
    { id: 'yt-kunst', name: 'Kunst & Musea', lvl: 'B1+', kind: 'Video',
      what: 'Museumsführungen und Künstlerporträts auf Niederländisch.',
      tip: 'Passt zum Planeten Galerie (B2).',
      links: [['YouTube', yt('Rijksmuseum uitleg Nederlands')]] }
  ] },
  { cat: 'Lesen & Tipps', items: [
    { id: 'pimp-german', name: 'Dutch Review: Pimp your German', lvl: 'Tipps', kind: 'Artikel',
      what: 'Wie du dein Deutsch als Brücke zum Niederländischen nutzt.',
      tip: '',
      links: [['Artikel', 'https://dutchreview.com/expat/learn-dutch/pimp-your-german-tips-for-learning-dutch/']] },
    { id: 'medium', name: 'Medium: Artikel übers Niederländischlernen', lvl: 'Tipps', kind: 'Artikel',
      what: 'Erfahrungsberichte und Tipps anderer Lernender (meist auf Englisch).',
      tip: 'Such auch nach „Nederlands“, um Texte auf Niederländisch zu finden.',
      links: [['Englisch', 'https://medium.com/search?q=learning%20Dutch'], ['Niederländisch', 'https://medium.com/search?q=Nederlands']] },
    { id: 'rug-de', name: 'Uni Groningen: Kurs für Deutsche', lvl: 'Kurs', kind: 'Kurs',
      what: 'Niederländischkurse speziell für Deutschsprachige – falls du später mit echten Menschen lernen willst.',
      tip: '',
      links: [['Website', 'https://www.rug.nl/language-centre/language-courses/dutch/germans?lang=en']] }
  ] }
];

export const MEDIA_TIPS = [
  'Jeden Tag 10–15 Minuten hören ist wirksamer als einmal pro Woche eine Stunde.',
  'Schattensprechen: Video pausieren, den Satz laut nachsprechen – so kommt die Melodie in den Mund.',
  'Bei YouTube: niederländische Untertitel an, automatische Übersetzung aus.',
  'Einen schönen Satz gehört? Schreib ihn unter „Meine Sätze“ auf – er landet in deiner Satz-Schmiede.'
];
