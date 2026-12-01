// ─── I18N ───
// English is the default; German can be switched on in the header.
const I18N = {
    en: {
        appName: 'Gegenwartsplaner',
        tagline: 'Plan the present. One list at a time.',
        backToSite: 'EXINIA.',
        navLists: 'Lists',
        navCalendar: 'Calendar',
        logout: 'Logout',
        security: 'Second factor',
        // auth
        authTitle: 'Operator Access',
        authLead: 'Use your EXINIA account — the same login as the blog.',
        tabLogin: 'Login',
        tabRegister: 'Register',
        callsignOrEmail: 'Callsign or email',
        callsign: 'Callsign',
        email: 'Email',
        password: 'Password',
        passwordHint: 'At least 6 characters.',
        signIn: 'Sign in',
        createAccount: 'Create account',
        errRequired: 'Please fill in all fields.',
        errCredentials: 'Invalid credentials.',
        errCallsignTaken: 'Callsign already taken.',
        errPasswordShort: 'Password must be at least 6 characters.',
        errGeneric: 'Something went wrong. Please try again.',
        registered: 'Account created. Welcome aboard.',
        // home / lists
        homeEyebrow: 'Temporal Planning Protocol',
        homeTitle: 'Your lists',
        homeLead: 'Create lists for semesters, projects or anything else — and nest as deep as you need.',
        newList: 'New list',
        newTask: 'New task',
        listNamePh: 'List name, e.g. Winter semester 26/27',
        taskNamePh: 'Task, e.g. Exercise sheet 3',
        add: 'Add',
        cancel: 'Cancel',
        emptyHome: 'No lists yet. Start with your first semester.',
        emptyList: 'This list is empty. Add a sub-list or a task.',
        sectionLists: 'Lists',
        sectionTasks: 'Tasks',
        listLevel: 'List // Level {n}',
        tasksDone: '{done}/{total} done',
        noTasks: 'No tasks yet',
        rename: 'Rename',
        delete: 'Delete',
        deleteListConfirm: 'Delete “{name}” with all its lists and tasks? This cannot be undone.',
        deleteTaskConfirm: 'Delete task {id} “{name}”? This cannot be undone.',
        dragToSort: 'Drag to sort',
        home: 'Home',
        // task
        taskDetails: 'Task',
        title: 'Title',
        type: 'Type',
        deadline: 'Deadline',
        planned: 'Planned for',
        notes: 'Notes',
        notesPh: 'Notes, links, ideas…',
        markDone: 'Mark as done',
        done: 'Done',
        open: 'Open',
        saved: 'Saved',
        clear: 'Clear',
        overdue: 'Overdue',
        due: 'Due',
        close: 'Close',
        inList: 'in',
        // calendar
        calEyebrow: 'Timeline',
        calTitle: 'Calendar',
        calLead: 'Every task appears on the day it is planned for — by its ID.',
        today: 'Today',
        prev: 'Previous month',
        next: 'Next month',
        unplanned: 'Unplanned tasks',
        unplannedNone: 'All tasks have a planned date.',
        loading: 'Establishing connection…',
    },
    de: {
        appName: 'Gegenwartsplaner',
        tagline: 'Plane die Gegenwart. Eine Liste nach der anderen.',
        backToSite: 'EXINIA.',
        navLists: 'Listen',
        navCalendar: 'Kalender',
        logout: 'Abmelden',
        security: 'Zweiter Faktor',
        authTitle: 'Operator-Zugang',
        authLead: 'Nutze dein EXINIA-Konto — dasselbe Login wie im Blog.',
        tabLogin: 'Anmelden',
        tabRegister: 'Registrieren',
        callsignOrEmail: 'Callsign oder E-Mail',
        callsign: 'Callsign',
        email: 'E-Mail',
        password: 'Passwort',
        passwordHint: 'Mindestens 6 Zeichen.',
        signIn: 'Anmelden',
        createAccount: 'Konto erstellen',
        errRequired: 'Bitte alle Felder ausfüllen.',
        errCredentials: 'Ungültige Zugangsdaten.',
        errCallsignTaken: 'Callsign ist bereits vergeben.',
        errPasswordShort: 'Das Passwort muss mindestens 6 Zeichen haben.',
        errGeneric: 'Etwas ist schiefgelaufen. Bitte erneut versuchen.',
        registered: 'Konto erstellt. Willkommen an Bord.',
        homeEyebrow: 'Temporales Planungsprotokoll',
        homeTitle: 'Deine Listen',
        homeLead: 'Lege Listen für Semester, Projekte oder alles andere an — und verschachtle sie so tief du willst.',
        newList: 'Neue Liste',
        newTask: 'Neue Aufgabe',
        listNamePh: 'Name der Liste, z. B. Wintersemester 26/27',
        taskNamePh: 'Aufgabe, z. B. Übungsblatt 3',
        add: 'Hinzufügen',
        cancel: 'Abbrechen',
        emptyHome: 'Noch keine Listen. Starte mit deinem ersten Semester.',
        emptyList: 'Diese Liste ist leer. Füge eine Unterliste oder Aufgabe hinzu.',
        sectionLists: 'Listen',
        sectionTasks: 'Aufgaben',
        listLevel: 'Liste // Ebene {n}',
        tasksDone: '{done}/{total} erledigt',
        noTasks: 'Noch keine Aufgaben',
        rename: 'Umbenennen',
        delete: 'Löschen',
        deleteListConfirm: '„{name}“ mit allen Listen und Aufgaben löschen? Das lässt sich nicht rückgängig machen.',
        deleteTaskConfirm: 'Aufgabe {id} „{name}“ löschen? Das lässt sich nicht rückgängig machen.',
        dragToSort: 'Zum Sortieren ziehen',
        home: 'Start',
        taskDetails: 'Aufgabe',
        title: 'Titel',
        type: 'Typ',
        deadline: 'Deadline',
        planned: 'Geplant für',
        notes: 'Notizen',
        notesPh: 'Notizen, Links, Ideen…',
        markDone: 'Als erledigt markieren',
        done: 'Erledigt',
        open: 'Offen',
        saved: 'Gespeichert',
        clear: 'Leeren',
        overdue: 'Überfällig',
        due: 'Fällig',
        close: 'Schließen',
        inList: 'in',
        calEyebrow: 'Zeitlinie',
        calTitle: 'Kalender',
        calLead: 'Jede Aufgabe erscheint an dem Tag, für den sie geplant ist — mit ihrer ID.',
        today: 'Heute',
        prev: 'Vorheriger Monat',
        next: 'Nächster Monat',
        unplanned: 'Ungeplante Aufgaben',
        unplannedNone: 'Alle Aufgaben haben ein geplantes Datum.',
        loading: 'Verbindung wird hergestellt…',
    },
};

// Task types: stored by key, shown per language. One type per task.
const TASK_TYPES = [
    { key: 'VL', en: 'VL · Lecture', de: 'VL · Vorlesung', short: 'VL' },
    { key: 'TUT', en: 'TUT · Tutorial', de: 'TUT · Tutorium', short: 'TUT' },
    { key: 'HA', en: 'HA · Homework', de: 'HA · Hausaufgabe', short: 'HA' },
    { key: 'EXAM', en: 'Exam preparation', de: 'Prüfungsvorbereitung', short: { en: 'EXAM', de: 'PV' } },
    { key: 'PROTOCOL', en: 'Lab report (Protokoll)', de: 'Protokoll', short: { en: 'REPORT', de: 'PROT' } },
    { key: 'LAB', en: 'Lab', de: 'Labor', short: { en: 'LAB', de: 'LAB' } },
    { key: 'NA', en: 'NZ · Not applicable', de: 'NZ · Nicht zutreffend', short: 'NZ' },
];

let LANG = (() => {
    try { return localStorage.getItem('gp_lang') === 'de' ? 'de' : 'en'; } catch (_) { return 'en'; }
})();

function t(key, vars) {
    let s = (I18N[LANG] && I18N[LANG][key]) || I18N.en[key] || key;
    if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
}

function setLang(lang) {
    LANG = lang === 'de' ? 'de' : 'en';
    try { localStorage.setItem('gp_lang', LANG); } catch (_) { /* ignore */ }
    document.documentElement.lang = LANG;
}

function typeLabel(key) {
    const tt = TASK_TYPES.find(x => x.key === key) || TASK_TYPES[TASK_TYPES.length - 1];
    return tt[LANG];
}

function typeShort(key) {
    const tt = TASK_TYPES.find(x => x.key === key) || TASK_TYPES[TASK_TYPES.length - 1];
    return typeof tt.short === 'string' ? tt.short : tt.short[LANG];
}
