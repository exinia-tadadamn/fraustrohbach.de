// Bausteine der Mantra-Werkstatt: [Stamm, Typ, Deutsch, Bīja]
export const GOTT = [
  ['śiva', 'am', 'Śiva, der Gütige', ''], ['gaṇeśa', 'am', 'Gaṇeśa, Herr der Scharen', 'gaṃ'], ['gaṇapati', 'im', 'Gaṇapati', 'gaṃ'], ['viṣṇu', 'um', 'Viṣṇu, der Erhalter', ''],
  ['kṛṣṇa', 'am', 'Kṛṣṇa', 'klīṃ'], ['rāma', 'am', 'Rāma', ''], ['nārāyaṇa', 'am', 'Nārāyaṇa', ''], ['vāsudeva', 'am', 'Vāsudeva', ''], ['mahādeva', 'am', 'Mahādeva, großer Gott', ''], ['rudra', 'am', 'Rudra, der Heulende', ''],
  ['brahman', 'ann', 'das Absolute (Brahman)', ''], ['hanumat', 'hanumat', 'Hanumat', ''], ['sūrya', 'am', 'die Sonne', ''], ['candra', 'am', 'der Mond', ''], ['agni', 'im', 'das Feuer', 'raṃ'], ['vāyu', 'um', 'der Wind', 'yaṃ'],
  ['sarasvatī', 'īf', 'Sarasvatī, Göttin der Sprache', 'aiṃ'], ['lakṣmī', 'lakṣmī', 'Lakṣmī, Göttin der Fülle', 'śrīṃ'], ['durgā', 'āf', 'Durgā, die Unbezwingbare', 'duṃ'], ['kālī', 'īf', 'Kālī, die Dunkle', 'krīṃ'], ['pārvatī', 'īf', 'Pārvatī, Tochter der Berge', ''], ['gaṅgā', 'āf', 'Gaṅgā, der Fluss', ''], ['devī', 'īf', 'die Göttin', 'hrīṃ'], ['tārā', 'āf', 'Tārā, der Stern', ''],
  ['buddha', 'am', 'der Erwachte (Buddha)', ''], ['guru', 'um', 'der Lehrer', ''], ['ātman', 'anm', 'das Selbst', '']
];
export const KRAFT = [
  ['śānti', 'if', 'Frieden'], ['prema', 'prema', 'Liebe'], ['satya', 'an', 'Wahrheit'], ['karuṇā', 'āf', 'Mitgefühl'], ['ānanda', 'am', 'Seligkeit'], ['jñāna', 'an', 'Erkenntnis'], ['dharma', 'am', 'Dharma, rechte Ordnung'], ['bhakti', 'if', 'Hingabe'], ['vidyā', 'āf', 'Wissen'], ['śakti', 'if', 'Kraft'], ['ahiṃsā', 'āf', 'Gewaltlosigkeit'], ['ārogya', 'an', 'Gesundheit'], ['maitrī', 'īf', 'Freundschaft'], ['mokṣa', 'am', 'Befreiung'], ['prāṇa', 'am', 'Lebensatem'], ['jyotis', 'jyotis', 'Licht'], ['amṛta', 'an', 'Unsterblichkeit'], ['sukha', 'an', 'Glück'], ['svātantrya', 'an', 'Freiheit'], ['saundarya', 'an', 'Schönheit'], ['sṛṣṭi', 'if', 'Schöpfung'], ['vāc', 'vāc', 'Sprache, Stimme']
];
export const DUNKEL = [
  ['duḥkha', 'an', 'Leid'], ['bhaya', 'an', 'Furcht'], ['krodha', 'am', 'Zorn'], ['moha', 'am', 'Verblendung'], ['śoka', 'am', 'Kummer'], ['andhakāra', 'am', 'Dunkelheit'], ['avidyā', 'āf', 'Unwissenheit'], ['lobha', 'am', 'Gier'], ['bandhana', 'an', 'Fessel'], ['roga', 'am', 'Krankheit'], ['cintā', 'āf', 'Sorge'], ['saṃśaya', 'am', 'Zweifel']
];
export const SEGEN = [['sukhinaḥ', 'glücklich'], ['muktāḥ', 'frei'], ['nirāmayāḥ', 'gesund'], ['śāntāḥ', 'friedvoll'], ['nirbhayāḥ', 'furchtlos'], ['prabuddhāḥ', 'erwacht'], ['premapūrṇāḥ', 'voller Liebe'], ['kuśalinaḥ', 'wohlbehalten'], ['svasthāḥ', 'heil, bei sich']];
const SPEZ = {
  hanumat: { nom: 'hanumān', acc: 'hanumantam', dat: 'hanumate', abl: 'hanumataḥ', voc: 'hanuman' },
  lakṣmī: { nom: 'lakṣmīḥ', acc: 'lakṣmīm', dat: 'lakṣmyai', abl: 'lakṣmyāḥ', voc: 'lakṣmi' },
  prema: { nom: 'prema', acc: 'prema', dat: 'premṇe', abl: 'premṇaḥ', voc: 'prema' },
  jyotis: { nom: 'jyotiḥ', acc: 'jyotiḥ', dat: 'jyotiṣe', abl: 'jyotiṣaḥ', voc: 'jyotiḥ' },
  vāc: { nom: 'vāk', acc: 'vācam', dat: 'vāce', abl: 'vācaḥ', voc: 'vāk' }
};
import { decline } from '../grammatik.js';
const CI = { nom: 0, acc: 1, dat: 3, abl: 4, voc: 7 };
export function form(w, c) { const s = SPEZ[w[1]]; return s ? s[c] : decline(w[0], w[1])[CI[c]][0]; }
