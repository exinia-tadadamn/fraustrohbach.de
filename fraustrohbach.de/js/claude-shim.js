// ═══════════════════════════════════════════════════════════════
// claude-shim — lets apps built as claude.ai artifacts run on fraustrohbach.de
//
// The artifacts call window.claude.use('db' | 'user' | 'assets' | 'tts' |
// 'dictation' | 'downloads' | 'sample'). Here those are backed by the website:
//   user       → the signed-in website account (Firebase Auth)
//   db         → Firestore
//                  data/users/<uid>/…  → exUsers/<uid>/<app>/…   (owner only)
//                  anything else       → exShared/<app>/…        (read: signed in,
//                                                                  write: admins)
//   assets     → Firebase Storage exAssets/<app>/<id> (admins only); files moved
//                over from the artifact are served next to the page (blob/<id>.jpg)
//   tts        → the browser's speech synthesis
//   dictation  → the browser's speech recognition (Chrome, Edge, Safari)
//   downloads  → a normal browser download
//   sample     → not available (no Claude on the website)
//
// Setup on the page, before the app's scripts:
//   firebase app, auth, firestore (+ storage for assets) compat, js/admin-nav.js,
//   <script>window.EX_APP = { app: 'shodo', localBlobs: [...] }</script>, this file.
// ═══════════════════════════════════════════════════════════════
(function () {
    if (typeof firebase === 'undefined' || !firebase.apps.length) return;
    const CFG = window.EX_APP || {};
    const APP = String(CFG.app || 'app').replace(/[^\w-]/g, '');
    const BUCKET = 'website-7c871.firebasestorage.app';
    const LOCAL = new Set(CFG.localBlobs || []);
    const fs = firebase.firestore();
    try { fs.settings({ ignoreUndefinedProperties: true, merge: true }); } catch (_) { /* already set */ }
    let EMU = false;
    try { EMU = ['localhost', '127.0.0.1'].includes(location.hostname) && sessionStorage.getItem('gp_emulator') === '1'; } catch (_) { /* ignore */ }
    if (EMU) try { fs.useEmulator('127.0.0.1', 8080); } catch (_) { /* already set */ }

    const auth = firebase.auth();
    const authReady = new Promise(res => { const off = auth.onAuthStateChanged(u => { off(); res(u); }); });

    const ADMIN_EMAILS = ['exinia@fraustrohbach.de', 'katadvaya@fraustrohbach.de'];
    async function isAdmin() {
        const u = auth.currentUser;
        if (!u) return false;
        try {
            const r = await u.getIdTokenResult();
            const factor = ['passkey', 'totp'].includes(r.claims.secondFactor);
            const flagged = r.claims.admin === true || (!!u.email && ADMIN_EMAILS.includes(u.email.toLowerCase()));
            return factor && flagged;
        } catch (_) { return false; }
    }

    function mapPath(p) {
        const s = String(p).split('/').filter(Boolean);
        if (s[0] === 'data' && s[1] === 'users') {
            const uid = auth.currentUser && auth.currentUser.uid;
            if (!uid) throw Object.assign(new Error('Nicht angemeldet'), { code: 'not_signed_in' });
            if (s[2] && s[2] !== 'me' && s[2] !== uid) throw Object.assign(new Error('Fremde Daten'), { code: 'permission-denied' });
            s.splice(0, 3, 'exUsers', uid, APP);
            return s.join('/');
        }
        return ['exShared', APP].concat(s).join('/');
    }

    // URL of an asset: moved-over files sit next to the page, new ones in Storage
    function blobUrl(id) {
        if (!/^[\w.-]+$/.test(String(id || ''))) return '';
        if (LOCAL.has(id)) return 'blob/' + id + '.jpg';
        if (EMU) return 'http://127.0.0.1:9199/v0/b/' + BUCKET + '/o/' + encodeURIComponent('exAssets/' + APP + '/' + id) + '?alt=media';
        return 'https://firebasestorage.googleapis.com/v0/b/' + BUCKET + '/o/' + encodeURIComponent('exAssets/' + APP + '/' + id) + '?alt=media';
    }
    window.exBlob = blobUrl;

    const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

    async function makeDb() {
        const user = await authReady;
        if (!user) return null;
        const admin = await isAdmin();
        return {
            readOnly: !admin,   // shared data: only admins write
            collection: p => fs.collection(mapPath(p)),
            doc: p => fs.doc(mapPath(p)),
        };
    }

    async function makeAssets() {
        await authReady;
        if (!(await isAdmin()) || !firebase.storage) return null;
        const st = firebase.storage();
        if (EMU) try { st.useEmulator('127.0.0.1', 9199); } catch (_) { /* already set */ }
        const root = st.ref('exAssets/' + APP);
        return {
            async upload(blob) {
                const id = randomId();
                await root.child(id).put(blob, { contentType: blob.type || 'image/jpeg', cacheControl: 'public, max-age=31536000' });
                return { id, url: blobUrl(id) };
            },
            async delete(id) {
                if (LOCAL.has(id)) return;   // moved-over files stay in the website folder
                await root.child(id).delete();
            },
            url: blobUrl,
        };
    }

    function makeTts() {
        if (!('speechSynthesis' in window)) return null;
        const LANG = { de: 'de-DE', uk: 'uk-UA', en: 'en-GB', ja: 'ja-JP', nl: 'nl-NL' };
        return {
            speak(text, opts) {
                opts = opts || {};
                return new Promise((resolve, reject) => {
                    const lang = LANG[opts.language] || opts.language || 'de-DE';
                    const u = new SpeechSynthesisUtterance(String(text || ''));
                    u.lang = lang;
                    const voices = speechSynthesis.getVoices();
                    const v = voices.find(x => x.lang === lang) || voices.find(x => x.lang && x.lang.slice(0, 2) === lang.slice(0, 2));
                    if (v) u.voice = v;
                    u.onend = () => resolve();
                    u.onerror = e => (e.error === 'interrupted' || e.error === 'canceled') ? resolve() : reject(e);
                    speechSynthesis.cancel();
                    speechSynthesis.speak(u);
                });
            },
            stop() { speechSynthesis.cancel(); return Promise.resolve(); },
        };
    }

    function makeDictation() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) return null;
        const on = { partial: [], final: [], state: [] };
        const emit = (k, v) => on[k].forEach(f => { try { f(v); } catch (e) { console.warn(e); } });
        let rec = null;
        return {
            onPartial(f) { on.partial.push(f); },
            onFinal(f) { on.final.push(f); },
            onState(f) { on.state.push(f); },
            start(opts) {
                return new Promise((resolve, reject) => {
                    try {
                        rec = new SR();
                        rec.lang = (opts && opts.language) || 'de-DE';
                        rec.continuous = true; rec.interimResults = true;
                        rec.onstart = () => { emit('state', { state: 'listening' }); resolve(); };
                        rec.onresult = e => {
                            let partial = '';
                            for (let i = e.resultIndex; i < e.results.length; i++) {
                                const r = e.results[i];
                                if (r.isFinal) emit('final', { text: r[0].transcript.trim() }); else partial += r[0].transcript;
                            }
                            if (partial) emit('partial', { text: partial });
                        };
                        rec.onerror = e => { emit('state', { state: 'error', error: e.error }); reject(e); };
                        rec.onend = () => { emit('state', { state: 'idle' }); rec = null; };
                        rec.start();
                    } catch (e) { reject(e); }
                });
            },
            stop() { if (rec) rec.stop(); return Promise.resolve(); },
        };
    }

    const downloads = {
        async save({ filename, data }) {
            const blob = data instanceof Blob ? data : new Blob([data]);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = filename || 'download';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
        },
    };

    async function makeUser() {
        const u = await authReady;
        if (!u) return null;
        return {
            id: async () => auth.currentUser ? auth.currentUser.uid : u.uid,
            name: async () => (auth.currentUser || u).displayName || '',
        };
    }

    const cache = {};
    window.claude = {
        use(name) {
            if (cache[name]) return cache[name];
            let p;
            switch (name) {
                case 'db': p = makeDb(); break;
                case 'user': p = makeUser(); break;
                case 'assets': p = makeAssets(); break;
                case 'tts': p = Promise.resolve(makeTts()); break;
                case 'dictation': p = Promise.resolve(makeDictation()); break;
                case 'downloads': p = Promise.resolve(downloads); break;
                default: p = Promise.reject(Object.assign(new Error(name + ' is not available here'), { code: 'not_available' }));
            }
            cache[name] = p;
            return p;
        },
    };
})();
