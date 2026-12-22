// Wortschatz der Formen-Maschine: Nomen (Stamm, Typ), Verben (Präsensstamm, Futurstamm), Unveränderliches.
const N = s => s.trim().split('\n').map(l => { const [stem, type, de] = l.split('|').map(x => x.trim()); return { stem, type, de }; });
export const NOMEN = N(`
ṛṇa|an|Schuld
bālikā|āf|Mädchen
ghaṭa|am|Krug
gagana|an|Himmel
jaya|am|Sieg
bhaya|an|Furcht
rasa|am|Saft, Geschmack
mūla|an|Wurzel
śaila|am|Fels, Berg
maitrī|īf|Freundschaft
kanyā|āf|Mädchen
sattva|an|Wesen, Klarheit
cakra|an|Rad
preman|ann|Liebe
tattva|an|Wesen, Wirklichkeit
yajña|am|Opfer
dhvani|im|Klang
pāṭha|am|Rezitation, Lesung
tāla|am|Takt
sandhi|im|Verbindung
ānanda|am|Seligkeit
japa|am|leises Wiederholen
maṇi|im|Juwel, Perle
bīja|an|Same, Keimsilbe
vīrya|an|Kraft
svara|am|Ton, Vokal
kīrtana|an|Lobgesang
saṃkalpa|am|Vorsatz
prajā|āf|Volk, Nachkommen
prajñāna|an|Bewusstsein
udyama|am|Anstrengung
kārya|an|Vorhaben, Aufgabe
manoratha|am|Wunsch
vinaya|am|Bescheidenheit
pratibimba|an|Spiegelbild
paśu|um|Tier
yuddha|an|Kampf
pāra|an|anderes Ufer
bodhi|im|Erwachen
śūnyatā|āf|Leerheit
rūpa|an|Form, Gestalt
kopa|am|Zorn
yuga|an|Zeitalter
rātri|if|Nacht
dina|an|Tag
ākāśa|am|Raum, Himmel
deva|am|Gott, Leuchtender
nara|am|Mann, Mensch
jana|am|Mensch, Leute
bāla|am|Kind, Junge
śiva|am|Śiva, der Gütige
rāma|am|Rāma
kṛṣṇa|am|Kṛṣṇa, der Dunkle
buddha|am|der Erwachte, Buddha
gaṇeśa|am|Gaṇeśa, Herr der Scharen
nārāyaṇa|am|Nārāyaṇa (Viṣṇu)
vāsudeva|am|Vāsudeva (Kṛṣṇa)
rudra|am|Rudra, der Heuler
arjuna|am|Arjuna, der Helle
yoga|am|Verbindung, Yoga
veda|am|Wissen, Veda
loka|am|Welt, Raum
dharma|am|Ordnung, Pflicht, Gesetz
mokṣa|am|Befreiung
prāṇa|am|Atem, Lebenskraft
jīva|am|Lebewesen, Seele
ātmabodha|am|Selbsterkenntnis
bodha|am|Erwachen, Verstehen
mārga|am|Weg
mantra|am|Mantra, Denk-Werkzeug
sūrya|am|Sonne
candra|am|Mond
megha|am|Wolke
vṛkṣa|am|Baum
gaja|am|Elefant
siṃha|am|Löwe
haṃsa|am|Gans, Schwan; Seele
mṛga|am|Reh, wildes Tier
aśva|am|Pferd
kāka|am|Krähe
śaśa|am|Hase
śaśaka|am|Häschen
khaga|am|Vogel
hasta|am|Hand
pāda|am|Fuß, Viertel
gaṇa|am|Schar
krodha|am|Zorn
kāma|am|Wunsch, Begehren
śabda|am|Klang, Wort
nāda|am|Klang, Ton
ālaya|am|Wohnstätte
himālaya|am|Himālaya, „Wohnstätte des Schnees“
grāma|am|Dorf
grantha|am|Buch
śloka|am|Vers
ācārya|am|Lehrer, Meister
śiṣya|am|Schüler
sevaka|am|Diener
upadeśa|am|Unterweisung
saṃsāra|am|Kreislauf des Werdens
kāla|am|Zeit
kūpa|am|Brunnen
udaya|am|Aufgang
artha|am|Sinn, Zweck, Ding
puruṣa|am|Mensch, Geist, Bewusstsein
īśvara|am|Herr, Gott
viśvanātha|am|Herr des Alls
nātha|am|Beschützer, Herr
nirodha|am|Zur-Ruhe-Kommen
draṣṭṛ|ṛm|der Sehende
pitṛ|ṛm|Vater
mātṛ|ṛf|Mutter
vana|an|Wald
jala|an|Wasser
phala|an|Frucht
nagara|an|Stadt
bala|an|Kraft
dhana|an|Reichtum
kamala|an|Lotus
padma|an|Lotus
puṣpa|an|Blume
gṛha|an|Haus
pustaka|an|Buch
pattra|an|Blatt
jñāna|an|Wissen, Erkenntnis
satya|an|Wahrheit
sukha|an|Glück, Leichtigkeit
duḥkha|an|Leid, Schwere
citta|an|Geist, Bewusstsein, Denken
hṛdaya|an|Herz
śarīra|an|Körper
mitra|an|Freund
mukha|an|Gesicht, Mund
netra|an|Auge
amṛta|an|Unsterblichkeit, Nektar
śāstra|an|Lehrwerk
sūtra|an|Faden, Leitsatz
akṣara|an|Silbe, Unvergängliches
kṣetra|an|Feld
mauna|an|Schweigen
dhyāna|an|Meditation
gāna|an|Gesang
vākya|an|Satz, Ausspruch
śaraṇa|an|Zuflucht
anuśāsana|an|Unterweisung
svarūpa|an|eigene Gestalt, eigenes Wesen
nāman|ann|Name
karman|ann|Handlung, Tat
brahman|ann|das Absolute
janman|ann|Geburt
manas|asn|Geist, Denken
tejas|asn|Glanz, Feuer
tapas|asn|Glut, Übung
tamas|asn|Dunkelheit
rajas|asn|Leidenschaft, Staub
vacas|asn|Rede
ātman|anm|Selbst
rājan|anm|König
yogin|inm|Yogi
svāmin|inm|Meister, Herr
hastin|inm|Elefant („der mit der Hand“)
bhagavat|vatm|der Erhabene
vidyā|āf|Wissen
avidyā|āf|Unwissen
mālā|āf|Kranz, Gebetskette
gītā|āf|Gesang
pūjā|āf|Verehrung
bālā|āf|Mädchen
kathā|āf|Geschichte
bhāṣā|āf|Sprache
durgā|āf|Durgā, die schwer Erreichbare
kṛpā|āf|Mitgefühl
karuṇā|āf|Mitgefühl
gaṅgā|āf|Ganges
māyā|āf|Zauber, Schein
latā|āf|Ranke
chāyā|āf|Schatten
śraddhā|āf|Vertrauen
prajñā|āf|Weisheit
tārā|āf|Stern; Tārā
devatā|āf|Gottheit
kṣamā|āf|Geduld, Vergebung
ahiṃsā|āf|Gewaltlosigkeit
devī|īf|Göttin
nadī|īf|Fluss
sarasvatī|īf|Sarasvatī, Göttin der Sprache
lakṣmī|īf|Lakṣmī, Glück
pārvatī|īf|Pārvatī, Tochter des Berges
kālī|īf|Kālī, die Dunkle
pṛthivī|īf|Erde
vāpī|īf|Teich
śānti|if|Frieden, Stille
bhakti|if|Hingabe
mati|if|Gedanke, Absicht
bhūmi|if|Erde, Boden
smṛti|if|Erinnerung
vṛtti|if|Bewegung, Welle (des Geistes)
prīti|if|Freude, Liebe
śakti|if|Kraft
buddhi|if|Einsicht, Verstand
siddhi|if|Gelingen
mukti|if|Befreiung
agni|im|Feuer
kavi|im|Dichter, Seher
ṛṣi|im|Seher
muni|im|Weiser, Schweigender
giri|im|Berg
hari|im|Hari (Viṣṇu)
gaṇapati|im|Gaṇapati, Herr der Scharen
samādhi|im|Versenkung
guru|um|Lehrer; schwer
sādhu|um|Guter, Heiliger
viṣṇu|um|Viṣṇu, der Durchdringende
vāyu|um|Wind
bandhu|um|Verwandter, Freund
śatru|um|Feind
śambhu|um|Śambhu, der Heilbringende
vastu|un|Ding
madhu|un|Honig
dhenu|uf|Kuh
`);

const V = s => s.trim().split('\n').map(l => { const [root, pres, fut, mid, de] = l.split('|').map(x => x.trim()); return { root, pres, fut: fut || null, mid: mid === 'm', de }; });
export const VERBEN = V(`
as|as|||sein
bhū|bhava|bhaviṣya||werden, sein
gam|gaccha|gamiṣya||gehen
āgam|ā+gaccha|ā+gamiṣya||kommen
dṛś|paśya|drakṣya||sehen
paṭh|paṭha|paṭhiṣya||lesen, rezitieren
likh|likha|lekhiṣya||schreiben
vad|vada|vadiṣya||sprechen
sthā|tiṣṭha|sthāsya||stehen, bleiben
pā|piba|pāsya||trinken
khād|khāda|khādiṣya||essen
smṛ|smara|smariṣya||sich erinnern, gedenken
nam|nama|naṃsya||sich verneigen
nī|naya|neṣya||führen
vas|vasa|vatsya||wohnen
has|hasa|hasiṣya||lachen
pat|pata|patiṣya||fallen, fliegen
yaj|yaja|yakṣya||opfern, verehren
tyaj|tyaja|tyakṣya||loslassen, verlassen
jīv|jīva|jīviṣya||leben
iṣ|iccha|eṣiṣya||wünschen, wollen
pṛch|pṛccha|prakṣya||fragen
viś|viśa|vekṣya||eintreten
praviś|pra+viśa|pra+vekṣya||eintreten, hineingehen
cint|cintaya|cintayiṣya||nachdenken
kath|kathaya|kathayiṣya||erzählen
gai|gāya|gāsya||singen
dhyā|dhyāya|dhyāsya||meditieren
bhaj|bhaja|bhajiṣya||verehren, lieben, teilhaben
rakṣ|rakṣa|rakṣiṣya||schützen
śaṃs|śaṃsa|śaṃsiṣya||preisen
dā|yaccha|dāsya||geben
labh|labha|lapsya|m|erlangen
vand|vanda|vandiṣya|m|verehren, grüßen
man|manya|maṃsya|m|denken, meinen
bhāṣ|bhāṣa|bhāṣiṣya|m|sprechen
jan|jāya|janiṣya|m|geboren werden, entstehen
vṛt|varta|vartiṣya|m|sich drehen, da sein
śubh|śobha|śobhiṣya|m|leuchten, schön sein
mud|moda|modiṣya|m|sich freuen
sev|seva|seviṣya|m|dienen
ram|rama|raṃsya|m|sich erfreuen
yudh|yudhya|yotsya|m|kämpfen
kṛ|kṛ|||machen, tun
jñā|jñā|||wissen, erkennen
śru|śru|||hören
brū|brū|||sagen
`);

export const FEST = `ca|und (steht hinter dem Wort)
vā|oder (steht hinter dem Wort)
na|nicht
eva|eben, genau, nur
api|auch, sogar
iti|so, „…“ (Anführungszeichen am Ende)
iva|wie
tu|aber
hi|denn, wahrlich
atra|hier
tatra|dort
kutra|wo?
yatra|wo (Relativ)
sarvatra|überall
kadā|wann?
yadā|wann, wenn
tadā|dann
sadā|immer
adya|heute
śvaḥ|morgen
hyaḥ|gestern
adhunā|jetzt
idānīm|jetzt
punar|wieder, erneut
punaḥ|wieder, erneut
katham|wie?
kim|was? (auch Fragezeichen)
kaḥ|wer? (m.)
kā|wer? (f.)
kasya|wessen?
kutaḥ|woher? warum?
yataḥ|weil, woher
ataḥ|daher
atha|nun, jetzt beginnt
evam|so
tathā|so, ebenso
yathā|wie, damit
yadi|wenn, falls
saha|mit (+ Instrumental)
vinā|ohne (+ Instrumental)
namaḥ|Verneigung (+ Dativ)
svāhā|Opferruf: „wohl gesprochen!“
svasti|Heil, Wohlergehen
oṃ|die Ursilbe
mā|nicht! (Verbot)
sma|macht Präsens zur Vergangenheit
ām|ja
hūṃ|Keimsilbe (Bīja)
hrīṃ|Keimsilbe der Göttin
śrīṃ|Keimsilbe der Lakṣmī
aiṃ|Keimsilbe der Sarasvatī
klīṃ|Keimsilbe der Anziehung
gaṃ|Keimsilbe Gaṇeśas
duṃ|Keimsilbe der Durgā
sat|seiend, Sein, wahr
asat|nicht seiend, Nichtsein
tat|das, jenes
idam|dies (n.)
ayam|dieser (m.)
iyam|diese (f.)
etat|dies hier
adaḥ|jenes dort
sarvam|alles
sarve|alle
sarveṣām|aller (Gen. Pl.)
sarvāṇi|alle (n. Pl.)
yat|was, welches
yaḥ|wer, welcher
yā|welche
yam|welchen (Akk. m.)
yāḥ|welche (f. Pl.)
yasya|dessen, wessen
naḥ|uns, unser (kurz)
vaḥ|euch, euer (kurz)
me|mir, mein (kurz)
te|dir, dein (kurz); jene
no|unser (naḥ)
ekam|eins
eka|eins, ein
dve|zwei
trīṇi|drei
catvāri|vier
pañca|fünf
ṣaṭ|sechs
sapta|sieben
aṣṭa|acht
nava|neun; neu
daśa|zehn
bhūḥ|Erde (Welt-Ruf)
bhuvaḥ|Luftraum (Welt-Ruf)
svaḥ|Himmel (Welt-Ruf)
savituḥ|des Savitṛ, des Sonnen-Antreibers
vareṇyam|begehrenswert, höchst
bhargaḥ|Glanz
dhīmahi|wir meditieren über, mögen wir empfangen
vidmahe|wir wissen, erkennen
dhiyaḥ|Gedanken, Einsichten
pracodayāt|möge antreiben, beflügeln
gamaya|führe!
mṛtyoḥ|vom Tod
jyotiḥ|Licht
pūrṇam|voll, ganz
pūrṇasya|des Vollen
pūrṇāt|aus dem Vollen
udacyate|geht hervor
ādāya|genommen habend
avaśiṣyate|bleibt übrig
asi|du bist
aham|ich
santu|sie mögen sein
bhavantu|sie mögen werden
sukhinaḥ|glücklich (Pl.)
nirāmayāḥ|frei von Krankheit
bhadrāṇi|Gutes (Pl.)
bhāgbhavet|möge teilhaben an
kaścit|irgendjemand
paśyantu|sie mögen sehen
gatvā|gegangen seiend
dṛṣṭvā|gesehen habend
śrutvā|gehört habend
kṛtvā|getan habend
uktvā|gesagt habend
pītvā|getrunken habend
jñātvā|erkannt habend
āgatya|gekommen seiend
gantum|zu gehen
draṣṭum|zu sehen
kartum|zu tun
paṭhitum|zu lesen
gataḥ|gegangen (m.)
gatā|gegangen (f.)
gatam|gegangen (n.)
kṛtaḥ|getan (m.)
kṛtam|getan (n.)
uktam|gesagt (n.)
dṛṣṭaḥ|gesehen (m.)
śrutam|gehört (n.)
āha|er sagte, sagt
uvāca|er/sie sprach
avadat|er/sie sagte
adhikāraḥ|Anspruch, Zuständigkeit
adhikāras|Anspruch
kadācana|jemals
hetuḥ|Grund, Motiv
saṅgaḥ|Anhaften
akarmaṇi|im Nicht-Handeln
vasudhā|Erde
kuṭumbakam|Familie
paramaḥ|höchster (m.)
paramam|höchstes (n.)
uttamam|bestes
sundaraḥ|schön (m.)
sundaram|schön (n.)
mahān|groß (m.)
śāntaḥ|ruhig, friedvoll
nityaḥ|ewig (m.)
nityam|stets, ewig
śubham|heilsam, schön, gut
bahavaḥ|viele
ekadā|einmal
ekaḥ|ein, einer
kaścana|irgendeiner
sahasā|plötzlich
śīghram|schnell
śanaiḥ|langsam
alam|genug
gate|gegangen!
pāragate|ans andere Ufer gegangen!
pārasaṃgate|ganz ans andere Ufer gegangen!
bodhi|Erwachen
ahiṃsā|Gewaltlosigkeit
tan|das (vor Nasal)
vande|ich verehre
śrī|Glanz, Heil; ehrwürdig
mahā|groß (in Komposita)
viśva|alles, All
nis|heraus, ohne
prasannaḥ|heiter, klar
sākṣī|Zeuge`.split('\n').map(l => { const [f, de] = l.split('|'); return [f, de, 'unveränderlich / feste Form']; });
