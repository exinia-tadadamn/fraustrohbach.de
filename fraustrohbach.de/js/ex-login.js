// ═══════════════════════════════════════════════════════════════
// ex-login — a small sign-in form inside the #ex-gate of a tool page
//
// Put <div data-gate-login data-gate-signedout hidden></div> into #ex-gate. The form appears while nobody
// is signed in (admin-nav.js hides [data-gate-signedout] otherwise). It signs in
// with callsign or email and password, asks for the second factor when the
// account has one (ExiniaAuth), offers "forgot password", and reloads the page.
// It never offers to register: these tools are only for people who have an account.
// Needs firebase app + auth compat on the page; loads the rest on first use.
// ═══════════════════════════════════════════════════════════════
(function () {
    if (typeof firebase === 'undefined') return;
    const base = new URL('.', document.currentScript.src).href;   // …/js/
    const FB = '10.13.0';
    const DEPS = [
        `https://www.gstatic.com/firebasejs/${FB}/firebase-functions-compat.js`,
        'https://unpkg.com/@simplewebauthn/browser@13.2.2/dist/bundle/index.umd.min.js',
        base + 'exinia-auth.js',
    ];
    const css = `
      .exl{margin:4px 0 16px;text-align:left}
      .exl label{display:block;font:600 11px/1.4 Inter,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#94a3b8;margin:12px 0 6px}
      .exl input{width:100%;box-sizing:border-box;padding:11px 12px;background:rgba(6,182,212,.05);border:1px solid #64748b;color:#e2e8f0;font:15px/1.3 "Share Tech Mono",ui-monospace,monospace;border-radius:0}
      .exl input:focus{outline:none;border-color:#06b6d4;box-shadow:0 0 0 3px rgba(6,182,212,.2)}
      #ex-gate .exl button[type=submit]{width:100%;margin-top:16px}
      #ex-gate .exl .exl-forgot{display:block;width:100%;margin-top:10px;padding:8px;background:transparent;color:#94a3b8;text-transform:none;letter-spacing:0;font:400 13px/1.4 Inter,system-ui,sans-serif}
      .exl .exl-msg{min-height:1.2em;margin:10px 0 0;font:12px/1.4 Inter,system-ui,sans-serif;color:#fb7185;text-align:center}`;

    function load(src) {
        if ([...document.scripts].some(s => s.src === src)) return Promise.resolve();
        return new Promise((res, rej) => {
            const s = document.createElement('script'); s.src = src; s.async = false;
            s.onload = res; s.onerror = () => rej(new Error('load ' + src));
            document.head.appendChild(s);
        });
    }
    let ready = null;
    function deps() {
        if (ready) return ready;
        ready = (async () => {
            for (const d of DEPS) await load(d);
            // the second-factor dialog is styled with Tailwind; no preflight, so the tool keeps its look
            if (!window.tailwind) {
                const ph = document.createElement('link'); ph.rel = 'stylesheet';
                ph.href = 'https://unpkg.com/@phosphor-icons/web@2.1.1/src/regular/style.css';
                document.head.appendChild(ph);
                await load('https://cdn.tailwindcss.com/3.4.17').catch(() => {});
                if (window.tailwind) window.tailwind.config = { corePlugins: { preflight: false } };
            }
            const functions = firebase.functions();
            try {
                if (['localhost', '127.0.0.1'].includes(location.hostname) && sessionStorage.getItem('gp_emulator') === '1') {
                    functions.useEmulator('127.0.0.1', 5001);
                }
            } catch (_) { /* ignore */ }
            window.ExiniaAuth.init({ auth: firebase.auth(), functions, lang: () => 'de' });
        })();
        ready.catch(() => { ready = null; });
        return ready;
    }

    function mount(box) {
        box.innerHTML = `
          <form class="exl" autocomplete="on">
            <label for="exl-id">Rufname oder E-Mail</label>
            <input id="exl-id" name="id" autocomplete="username" required>
            <label for="exl-pw">Passwort</label>
            <input id="exl-pw" name="pw" type="password" autocomplete="current-password" required>
            <button type="submit">Anmelden</button>
            <button type="button" class="exl-forgot">Passwort vergessen?</button>
            <p class="exl-msg" role="status" aria-live="polite"></p>
          </form>`;
        const form = box.querySelector('form'), msg = box.querySelector('.exl-msg');
        const submit = form.querySelector('button[type=submit]');
        form.addEventListener('submit', async e => {
            e.preventDefault();
            msg.textContent = ''; submit.disabled = true; submit.textContent = 'Melde an …';
            try {
                await deps();
                await window.ExiniaAuth.signIn(form.id.value.trim(), form.pw.value);
                location.reload();
            } catch (err) {
                console.warn(err);
                msg.textContent = err && err.code === 'invalid' ? 'Rufname, E-Mail oder Passwort stimmt nicht.'
                    : err && /cancel/i.test(err.message || '') ? '' : 'Anmeldung fehlgeschlagen. Bitte noch einmal versuchen.';
                submit.disabled = false; submit.textContent = 'Anmelden';
            }
        });
        box.querySelector('.exl-forgot').addEventListener('click', async () => {
            try { await deps(); window.ExiniaAuth.openPasswordReset(form.id.value.trim()); }
            catch (_) { msg.textContent = 'Gerade keine Verbindung.'; }
        });
    }

    function init() {
        const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
        document.querySelectorAll('#ex-gate [data-gate-login]').forEach(mount);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
