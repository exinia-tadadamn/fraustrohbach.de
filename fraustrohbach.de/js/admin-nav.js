// ═══════════════════════════════════════════════════════════════
// Admin-only parts of the website
//  - every element with [data-admin-only] stays hidden unless the visitor is
//    an admin signed in with a second factor (menu items, sections)
//  - every element with [data-signedin-only] stays hidden unless someone is
//    signed in (any account)
//  - a page with #ex-gate shows its content only to admins (EchoStudio), or,
//    with #ex-gate[data-gate="signedin"], to anyone signed in (LaTeX)
//
// Needs firebase-app-compat and firebase-auth-compat on the page. Uses the
// app the page already set up, or sets one up itself (about, Vénta, tools).
// This only decides what is shown; the security rules protect the data.
// ═══════════════════════════════════════════════════════════════
(function () {
    if (typeof firebase === 'undefined') return;
    if (!firebase.apps.length) {
        firebase.initializeApp({
            apiKey: 'AIzaSyCzS5TxVpbnxOruWWIVpxnz9SPQ1uZ0B2w',
            authDomain: 'website-7c871.firebaseapp.com',
            projectId: 'website-7c871',
            storageBucket: 'website-7c871.firebasestorage.app',
            messagingSenderId: '371207772629',
            appId: '1:371207772629:web:b1b7782d37df9b72a3055c',
        });
        // Local testing against the emulators: open on localhost with ?emulator
        try {
            if (new URLSearchParams(location.search).has('emulator')) sessionStorage.setItem('gp_emulator', '1');
            if (['localhost', '127.0.0.1'].includes(location.hostname) && sessionStorage.getItem('gp_emulator') === '1') {
                firebase.auth().useEmulator('http://127.0.0.1:9099', { disableWarnings: true });
            }
        } catch (_) { /* ignore */ }
    }

    const ADMIN_EMAILS = ['exinia@fraustrohbach.de', 'katadvaya@fraustrohbach.de'];
    async function isAdmin(user) {
        if (!user) return false;
        try {
            const r = await user.getIdTokenResult();
            const factor = ['passkey', 'totp'].includes(r.claims.secondFactor);
            const flagged = r.claims.admin === true || (!!user.email && ADMIN_EMAILS.includes(user.email.toLowerCase()));
            return factor && flagged;
        } catch (_) { return false; }
    }

    function apply(admin, user) {
        document.querySelectorAll('[data-admin-only]').forEach(el => el.classList.toggle('hidden', !admin));
        document.querySelectorAll('[data-signedin-only]').forEach(el => el.classList.toggle('hidden', !user));
        const gate = document.getElementById('ex-gate');
        if (!gate) return;
        const signedInGate = gate.dataset.gate === 'signedin';
        let ok = signedInGate ? !!user : admin;
        // Offline apps (Drakenjager): remember the last successful check, so the
        // game still opens in flight mode, when the account cannot be checked.
        const key = gate.dataset.remember ? 'ex-gate-ok:' + gate.dataset.remember : '';
        if (key) {
            try {
                if (ok) localStorage.setItem(key, '1');
                else if (navigator.onLine) localStorage.removeItem(key);
                else if (localStorage.getItem(key) === '1') ok = true;
            } catch (_) { /* ignore */ }
        }
        document.documentElement.classList.toggle('ex-ok', ok);
        gate.hidden = ok;
        const state = gate.querySelector('[data-gate-state]');
        if (state) {
            const d = gate.dataset;   // pages can word it themselves: data-text-signedout / data-text-noaccess
            state.textContent = !user ? (d.textSignedout || (signedInGate ? 'Please sign in to use this tool.' : 'Please sign in as an admin.'))
                : (d.textNoaccess || 'Signed in, but this tool is for admins signed in with a second factor.');
        }
        gate.querySelectorAll('[data-gate-signedout]').forEach(el => { el.hidden = !!user; });
        gate.querySelectorAll('[data-gate-signedin]').forEach(el => { el.hidden = !user; });
    }

    document.addEventListener('click', e => {
        if (e.target.closest('[data-gate-logout]')) firebase.auth().signOut();
    });

    firebase.auth().onIdTokenChanged(async user => {
        apply(await isAdmin(user), user);
    });
})();
