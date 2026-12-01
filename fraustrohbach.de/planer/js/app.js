// ═══════════════════════════════════════════════════════════════
// Gegenwartsplaner — nested lists, tasks with IDs, calendar
//
// Firestore layout (rules: only the owner can read/write):
//   planner/{uid}                  { nextTaskNo }
//   planner/{uid}/nodes/{id}       a list or a task
//     kind      'list' | 'task'
//     parentId  null (top level, lists only) | id of the parent list
//     title, order, createdAt, updatedAt
//     task only: taskNo, done, taskType, deadline, plannedAt, notes
// ═══════════════════════════════════════════════════════════════

const state = {
    user: null,
    ready: false,          // first snapshot received
    nodes: new Map(),      // id → node
    unsub: null,
    route: { view: 'home', id: null },
    calMonth: startOfMonth(new Date()),
    openTaskId: null,
    adding: null,          // 'list' | 'task' | null — inline form open
    authTab: 'login',
    authMsg: null,
    dragging: false,
};

const $ = (sel, root = document) => root.querySelector(sel);

// ─── UTIL ───
function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
function toDate(ts) { return ts ? (ts.toDate ? ts.toDate() : new Date(ts)) : null; }
function pad(n) { return String(n).padStart(2, '0'); }
function toInputValue(d) {
    return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
}
function locale() { return LANG === 'de' ? 'de-DE' : 'en-GB'; }
function fmtDateTime(d) {
    return new Intl.DateTimeFormat(locale(), { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(d);
}
function fmtTime(d) { return new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(d); }
function taskCode(n) { return 'T-' + String(n.taskNo || 0).padStart(3, '0'); }
function nodesRef() { return db.collection('planner').doc(state.user.uid).collection('nodes'); }
const now = () => firebase.firestore.FieldValue.serverTimestamp();

// ─── TREE HELPERS ───
function childrenOf(parentId, kind) {
    const out = [];
    state.nodes.forEach(n => { if ((n.parentId || null) === parentId && (!kind || n.kind === kind)) out.push(n); });
    return out.sort((a, b) => (a.order - b.order) || ((a.taskNo || 0) - (b.taskNo || 0)) || a.title.localeCompare(b.title));
}
function statsOf(listId, memo = new Map()) {
    if (memo.has(listId)) return memo.get(listId);
    let done = 0, total = 0;
    state.nodes.forEach(n => {
        if (n.parentId !== listId) return;
        if (n.kind === 'task') { total++; if (n.done) done++; }
        else { const s = statsOf(n.id, memo); done += s.done; total += s.total; }
    });
    const res = { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
    memo.set(listId, res);
    return res;
}
function pathOf(id) {
    const path = [];
    let cur = state.nodes.get(id);
    while (cur) { path.unshift(cur); cur = cur.parentId ? state.nodes.get(cur.parentId) : null; }
    return path;
}
function subtreeIds(id) {
    const ids = [id];
    state.nodes.forEach(n => { if (n.parentId === id) ids.push(...subtreeIds(n.id)); });
    return ids;
}
function nextOrder(parentId, kind) {
    const sibs = childrenOf(parentId, kind);
    return sibs.length ? Math.max(...sibs.map(s => s.order || 0)) + 1 : 0;
}

// ─── DATA ───
function listen() {
    if (state.unsub) state.unsub();
    state.ready = false;
    state.unsub = nodesRef().onSnapshot(snap => {
        state.nodes = new Map();
        snap.forEach(doc => state.nodes.set(doc.id, { id: doc.id, ...doc.data() }));
        state.ready = true;
        if (state.route.view === 'list' && !state.nodes.has(state.route.id)) { location.hash = '#/'; return; }
        if (state.openTaskId && !state.nodes.has(state.openTaskId)) closeTask();
        if (!state.dragging) render();
        if (state.openTaskId) syncDrawer();
    }, err => {
        console.error(err);
        toast(t('errGeneric'), 'error');
    });
}

async function createList(parentId, title) {
    await nodesRef().add({
        kind: 'list', parentId: parentId || null, title: title.slice(0, 300),
        order: nextOrder(parentId || null, 'list'), createdAt: now(), updatedAt: now(),
    });
}

async function createTask(parentId, title) {
    const metaRef = db.collection('planner').doc(state.user.uid);
    const taskRef = nodesRef().doc();
    const order = nextOrder(parentId, 'task');
    await db.runTransaction(async tx => {
        const meta = await tx.get(metaRef);
        const no = (meta.exists && meta.data().nextTaskNo) || 1;
        tx.set(metaRef, { nextTaskNo: no + 1 }, { merge: true });
        tx.set(taskRef, {
            kind: 'task', parentId, title: title.slice(0, 300), order, taskNo: no,
            done: false, taskType: 'NA', deadline: null, plannedAt: null, notes: '',
            createdAt: now(), updatedAt: now(),
        });
    });
    return taskRef.id;
}

function updateNode(id, patch) {
    return nodesRef().doc(id).update({ ...patch, updatedAt: now() });
}

async function deleteNode(id) {
    const ids = subtreeIds(id);
    for (let i = 0; i < ids.length; i += 400) {
        const batch = db.batch();
        ids.slice(i, i + 400).forEach(x => batch.delete(nodesRef().doc(x)));
        await batch.commit();
    }
}

async function saveOrder(ids) {
    const batch = db.batch();
    ids.forEach((id, i) => {
        const n = state.nodes.get(id);
        if (n && n.order !== i) { n.order = i; batch.update(nodesRef().doc(id), { order: i }); }
    });
    await batch.commit();
}

// ─── AUTH ───
auth.onAuthStateChanged(user => {
    state.user = user;
    state.nodes = new Map();
    if (state.unsub) { state.unsub(); state.unsub = null; }
    closeTask();
    if (user) listen();
    render();
});

async function login(identifier, password) {
    if (!identifier || !password) return setAuthMsg(t('errRequired'), 'error');
    try {
        // Verifies the password server-side and asks for the second factor if one is set up.
        await ExiniaAuth.signIn(identifier, password);
        state.authMsg = null;
    } catch (e) {
        if (e && e.code === 'cancelled') return setAuthMsg('', 'error');
        setAuthMsg(t('errCredentials'), 'error');
    }
}

async function register(callsign, email, password) {
    if (!callsign || !email || !password) return setAuthMsg(t('errRequired'), 'error');
    if (password.length < 6) return setAuthMsg(t('errPasswordShort'), 'error');
    try {
        const check = await functions.httpsCallable('checkCallsign')({ callsign });
        if (!check.data.available) return setAuthMsg(t('errCallsignTaken'), 'error');
    } catch (_) { /* the claim below is the real check */ }
    let cred;
    try {
        cred = await auth.createUserWithEmailAndPassword(email, password);
    } catch (e) {
        return setAuthMsg(e.message || t('errGeneric'), 'error');
    }
    try {
        await db.collection('nicknames').doc(callsign.toLowerCase()).set({ uid: cred.user.uid });
    } catch (_) {
        await cred.user.delete().catch(() => {});
        return setAuthMsg(t('errCallsignTaken'), 'error');
    }
    await cred.user.updateProfile({ displayName: callsign });
    await db.collection('userProfiles').doc(cred.user.uid).set({
        nickname: callsign, email, createdAt: now(),
    }, { merge: true });
    state.authMsg = { text: t('registered'), type: 'success' };
    render();
}

// Update only the message line so typed input is kept.
function setAuthMsg(text, type) {
    state.authMsg = { text, type };
    const el = $('#auth-msg');
    if (!el) return renderMain();
    el.textContent = text;
    el.className = 'text-center text-xs font-mono uppercase tracking-wider ' + (type === 'error' ? 'text-signal-rose' : 'text-forest-text');
}

// ─── ROUTING ───
function parseRoute() {
    const h = location.hash.replace(/^#\/?/, '');
    const [view, id] = h.split('/');
    if (view === 'list' && id) return { view: 'list', id: decodeURIComponent(id) };
    if (view === 'calendar') return { view: 'calendar', id: null };
    return { view: 'home', id: null };
}
window.addEventListener('hashchange', () => {
    state.route = parseRoute();
    state.adding = null;
    render();
    window.scrollTo({ top: 0 });
});

// ─── RENDER ───
function render() {
    renderHeader();
    renderMain();
    $('#gp-footer-tagline').textContent = t('tagline');
}

function renderHeader() {
    const h = $('#gp-header');
    const navLink = (href, label, active, icon) => `
        <a href="${href}" class="flex items-center gap-2 transition-colors ${active ? 'text-neon-cyan' : 'text-slate-400 hover:text-neon-cyan'}">
            <i class="ph ph-${icon} text-lg"></i><span class="hidden sm:inline">${esc(label)}</span>
        </a>`;
    const langBtn = (code) => `<button data-lang="${code}" class="px-1 transition-colors ${LANG === code ? 'text-neon-cyan' : 'text-slate-500 hover:text-slate-300'}" aria-pressed="${LANG === code}">${code.toUpperCase()}</button>`;
    const user = state.user;
    h.innerHTML = `
        <div class="max-w-7xl mx-auto px-6">
            <div class="flex justify-between items-center h-20 gap-4">
                <a href="https://fraustrohbach.de/" class="hidden md:inline font-display font-bold text-slate-500 hover:text-neon-cyan tracking-widest text-sm transition-colors" title="fraustrohbach.de">EXINIA.</a>
                <a href="#/" class="flex items-baseline gap-3 min-w-0 md:mr-auto md:ml-6">
                    <span class="text-[13px] sm:text-xl md:text-2xl font-display font-bold text-white tracking-normal sm:tracking-widest glow-text truncate">GEGENWARTSPLANER</span>
                </a>
                <div class="flex items-center gap-3 sm:gap-5 md:gap-8 text-xs md:text-sm font-medium uppercase tracking-widest">
                    ${user ? navLink('#/', t('navLists'), state.route.view !== 'calendar', 'list-checks') : ''}
                    ${user ? navLink('#/calendar', t('navCalendar'), state.route.view === 'calendar', 'calendar-blank') : ''}
                    <div class="flex items-center font-mono text-xs" role="group" aria-label="Language">${langBtn('en')}<span class="text-slate-700">/</span>${langBtn('de')}</div>
                    ${user ? `
                    <div class="flex items-center gap-3 pl-3 md:pl-6 border-l border-slate-800">
                        <span class="text-neon-cyan font-mono text-xs hidden lg:inline glow-text normal-case">${esc(user.displayName || 'Operator')}</span>
                        <button data-action="security" class="text-slate-400 hover:text-neon-cyan transition-colors flex items-center" title="${esc(t('security'))}" aria-label="${esc(t('security'))}"><i class="ph ph-shield-check text-lg"></i></button>
                        <button data-action="logout" class="text-slate-400 hover:text-signal-rose transition-colors flex items-center gap-1" title="${esc(t('logout'))}">
                            <i class="ph ph-sign-out text-lg"></i><span class="hidden md:inline">${esc(t('logout'))}</span>
                        </button>
                    </div>` : ''}
                </div>
            </div>
        </div>`;
}

function renderMain() {
    const app = $('#app');
    if (!state.user) { app.innerHTML = viewAuth(); bindAuth(); return; }
    if (!state.ready) {
        app.innerHTML = `<div class="max-w-7xl mx-auto px-6 py-32 text-center font-mono text-sm text-neon-cyan uppercase tracking-widest"><span class="inline-block w-2 h-2 rounded-full bg-neon-cyan animate-pulse mr-2"></span>${esc(t('loading'))}</div>`;
        return;
    }
    if (state.route.view === 'calendar') app.innerHTML = viewCalendar();
    else if (state.route.view === 'list') app.innerHTML = viewList(state.route.id);
    else app.innerHTML = viewHome();
    initSortables();
    const focus = $('[data-autofocus]', app);
    if (focus) focus.focus();
}

// ─── VIEW: AUTH ───
function viewAuth() {
    const tab = state.authTab;
    const msg = state.authMsg;
    const tabBtn = (id, label) => `<button data-auth-tab="${id}" class="pb-2 border-b-2 transition-colors ${tab === id ? 'border-neon-cyan text-neon-cyan' : 'border-transparent text-slate-500 hover:text-slate-300'}">${esc(label)}</button>`;
    const field = (id, label, type, ph, auto) => `
        <div>
            <label for="${id}" class="block text-xs uppercase tracking-widest text-slate-400 mb-2 font-mono">${esc(label)}</label>
            <input id="${id}" type="${type}" autocomplete="${auto}" class="terminal-input w-full px-4 py-3 rounded text-sm" placeholder="${esc(ph || '')}">
        </div>`;
    return `
    <section class="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-20 relative overflow-hidden fade-in">
        <div class="absolute w-[600px] h-[600px] border border-slate-800/30 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div class="absolute w-[800px] h-[800px] border border-slate-800/20 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div class="relative z-10 w-full max-w-md">
            <p class="text-neon-cyan uppercase tracking-[0.4em] mb-4 text-xs text-center">${esc(t('authTitle'))}</p>
            <h1 class="text-4xl md:text-5xl font-display font-bold text-white mb-4 text-center glow-text">Gegenwarts&shy;planer</h1>
            <p class="text-slate-400 text-center mb-10">${esc(t('authLead'))}</p>
            <div class="bg-[#020617] border border-slate-800">
                <div class="flex gap-8 px-6 pt-5 border-b border-slate-800 text-xs uppercase tracking-widest">
                    ${tabBtn('login', t('tabLogin'))}${tabBtn('register', t('tabRegister'))}
                </div>
                <form id="auth-form" class="p-6 space-y-5" novalidate>
                    ${tab === 'login'
                        ? field('auth-id', t('callsignOrEmail'), 'text', '', 'username') + field('auth-pw', t('password'), 'password', '••••••••', 'current-password')
                        : field('auth-callsign', t('callsign'), 'text', '', 'nickname') + field('auth-email', t('email'), 'email', '', 'email') + field('auth-pw', t('password'), 'password', t('passwordHint'), 'new-password')}
                    <button type="submit" class="w-full inline-flex justify-center items-center gap-2 bg-neon-cyan text-black px-6 py-3 font-bold uppercase tracking-widest text-xs hover:bg-neon-bright transition-colors">
                        <i class="ph ph-${tab === 'login' ? 'key' : 'user-plus'} text-lg"></i>${esc(tab === 'login' ? t('signIn') : t('createAccount'))}
                    </button>
                    <p id="auth-msg" role="status" aria-live="polite" class="text-center text-xs font-mono uppercase tracking-wider ${msg && msg.type === 'error' ? 'text-signal-rose' : 'text-forest-text'}">${msg ? esc(msg.text) : ''}</p>
                </form>
            </div>
            <p class="mt-8 text-center text-xs uppercase tracking-widest"><a href="https://fraustrohbach.de/" class="text-slate-500 hover:text-neon-cyan transition-colors">← ${esc(t('backToSite'))}</a></p>
        </div>
    </section>`;
}

function bindAuth() {
    const form = $('#auth-form');
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        const v = id => ($('#' + id) ? $('#' + id).value.trim() : '');
        const pw = $('#auth-pw').value;
        if (state.authTab === 'login') login(v('auth-id'), pw);
        else register(v('auth-callsign'), v('auth-email'), pw);
    });
}

// ─── VIEW PARTS ───
function sectionHeader(eyebrow, title, lead, extra = '') {
    return `
    <div class="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-12 border-b border-slate-800 pb-8">
        <div class="min-w-0">
            <p class="text-neon-cyan uppercase tracking-[0.35em] mb-4 text-xs">${eyebrow}</p>
            <h1 class="text-4xl md:text-5xl font-display font-bold text-white mb-4 break-words">${title}</h1>
            ${lead ? `<p class="text-slate-400 max-w-2xl">${lead}</p>` : ''}
        </div>
        ${extra}
    </div>`;
}

function progressBar(s, large) {
    const complete = s.total > 0 && s.done === s.total;
    return `<div class="gp-progress ${large ? 'gp-progress-lg' : ''} ${complete ? 'is-complete' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.pct}"><span style="width:${s.pct}%"></span></div>`;
}

function progressLabel(s) {
    return s.total
        ? `<span class="font-mono text-xs text-slate-400">${esc(t('tasksDone', { done: s.done, total: s.total }))}</span><span class="font-mono text-xs ${s.done === s.total ? 'text-forest-text' : 'text-neon-cyan'}">${s.pct}%</span>`
        : `<span class="font-mono text-xs text-slate-400">${esc(t('noTasks'))}</span><span class="font-mono text-xs text-slate-400">0%</span>`;
}

function btn(label, icon, attrs, variant = 'secondary') {
    const cls = {
        primary: 'bg-neon-cyan text-black hover:bg-neon-bright border border-neon-cyan',
        secondary: 'border border-slate-600 bg-slate-900/50 text-white hover:border-neon-cyan hover:bg-neon-cyan/10',
        forest: 'bg-forest text-white border border-forest hover:border-forest-text',
    }[variant];
    return `<button ${attrs} class="inline-flex items-center gap-2 ${cls} px-5 py-3 uppercase tracking-widest text-xs font-semibold transition-all duration-200"><i class="ph ph-${icon} text-lg"></i>${esc(label)}</button>`;
}

function addForm(kind, placeholder) {
    return `
    <form data-add-form="${kind}" class="flex flex-col sm:flex-row gap-3 mb-10 fade-in">
        <input data-autofocus name="title" maxlength="300" required class="terminal-input flex-1 px-4 py-3 rounded text-sm" placeholder="${esc(placeholder)}">
        <div class="flex gap-3">
            ${btn(t('add'), 'plus', 'type="submit"', kind === 'task' ? 'forest' : 'primary')}
            <button type="button" data-action="cancel-add" class="px-4 text-xs uppercase tracking-widest text-slate-400 hover:text-white">${esc(t('cancel'))}</button>
        </div>
    </form>`;
}

function listCard(n, memo) {
    const s = statsOf(n.id, memo);
    const subLists = childrenOf(n.id, 'list').length;
    return `
    <div data-id="${esc(n.id)}" class="gp-card group bg-slate-900/60 border border-slate-800 hover:border-neon-cyan transition-colors">
        <div class="flex items-start gap-3 p-5 pb-4">
            <button class="gp-handle text-slate-600 hover:text-neon-cyan mt-1" title="${esc(t('dragToSort'))}" aria-label="${esc(t('dragToSort'))}"><i class="ph ph-dots-six-vertical text-lg"></i></button>
            <a href="#/list/${encodeURIComponent(n.id)}" class="flex-1 min-w-0">
                <h3 class="font-display text-xl text-white break-words group-hover:text-neon-bright transition-colors">${esc(n.title)}</h3>
                <p class="mt-1 font-mono text-xs uppercase tracking-wider text-slate-400">
                    <i class="ph ph-folders"></i> ${subLists} · <i class="ph ph-check-square"></i> ${s.total}
                </p>
            </a>
            <div class="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                <button data-action="rename" data-id="${esc(n.id)}" class="p-1 text-slate-400 hover:text-neon-cyan" title="${esc(t('rename'))}"><i class="ph ph-pencil-simple"></i></button>
                <button data-action="delete" data-id="${esc(n.id)}" class="p-1 text-slate-400 hover:text-signal-rose" title="${esc(t('delete'))}"><i class="ph ph-trash"></i></button>
            </div>
        </div>
        <a href="#/list/${encodeURIComponent(n.id)}" class="block px-5 pb-5" tabindex="-1">
            ${progressBar(s)}
            <div class="flex justify-between mt-2">${progressLabel(s)}</div>
        </a>
    </div>`;
}

function dateChip(d, icon, cls, label) {
    return `<span class="inline-flex items-center gap-1 font-mono text-xs ${cls}" title="${esc(label)}"><i class="ph ph-${icon}"></i>${esc(fmtDateTime(d))}</span>`;
}

function taskRow(n) {
    const planned = toDate(n.plannedAt), deadline = toDate(n.deadline);
    let dlCls = 'text-slate-400';
    if (deadline && !n.done) {
        const hrs = (deadline - Date.now()) / 36e5;
        if (hrs < 0) dlCls = 'text-signal-rose';
        else if (hrs < 48) dlCls = 'text-signal-amber';
    }
    return `
    <li data-id="${esc(n.id)}" class="group flex items-center gap-3 md:gap-4 px-3 md:px-4 py-3 border border-slate-800 bg-slate-900/40 hover:border-neon-cyan/60 transition-colors">
        <button class="gp-handle text-slate-600 hover:text-neon-cyan" title="${esc(t('dragToSort'))}" aria-label="${esc(t('dragToSort'))}"><i class="ph ph-dots-six-vertical text-lg"></i></button>
        <button data-action="toggle" data-id="${esc(n.id)}" class="gp-check ${n.done ? 'is-done' : ''}" role="checkbox" aria-checked="${!!n.done}" aria-label="${esc(t('markDone'))}">${n.done ? '<i class="ph-bold ph-check text-xs"></i>' : ''}</button>
        <button data-action="open-task" data-id="${esc(n.id)}" class="flex-1 min-w-0 text-left flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
            <span class="flex items-center gap-3 min-w-0">
                <span class="font-mono text-xs text-neon-cyan shrink-0">${taskCode(n)}</span>
                <span class="truncate ${n.done ? 'line-through text-slate-500' : 'text-slate-200'}">${esc(n.title)}</span>
            </span>
            <span class="flex flex-wrap items-center gap-x-4 gap-y-1 md:ml-auto shrink-0">
                ${planned ? dateChip(planned, 'calendar-check', 'text-slate-400', t('planned')) : ''}
                ${deadline ? dateChip(deadline, 'flag', dlCls, t('deadline')) : ''}
                <span class="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 ${n.taskType && n.taskType !== 'NA' ? 'bg-neon-cyan/10 text-neon-cyan' : 'text-slate-500 border border-slate-800'}">${esc(typeShort(n.taskType))}</span>
            </span>
        </button>
    </li>`;
}

// ─── VIEW: HOME ───
function viewHome() {
    const memo = new Map();
    const lists = childrenOf(null, 'list');
    return `
    <section class="max-w-7xl mx-auto px-6 py-16 md:py-20 fade-in">
        ${sectionHeader(esc(t('homeEyebrow')), `<span class="glow-text">${esc(t('homeTitle'))}</span>`, esc(t('homeLead')),
            `<div>${btn(t('newList'), 'folder-plus', 'data-action="add-list"', 'primary')}</div>`)}
        ${state.adding === 'list' ? addForm('list', t('listNamePh')) : ''}
        ${lists.length ? `<div data-sortable="lists" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">${lists.map(n => listCard(n, memo)).join('')}</div>`
            : `<div class="border border-dashed border-slate-700 py-20 text-center">
                <i class="ph ph-aperture text-5xl text-neon-cyan"></i>
                <p class="mt-4 text-slate-400">${esc(t('emptyHome'))}</p>
            </div>`}
    </section>`;
}

// ─── VIEW: LIST ───
function viewList(id) {
    const list = state.nodes.get(id);
    if (!list || list.kind !== 'list') return viewHome();
    const memo = new Map();
    const s = statsOf(id, memo);
    const lists = childrenOf(id, 'list');
    const tasks = childrenOf(id, 'task');
    const crumbs = pathOf(id);
    const breadcrumb = `
        <nav class="flex flex-wrap items-center gap-2 mb-8 font-mono text-xs uppercase tracking-wider text-slate-400" aria-label="Breadcrumb">
            <a href="#/" class="hover:text-neon-cyan"><i class="ph ph-house"></i> ${esc(t('home'))}</a>
            ${crumbs.map((c, i) => `<i class="ph ph-caret-right text-slate-600"></i>${i === crumbs.length - 1
                ? `<span class="text-neon-cyan normal-case">${esc(c.title)}</span>`
                : `<a href="#/list/${encodeURIComponent(c.id)}" class="hover:text-neon-cyan normal-case">${esc(c.title)}</a>`}`).join('')}
        </nav>`;
    const actions = `
        <div class="flex flex-wrap gap-3">
            ${btn(t('newList'), 'folder-plus', 'data-action="add-list"', 'secondary')}
            ${btn(t('newTask'), 'plus-circle', 'data-action="add-task"', 'forest')}
        </div>`;
    const titleHtml = `<span class="glow-text">${esc(list.title)}</span>
        <button data-action="rename" data-id="${esc(id)}" class="align-middle ml-2 text-xl text-slate-500 hover:text-neon-cyan" title="${esc(t('rename'))}"><i class="ph ph-pencil-simple"></i></button>
        <button data-action="delete" data-id="${esc(id)}" class="align-middle text-xl text-slate-500 hover:text-signal-rose" title="${esc(t('delete'))}"><i class="ph ph-trash"></i></button>`;
    const lead = `<span class="block min-w-[260px] md:min-w-[420px]">${progressBar(s, true)}<span class="flex justify-between mt-2">${progressLabel(s)}</span></span>`;
    return `
    <section class="max-w-7xl mx-auto px-6 py-16 md:py-20 fade-in">
        ${breadcrumb}
        ${sectionHeader(esc(t('listLevel', { n: crumbs.length })), titleHtml, lead, actions)}
        ${state.adding === 'list' ? addForm('list', t('listNamePh')) : ''}
        ${state.adding === 'task' ? addForm('task', t('taskNamePh')) : ''}
        ${!lists.length && !tasks.length ? `<div class="border border-dashed border-slate-700 py-16 text-center"><p class="text-slate-400">${esc(t('emptyList'))}</p></div>` : ''}
        ${lists.length ? `
            <h2 class="flex items-center gap-3 text-xs text-neon-cyan uppercase tracking-[0.3em] font-bold mb-6"><span class="h-px w-8 bg-neon-cyan"></span>${esc(t('sectionLists'))}</h2>
            <div data-sortable="lists" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">${lists.map(n => listCard(n, memo)).join('')}</div>` : ''}
        ${tasks.length ? `
            <h2 class="flex items-center gap-3 text-xs text-forest-text uppercase tracking-[0.3em] font-bold mb-6"><span class="h-px w-8 bg-forest-text"></span>${esc(t('sectionTasks'))}</h2>
            <ul data-sortable="tasks" class="space-y-2">${tasks.map(taskRow).join('')}</ul>` : ''}
    </section>`;
}

// ─── VIEW: CALENDAR ───
function viewCalendar() {
    const month = state.calMonth;
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    const today = new Date();
    const tasks = [...state.nodes.values()].filter(n => n.kind === 'task');
    const byDay = new Map();
    tasks.forEach(n => {
        const d = toDate(n.plannedAt);
        if (!d) return;
        const key = d.toDateString();
        if (!byDay.has(key)) byDay.set(key, []);
        byDay.get(key).push({ n, d });
    });
    byDay.forEach(arr => arr.sort((a, b) => a.d - b.d));

    const weekdayFmt = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
    const heads = Array.from({ length: 7 }, (_, i) => weekdayFmt.format(new Date(2024, 0, 1 + i)));
    const monthLabel = new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(month);

    let cells = '';
    for (let i = 0; i < 42; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const inMonth = d.getMonth() === month.getMonth();
        const isToday = sameDay(d, today);
        const items = byDay.get(d.toDateString()) || [];
        cells += `
        <div class="gp-day border-r border-b border-slate-800 p-1.5 md:p-2 ${inMonth ? 'bg-slate-900/40' : 'bg-black/30'}">
            <div class="flex justify-between items-center mb-1">
                <span class="font-mono text-xs ${isToday ? 'bg-neon-cyan text-black px-1.5' : inMonth ? 'text-slate-300' : 'text-slate-600'}">${d.getDate()}</span>
            </div>
            <div class="flex flex-wrap gap-1">
                ${items.map(({ n, d: when }) => `
                    <button data-action="open-task" data-id="${esc(n.id)}" title="${esc(fmtTime(when) + ' · ' + n.title)}"
                        class="font-mono text-[11px] leading-tight px-1.5 py-0.5 transition-colors ${n.done ? 'bg-forest/30 text-forest-text line-through' : 'bg-neon-cyan/10 text-neon-cyan hover:bg-neon-cyan/25'}">${taskCode(n)}</button>`).join('')}
            </div>
        </div>`;
    }

    const unplanned = tasks.filter(n => !n.plannedAt && !n.done).sort((a, b) => a.taskNo - b.taskNo);
    return `
    <section class="max-w-7xl mx-auto px-6 py-16 md:py-20 fade-in">
        ${sectionHeader(esc(t('calEyebrow')), `<span class="glow-text">${esc(t('calTitle'))}</span>`, esc(t('calLead')))}
        <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 class="font-display text-2xl md:text-3xl text-white capitalize">${esc(monthLabel)}</h2>
            <div class="flex items-center gap-2">
                <button data-action="cal-prev" class="p-2 border border-slate-700 text-slate-300 hover:border-neon-cyan hover:text-neon-cyan" aria-label="${esc(t('prev'))}"><i class="ph ph-caret-left"></i></button>
                <button data-action="cal-today" class="px-4 py-2 border border-slate-700 text-xs uppercase tracking-widest text-slate-300 hover:border-neon-cyan hover:text-neon-cyan">${esc(t('today'))}</button>
                <button data-action="cal-next" class="p-2 border border-slate-700 text-slate-300 hover:border-neon-cyan hover:text-neon-cyan" aria-label="${esc(t('next'))}"><i class="ph ph-caret-right"></i></button>
            </div>
        </div>
        <div class="border-l border-t border-slate-800">
            <div class="gp-cal">${heads.map(h => `<div class="border-r border-b border-slate-800 px-2 py-2 text-center font-mono text-xs uppercase tracking-wider text-slate-400 bg-[#020617]">${esc(h)}</div>`).join('')}</div>
            <div class="gp-cal">${cells}</div>
        </div>
        <div class="mt-12">
            <h2 class="flex items-center gap-3 text-xs text-neon-cyan uppercase tracking-[0.3em] font-bold mb-4"><span class="h-px w-8 bg-neon-cyan"></span>${esc(t('unplanned'))}</h2>
            ${unplanned.length ? `<div class="flex flex-wrap gap-2">${unplanned.map(n => `
                <button data-action="open-task" data-id="${esc(n.id)}" class="inline-flex items-center gap-2 border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm hover:border-neon-cyan transition-colors">
                    <span class="font-mono text-xs text-neon-cyan">${taskCode(n)}</span><span class="text-slate-300 max-w-[14rem] truncate">${esc(n.title)}</span>
                </button>`).join('')}</div>` : `<p class="text-slate-400 text-sm">${esc(t('unplannedNone'))}</p>`}
        </div>
    </section>`;
}

// ─── TASK DRAWER ───
function openTask(id) {
    state.openTaskId = id;
    renderDrawer();
    $('#drawer').classList.remove('translate-x-full');
    $('#drawer').setAttribute('aria-hidden', 'false');
    $('#drawer-backdrop').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}
function closeTask() {
    state.openTaskId = null;
    const d = $('#drawer');
    if (!d) return;
    d.classList.add('translate-x-full');
    d.setAttribute('aria-hidden', 'true');
    $('#drawer-backdrop').classList.add('hidden');
    document.body.style.overflow = '';
}

function renderDrawer() {
    const n = state.nodes.get(state.openTaskId);
    if (!n) return;
    const path = pathOf(n.parentId).map(p => p.title).join(' / ');
    const fieldLabel = (forId, text) => `<label for="${forId}" class="block text-xs uppercase tracking-widest text-slate-400 mb-2 font-mono">${esc(text)}</label>`;
    const dateField = (key, label, icon) => `
        <div>
            ${fieldLabel('task-' + key, label)}
            <div class="flex gap-2">
                <div class="relative flex-1">
                    <i class="ph ph-${icon} absolute left-3 top-1/2 -translate-y-1/2 text-neon-cyan pointer-events-none"></i>
                    <input id="task-${key}" data-field="${key}" type="datetime-local" class="terminal-input w-full pl-9 pr-3 py-3 rounded text-sm" value="${toInputValue(toDate(n[key]))}">
                </div>
                <button data-action="clear-date" data-field="${key}" class="px-3 border border-slate-700 text-slate-400 hover:text-signal-rose hover:border-signal-rose text-xs uppercase tracking-widest" title="${esc(t('clear'))}"><i class="ph ph-x"></i></button>
            </div>
        </div>`;
    $('#drawer').innerHTML = `
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/40 sticky top-0 z-10 backdrop-blur">
            <div class="flex items-center gap-3">
                <i class="ph ph-aperture text-neon-cyan text-xl"></i>
                <span class="font-mono text-xs text-neon-cyan uppercase tracking-widest">${esc(t('taskDetails'))} // ${taskCode(n)}</span>
            </div>
            <div class="flex items-center gap-4">
                <span id="save-indicator" class="font-mono text-[11px] uppercase tracking-wider text-forest-text opacity-0 transition-opacity">${esc(t('saved'))}</span>
                <button data-action="close-task" class="text-slate-400 hover:text-neon-cyan flex items-center gap-1 text-xs uppercase tracking-widest"><i class="ph ph-x text-xl"></i>${esc(t('close'))}</button>
            </div>
        </div>
        <div class="p-6 space-y-6">
            <p class="font-mono text-xs uppercase tracking-wider text-slate-400 break-words"><i class="ph ph-folder-simple"></i> ${esc(t('inList'))} ${esc(path)}</p>
            <div>
                ${fieldLabel('task-title', t('title'))}
                <input id="task-title" data-field="title" maxlength="300" class="terminal-input w-full px-4 py-3 rounded text-base" value="${esc(n.title)}">
            </div>
            <button data-action="toggle" data-id="${esc(n.id)}" class="w-full flex items-center gap-3 px-4 py-3 border ${n.done ? 'border-forest bg-forest/20 text-forest-text' : 'border-slate-700 text-slate-300 hover:border-neon-cyan'} transition-colors">
                <span class="gp-check ${n.done ? 'is-done' : ''}">${n.done ? '<i class="ph-bold ph-check text-xs"></i>' : ''}</span>
                <span class="uppercase tracking-widest text-xs font-semibold">${esc(n.done ? t('done') : t('markDone'))}</span>
            </button>
            <div>
                ${fieldLabel('task-type', t('type'))}
                <div class="relative">
                    <select id="task-type" data-field="taskType" class="terminal-input w-full px-4 py-3 rounded text-sm appearance-none cursor-pointer">
                        ${TASK_TYPES.map(tt => `<option value="${tt.key}" ${(n.taskType || 'NA') === tt.key ? 'selected' : ''}>${esc(tt[LANG])}</option>`).join('')}
                    </select>
                    <i class="ph ph-caret-down absolute right-4 top-1/2 -translate-y-1/2 text-neon-cyan pointer-events-none"></i>
                </div>
            </div>
            ${dateField('plannedAt', t('planned'), 'calendar-check')}
            ${dateField('deadline', t('deadline'), 'flag')}
            <div>
                ${fieldLabel('task-notes', t('notes'))}
                <textarea id="task-notes" data-field="notes" rows="8" maxlength="20000" class="terminal-input w-full px-4 py-3 rounded text-sm leading-relaxed" placeholder="${esc(t('notesPh'))}">${esc(n.notes || '')}</textarea>
            </div>
            <div class="pt-4 border-t border-slate-800">
                <button data-action="delete" data-id="${esc(n.id)}" class="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-slate-400 hover:text-signal-rose"><i class="ph ph-trash text-lg"></i>${esc(t('delete'))}</button>
            </div>
        </div>`;
}

// Re-render the drawer from a snapshot, but never while the user is typing in it.
function syncDrawer() {
    const active = document.activeElement;
    if (active && $('#drawer').contains(active) && active.matches('input, textarea, select')) return;
    renderDrawer();
}

let saveTimer = null;
function flashSaved() {
    const el = $('#save-indicator');
    if (!el) return;
    el.style.opacity = '1';
    clearTimeout(flashSaved.t);
    flashSaved.t = setTimeout(() => { if ($('#save-indicator')) $('#save-indicator').style.opacity = '0'; }, 1200);
}
async function saveField(field, el) {
    const id = state.openTaskId;
    if (!id) return;
    let value = el.value;
    if (field === 'title') { value = value.trim().slice(0, 300); if (!value) return; }
    if (field === 'plannedAt' || field === 'deadline') value = value ? firebase.firestore.Timestamp.fromDate(new Date(value)) : null;
    try { await updateNode(id, { [field]: value }); flashSaved(); }
    catch (e) { console.error(e); toast(t('errGeneric'), 'error'); }
}

// ─── DIALOGS ───
function dialog({ title, body = '', input, okLabel, danger }) {
    return new Promise(resolve => {
        const m = $('#modal');
        m.innerHTML = `
        <form class="w-full max-w-md bg-[#020617] border border-slate-800 fade-in" method="dialog">
            <div class="px-6 py-4 border-b border-slate-800 bg-slate-900/40 font-mono text-xs uppercase tracking-widest ${danger ? 'text-signal-rose' : 'text-neon-cyan'}">${esc(title)}</div>
            <div class="p-6 space-y-4">
                ${body ? `<p class="text-slate-300 text-sm leading-relaxed">${esc(body)}</p>` : ''}
                ${input !== undefined ? `<input name="v" maxlength="300" class="terminal-input w-full px-4 py-3 rounded text-sm" value="${esc(input)}">` : ''}
                <div class="flex justify-end gap-3 pt-2">
                    <button type="button" data-res="cancel" class="px-4 py-2 text-xs uppercase tracking-widest text-slate-400 hover:text-white">${esc(t('cancel'))}</button>
                    <button type="submit" class="px-5 py-2 text-xs uppercase tracking-widest font-semibold ${danger ? 'bg-signal-rose text-black' : 'bg-neon-cyan text-black hover:bg-neon-bright'}">${esc(okLabel)}</button>
                </div>
            </div>
        </form>`;
        m.classList.remove('hidden'); m.classList.add('flex');
        const form = $('form', m), inp = $('input', m);
        (inp || $('button[type=submit]', m)).focus();
        if (inp) inp.select();
        const done = v => { m.classList.add('hidden'); m.classList.remove('flex'); m.innerHTML = ''; document.removeEventListener('keydown', onKey); resolve(v); };
        const onKey = e => { if (e.key === 'Escape') done(null); };
        document.addEventListener('keydown', onKey);
        form.addEventListener('submit', e => { e.preventDefault(); done(inp ? inp.value.trim() : true); });
        $('[data-res=cancel]', m).addEventListener('click', () => done(null));
        m.addEventListener('click', e => { if (e.target === m) done(null); }, { once: true });
    });
}

function toast(text, type) {
    const el = document.createElement('div');
    el.className = `fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 border font-mono text-xs uppercase tracking-wider bg-[#020617] ${type === 'error' ? 'border-signal-rose text-signal-rose' : 'border-neon-cyan text-neon-cyan'}`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
}

// ─── SORTING ───
function initSortables() {
    if (typeof Sortable === 'undefined') return;
    document.querySelectorAll('[data-sortable]').forEach(el => {
        Sortable.create(el, {
            handle: '.gp-handle',
            animation: 150,
            ghostClass: 'gp-ghost',
            chosenClass: 'gp-chosen',
            onStart: () => { state.dragging = true; },
            onEnd: () => {
                state.dragging = false;
                const ids = [...el.children].map(c => c.dataset.id).filter(Boolean);
                saveOrder(ids).catch(e => { console.error(e); toast(t('errGeneric'), 'error'); render(); });
            },
        });
    });
}

// ─── EVENTS ───
document.addEventListener('click', async e => {
    const langBtn = e.target.closest('[data-lang]');
    if (langBtn) { setLang(langBtn.dataset.lang); render(); if (state.openTaskId) renderDrawer(); return; }

    const tabBtn = e.target.closest('[data-auth-tab]');
    if (tabBtn) { state.authTab = tabBtn.dataset.authTab; state.authMsg = null; renderMain(); return; }

    if (e.target.id === 'drawer-backdrop') { closeTask(); return; }

    const a = e.target.closest('[data-action]');
    if (!a) return;
    const id = a.dataset.id;
    switch (a.dataset.action) {
        case 'logout': state.authTab = 'login'; state.authMsg = null; await auth.signOut(); location.hash = '#/'; break;
        case 'add-list': state.adding = state.adding === 'list' ? null : 'list'; renderMain(); break;
        case 'add-task': state.adding = state.adding === 'task' ? null : 'task'; renderMain(); break;
        case 'cancel-add': state.adding = null; renderMain(); break;
        case 'open-task': openTask(id); break;
        case 'close-task': closeTask(); break;
        case 'security': ExiniaAuth.openSecurity(); break;
        case 'toggle': {
            const n = state.nodes.get(id);
            if (n) { n.done = !n.done; render(); if (state.openTaskId === id) renderDrawer(); updateNode(id, { done: n.done }).catch(() => toast(t('errGeneric'), 'error')); }
            break;
        }
        case 'rename': {
            const n = state.nodes.get(id);
            if (!n) break;
            const v = await dialog({ title: t('rename'), input: n.title, okLabel: t('rename') });
            if (v && v !== n.title) await updateNode(id, { title: v.slice(0, 300) });
            break;
        }
        case 'delete': {
            const n = state.nodes.get(id);
            if (!n) break;
            const body = n.kind === 'task' ? t('deleteTaskConfirm', { id: taskCode(n), name: n.title }) : t('deleteListConfirm', { name: n.title });
            const ok = await dialog({ title: t('delete'), body, okLabel: t('delete'), danger: true });
            if (!ok) break;
            if (state.openTaskId === id) closeTask();
            if (state.route.view === 'list' && subtreeIds(id).includes(state.route.id)) location.hash = n.parentId ? '#/list/' + encodeURIComponent(n.parentId) : '#/';
            await deleteNode(id);
            break;
        }
        case 'clear-date': {
            const input = $('#task-' + a.dataset.field);
            if (input) { input.value = ''; saveField(a.dataset.field, input); }
            break;
        }
        case 'cal-prev': state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() - 1, 1); renderMain(); break;
        case 'cal-next': state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() + 1, 1); renderMain(); break;
        case 'cal-today': state.calMonth = startOfMonth(new Date()); renderMain(); break;
    }
});

document.addEventListener('submit', async e => {
    const form = e.target.closest('[data-add-form]');
    if (!form) return;
    e.preventDefault();
    const title = form.title.value.trim();
    if (!title) return;
    const kind = form.dataset.addForm;
    const parentId = state.route.view === 'list' ? state.route.id : null;
    form.title.value = '';
    try {
        if (kind === 'task' && parentId) await createTask(parentId, title);
        else if (kind === 'list') await createList(parentId, title);
    } catch (err) { console.error(err); toast(t('errGeneric'), 'error'); }
    const again = $('[data-add-form] input');
    if (again) again.focus();
});

// Drawer fields: selects and dates save on change, text on input (debounced) and blur.
document.addEventListener('change', e => {
    const el = e.target.closest('#drawer [data-field]');
    if (el) saveField(el.dataset.field, el);
});
document.addEventListener('input', e => {
    const el = e.target.closest('#drawer [data-field="title"], #drawer [data-field="notes"]');
    if (!el) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveField(el.dataset.field, el), 700);
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.openTaskId && $('#modal').classList.contains('hidden')) closeTask();
});

// ─── BOOT ───
setLang(LANG);
ExiniaAuth.init({ auth, functions, lang: () => LANG });
state.route = parseRoute();
render();
