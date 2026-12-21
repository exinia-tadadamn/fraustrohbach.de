// ═══════════════════════════════════════════════════════════════
// ExiniaAuth — shared sign-in with second factor (passkey or authenticator app)
// Used by the website (index, blog) and the Gegenwartsplaner.
// Keep the copies in fraustrohbach.de/js/ and planer-von-exinia/js/ identical.
//
// Needs on the page: Tailwind (CDN), Phosphor icons, firebase compat
// (app, auth, functions), @simplewebauthn/browser (UMD) and qrcode-generator.
//
//   ExiniaAuth.init({ auth, functions, lang: () => 'en' | 'de' })
//   await ExiniaAuth.signIn(identifierOrEmail, password)   // throws {code}
//   ExiniaAuth.openSecurity()                              // "Set up second factor"
//   await ExiniaAuth.secondFactor()                        // 'passkey' | 'totp' | null
// ═══════════════════════════════════════════════════════════════
(function () {
    const TEXT = {
        en: {
            verifyTitle: 'Second factor',
            verifyLead: 'Confirm it’s you to finish signing in.',
            usePasskey: 'Use passkey',
            orCode: 'or enter the 6-digit code from your authenticator app',
            code: 'Code',
            confirm: 'Confirm',
            cancel: 'Cancel',
            close: 'Close',
            wrongCode: 'Wrong code. Try again.',
            tooMany: 'Too many attempts. Please sign in again.',
            expired: 'This sign-in expired. Please sign in again.',
            passkeyFailed: 'The passkey could not be used. Try again or use your app code.',
            securityTitle: 'Set up second factor',
            securityLead: 'Protect your account with a passkey (Face ID, Touch ID, Windows Hello, security key) or an authenticator app. You can use both.',
            statusOn: 'Second factor active',
            statusOff: 'No second factor yet',
            passkeys: 'Passkeys',
            noPasskeys: 'No passkeys yet.',
            addPasskey: 'Add passkey',
            passkeyName: 'Name, e.g. iPhone or MacBook',
            remove: 'Remove',
            app: 'Authenticator app',
            appOn: 'Active',
            appOff: 'Not set up',
            setupApp: 'Set up app',
            scan: 'Scan this QR code with your authenticator app (e.g. Google Authenticator, 1Password, Authy), then enter the 6-digit code.',
            manual: 'Or enter this key manually:',
            activate: 'Activate',
            needStrong: 'To change your second factors, sign out and sign in again using a second factor.',
            passkeyUnsupported: 'Passkeys are not available in this browser or on this address.',
            added: 'Saved. You are now signed in with your second factor.',
            removedOk: 'Removed.',
            confirmRemove: 'Remove this second factor?',
            generic: 'Something went wrong. Please try again.',
            adminHint: 'Admin rights require signing in with a second factor.',
            forgotTitle: 'Forgot password',
            forgotLead: 'Enter your callsign or email. If an account exists, we send a link to reset the password to its email address.',
            forgotField: 'Callsign or email',
            forgotSend: 'Send reset link',
            forgotSent: 'If this account exists, the email is on its way. Check your inbox and spam folder.',
            emailTitle: 'Change email',
            emailLead: 'We send a confirmation link to the new address. The change takes effect once you open it; until then your current address stays active.',
            emailCurrent: 'Current email',
            emailNew: 'New email',
            emailSend: 'Send confirmation link',
            emailSent: 'Confirmation link sent to {email}. Open it to finish the change, then sign in again.',
            emailInvalid: 'Please enter a valid email address.',
            emailSame: 'That is already your email address.',
            emailInUse: 'This email address is already used by another account.',
            emailRecent: 'For security, please sign out, sign in again (with your second factor) and then change the email within 5 minutes.',
        },
        de: {
            verifyTitle: 'Zweiter Faktor',
            verifyLead: 'Bestätige, dass du es bist, um die Anmeldung abzuschließen.',
            usePasskey: 'Passkey verwenden',
            orCode: 'oder gib den 6-stelligen Code aus deiner Authenticator-App ein',
            code: 'Code',
            confirm: 'Bestätigen',
            cancel: 'Abbrechen',
            close: 'Schließen',
            wrongCode: 'Falscher Code. Bitte erneut versuchen.',
            tooMany: 'Zu viele Versuche. Bitte erneut anmelden.',
            expired: 'Diese Anmeldung ist abgelaufen. Bitte erneut anmelden.',
            passkeyFailed: 'Der Passkey konnte nicht verwendet werden. Versuch es erneut oder nutze den App-Code.',
            securityTitle: 'Zweiten Faktor einrichten',
            securityLead: 'Schütze dein Konto mit einem Passkey (Face ID, Touch ID, Windows Hello, Sicherheitsschlüssel) oder einer Authenticator-App. Beides zusammen geht auch.',
            statusOn: 'Zweiter Faktor aktiv',
            statusOff: 'Noch kein zweiter Faktor',
            passkeys: 'Passkeys',
            noPasskeys: 'Noch keine Passkeys.',
            addPasskey: 'Passkey hinzufügen',
            passkeyName: 'Name, z. B. iPhone oder MacBook',
            remove: 'Entfernen',
            app: 'Authenticator-App',
            appOn: 'Aktiv',
            appOff: 'Nicht eingerichtet',
            setupApp: 'App einrichten',
            scan: 'Scanne diesen QR-Code mit deiner Authenticator-App (z. B. Google Authenticator, 1Password, Authy) und gib dann den 6-stelligen Code ein.',
            manual: 'Oder gib diesen Schlüssel manuell ein:',
            activate: 'Aktivieren',
            needStrong: 'Um zweite Faktoren zu ändern, melde dich ab und mit einem zweiten Faktor wieder an.',
            passkeyUnsupported: 'Passkeys sind in diesem Browser oder unter dieser Adresse nicht verfügbar.',
            added: 'Gespeichert. Du bist jetzt mit deinem zweiten Faktor angemeldet.',
            removedOk: 'Entfernt.',
            confirmRemove: 'Diesen zweiten Faktor entfernen?',
            generic: 'Etwas ist schiefgelaufen. Bitte erneut versuchen.',
            adminHint: 'Admin-Rechte gibt es nur nach Anmeldung mit zweitem Faktor.',
            forgotTitle: 'Passwort vergessen',
            forgotLead: 'Gib dein Callsign oder deine E-Mail ein. Wenn es das Konto gibt, schicken wir einen Link zum Zurücksetzen an seine E-Mail-Adresse.',
            forgotField: 'Callsign oder E-Mail',
            forgotSend: 'Link senden',
            forgotSent: 'Falls es dieses Konto gibt, ist die E-Mail unterwegs. Schau auch im Spam-Ordner nach.',
            emailTitle: 'E-Mail ändern',
            emailLead: 'Wir schicken einen Bestätigungslink an die neue Adresse. Die Änderung gilt, sobald du ihn öffnest; bis dahin bleibt deine bisherige Adresse aktiv.',
            emailCurrent: 'Aktuelle E-Mail',
            emailNew: 'Neue E-Mail',
            emailSend: 'Bestätigungslink senden',
            emailSent: 'Bestätigungslink an {email} gesendet. Öffne ihn, um die Änderung abzuschließen, und melde dich danach neu an.',
            emailInvalid: 'Bitte eine gültige E-Mail-Adresse eingeben.',
            emailSame: 'Das ist bereits deine E-Mail-Adresse.',
            emailInUse: 'Diese E-Mail-Adresse wird bereits von einem anderen Konto verwendet.',
            emailRecent: 'Aus Sicherheitsgründen: bitte ab- und wieder anmelden (mit zweitem Faktor) und die E-Mail dann innerhalb von 5 Minuten ändern.',
        },
    };

    let auth = null, functions = null, langFn = () => 'en';
    const t = key => (TEXT[langFn()] || TEXT.en)[key] || TEXT.en[key] || key;
    const call = (name, data) => functions.httpsCallable(name)(data || {}).then(r => r.data);
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const passkeysSupported = () => typeof SimpleWebAuthnBrowser !== 'undefined' && SimpleWebAuthnBrowser.browserSupportsWebAuthn();

    const BTN = 'inline-flex items-center justify-center gap-2 px-5 py-3 uppercase tracking-widest text-xs font-semibold transition-colors';
    const BTN_PRIMARY = BTN + ' bg-[#06b6d4] text-[#020617] hover:bg-[#22d3ee]';
    const BTN_SECONDARY = BTN + ' border border-[#64748b] text-white hover:border-[#06b6d4] hover:bg-[#06b6d4]/10';
    const INPUT = 'w-full px-4 py-3 rounded text-sm bg-[#06b6d4]/5 border border-[#64748b] text-[#e2e8f0] focus:outline-none focus:border-[#06b6d4] focus:ring-2 focus:ring-[#06b6d4]/20';
    const MONO = "font-family:'Share Tech Mono',ui-monospace,monospace";

    // ─── modal shell ───
    function openModal(title, onClose) {
        const wrap = document.createElement('div');
        wrap.className = 'fixed inset-0 z-[200] bg-black/85 backdrop-blur-md flex items-start sm:items-center justify-center p-4 overflow-y-auto';
        wrap.innerHTML = `
            <div role="dialog" aria-modal="true" class="w-full max-w-md bg-[#020617] border border-[#1e293b] my-8">
                <div class="flex items-center justify-between px-6 py-4 border-b border-[#1e293b] bg-[#0f172a]/60">
                    <span class="flex items-center gap-3 text-xs uppercase tracking-widest text-[#06b6d4]" style="${MONO}"><i class="ph ph-shield-check text-xl"></i>${esc(title)}</span>
                    <button data-x class="text-[#94a3b8] hover:text-[#06b6d4] flex items-center gap-1 text-xs uppercase tracking-widest"><i class="ph ph-x text-lg"></i>${esc(t('close'))}</button>
                </div>
                <div data-body class="p-6 space-y-5 text-[#e2e8f0]"></div>
            </div>`;
        document.body.appendChild(wrap);
        const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); if (onClose) onClose(); };
        const onKey = e => { if (e.key === 'Escape') close(); };
        document.addEventListener('keydown', onKey);
        wrap.querySelector('[data-x]').addEventListener('click', close);
        wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(); });
        return { body: wrap.querySelector('[data-body]'), close };
    }
    function message(el, text, ok) {
        el.textContent = text || '';
        el.className = 'text-xs uppercase tracking-wider text-center ' + (ok ? 'text-[#6fbf73]' : 'text-[#fb7185]');
        el.style.cssText = MONO;
    }
    function errText(e) {
        const m = (e && e.message) || '';
        if (/wrong-code/.test(m)) return t('wrongCode');
        if (/too-many/.test(m)) return t('tooMany');
        if (/expired/.test(m)) return t('expired');
        if (/second-factor-required/.test(m)) return t('needStrong');
        if (/passkey-origin/.test(m)) return t('passkeyUnsupported');
        return t('generic');
    }

    // ─── SIGN-IN ───
    async function signIn(identifier, password) {
        let res;
        try {
            res = await call('beginSignIn', { identifier, password });
        } catch (e) {
            throw Object.assign(new Error('invalid'), { code: 'invalid' });
        }
        if (!res.ticket) {
            await auth.signInWithEmailAndPassword(res.email, password);
            return;
        }
        const token = await promptSecondFactor(res);
        await auth.signInWithCustomToken(token);
    }

    function promptSecondFactor(res) {
        return new Promise((resolve, reject) => {
            let settled = false;
            const m = openModal(t('verifyTitle'), () => { if (!settled) { settled = true; reject(Object.assign(new Error('cancelled'), { code: 'cancelled' })); } });
            const done = token => { settled = true; m.close(); resolve(token); };
            const canPasskey = res.passkeyOptions && passkeysSupported();
            const hasTotp = res.methods.includes('totp');
            m.body.innerHTML = `
                <p class="text-[#94a3b8] text-sm leading-relaxed">${esc(t('verifyLead'))}</p>
                ${canPasskey ? `<button data-pk class="${BTN_PRIMARY} w-full"><i class="ph ph-fingerprint text-lg"></i>${esc(t('usePasskey'))}</button>` : ''}
                ${hasTotp ? `
                    ${canPasskey ? `<p class="text-center text-xs text-[#94a3b8]">${esc(t('orCode'))}</p>` : ''}
                    <form data-totp class="space-y-3">
                        <label class="block text-xs uppercase tracking-widest text-[#94a3b8]" style="${MONO}">${esc(t('code'))}</label>
                        <input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" class="${INPUT} text-center text-xl tracking-[0.5em]" style="${MONO}" placeholder="••••••">
                        <button type="submit" class="${canPasskey ? BTN_SECONDARY : BTN_PRIMARY} w-full">${esc(t('confirm'))}</button>
                    </form>` : ''}
                <p data-msg role="status" aria-live="polite"></p>`;
            const msg = m.body.querySelector('[data-msg]');
            const pk = m.body.querySelector('[data-pk]');
            if (pk) pk.addEventListener('click', async () => {
                pk.disabled = true;
                try {
                    const assertion = await SimpleWebAuthnBrowser.startAuthentication({ optionsJSON: res.passkeyOptions });
                    const r = await call('finishSignIn', { ticket: res.ticket, passkey: assertion });
                    done(r.token);
                } catch (e) {
                    message(msg, /expired/.test(e.message || '') ? t('expired') : t('passkeyFailed'));
                    pk.disabled = false;
                }
            });
            const form = m.body.querySelector('[data-totp]');
            if (form) form.addEventListener('submit', async e => {
                e.preventDefault();
                try {
                    const r = await call('finishSignIn', { ticket: res.ticket, totp: form.code.value.replace(/\s/g, '') });
                    done(r.token);
                } catch (err) {
                    message(msg, errText(err));
                    form.code.select();
                }
            });
            const first = m.body.querySelector('[data-pk]') || m.body.querySelector('input');
            if (first) first.focus();
        });
    }

    // ─── SECURITY SETTINGS ───
    function openSecurity() {
        const m = openModal(t('securityTitle'));
        let status = null;

        async function load() {
            m.body.innerHTML = `<p class="text-center text-xs uppercase tracking-widest text-[#06b6d4]" style="${MONO}">…</p>`;
            try { status = await call('mfaStatus'); render(); }
            catch (e) { m.body.innerHTML = `<p class="text-[#fb7185] text-sm">${esc(t('generic'))}</p>`; }
        }

        function render(note, ok) {
            const active = status.totp || status.passkeys.length > 0;
            m.body.innerHTML = `
                <p class="text-[#94a3b8] text-sm leading-relaxed">${esc(t('securityLead'))}</p>
                <p class="flex items-center gap-2 text-xs uppercase tracking-widest ${active ? 'text-[#6fbf73]' : 'text-[#f9a825]'}" style="${MONO}">
                    <span class="w-2 h-2 rounded-full ${active ? 'bg-[#6fbf73]' : 'bg-[#f9a825]'}"></span>${esc(active ? t('statusOn') : t('statusOff'))}
                </p>
                <section class="border-t border-[#1e293b] pt-5 space-y-3">
                    <h4 class="text-white text-sm uppercase tracking-widest flex items-center gap-2"><i class="ph ph-fingerprint text-[#06b6d4]"></i>${esc(t('passkeys'))}</h4>
                    ${status.passkeys.length ? `<ul class="space-y-2">${status.passkeys.map(p => `
                        <li class="flex items-center justify-between gap-3 px-3 py-2 border border-[#1e293b] bg-[#0f172a]/60">
                            <span class="min-w-0"><span class="block truncate">${esc(p.name)}</span>
                            ${p.createdAt ? `<span class="text-xs text-[#94a3b8]" style="${MONO}">${esc(new Date(p.createdAt).toLocaleDateString(langFn() === 'de' ? 'de-DE' : 'en-GB'))}</span>` : ''}</span>
                            <button data-rm-pk="${esc(p.id)}" class="text-xs uppercase tracking-widest text-[#94a3b8] hover:text-[#fb7185]">${esc(t('remove'))}</button>
                        </li>`).join('')}</ul>` : `<p class="text-sm text-[#94a3b8]">${esc(t('noPasskeys'))}</p>`}
                    ${passkeysSupported() ? `
                    <form data-add-pk class="flex flex-col sm:flex-row gap-2">
                        <input name="name" maxlength="60" class="${INPUT}" style="${MONO}" placeholder="${esc(t('passkeyName'))}">
                        <button type="submit" class="${BTN_PRIMARY} shrink-0"><i class="ph ph-plus text-lg"></i>${esc(t('addPasskey'))}</button>
                    </form>` : `<p class="text-xs text-[#94a3b8]">${esc(t('passkeyUnsupported'))}</p>`}
                </section>
                <section class="border-t border-[#1e293b] pt-5 space-y-3">
                    <h4 class="text-white text-sm uppercase tracking-widest flex items-center justify-between gap-2">
                        <span class="flex items-center gap-2"><i class="ph ph-device-mobile text-[#06b6d4]"></i>${esc(t('app'))}</span>
                        <span class="text-xs ${status.totp ? 'text-[#6fbf73]' : 'text-[#94a3b8]'}" style="${MONO}">${esc(status.totp ? t('appOn') : t('appOff'))}</span>
                    </h4>
                    <div data-totp-area>
                        ${status.totp
                            ? `<button data-rm-totp class="${BTN_SECONDARY} w-full">${esc(t('remove'))}</button>`
                            : `<button data-setup-totp class="${BTN_SECONDARY} w-full"><i class="ph ph-qr-code text-lg"></i>${esc(t('setupApp'))}</button>`}
                    </div>
                </section>
                <p data-msg role="status" aria-live="polite"></p>`;
            const msg = m.body.querySelector('[data-msg]');
            if (note) message(msg, note, ok);
            bind(msg);
        }

        async function adopt(r, msg) {
            if (r && r.token) await auth.signInWithCustomToken(r.token);
            status = await call('mfaStatus');
            render(t('added'), true);
        }

        function bind(msg) {
            const add = m.body.querySelector('[data-add-pk]');
            if (add) add.addEventListener('submit', async e => {
                e.preventDefault();
                const btn = add.querySelector('button'); btn.disabled = true;
                try {
                    const start = await call('passkeyRegisterStart');
                    const att = await SimpleWebAuthnBrowser.startRegistration({ optionsJSON: start.options });
                    await adopt(await call('passkeyRegisterFinish', { ticket: start.ticket, response: att, name: add.name.value }), msg);
                } catch (err) {
                    message(msg, err && err.name === 'NotAllowedError' ? t('passkeyFailed') : errText(err));
                    btn.disabled = false;
                }
            });
            m.body.querySelectorAll('[data-rm-pk]').forEach(b => b.addEventListener('click', async () => {
                if (!confirm(t('confirmRemove'))) return;
                try { await call('passkeyRemove', { id: b.dataset.rmPk }); status = await call('mfaStatus'); render(t('removedOk'), true); }
                catch (err) { message(msg, errText(err)); }
            }));
            const rmTotp = m.body.querySelector('[data-rm-totp]');
            if (rmTotp) rmTotp.addEventListener('click', async () => {
                if (!confirm(t('confirmRemove'))) return;
                try { await call('totpDisable'); status = await call('mfaStatus'); render(t('removedOk'), true); }
                catch (err) { message(msg, errText(err)); }
            });
            const setup = m.body.querySelector('[data-setup-totp]');
            if (setup) setup.addEventListener('click', async () => {
                setup.disabled = true;
                try {
                    const s = await call('totpEnrollStart');
                    let qrSvg = '';
                    if (typeof qrcode !== 'undefined') { const q = qrcode(0, 'M'); q.addData(s.uri); q.make(); qrSvg = q.createSvgTag({ cellSize: 5, margin: 3, scalable: true }); }
                    const area = m.body.querySelector('[data-totp-area]');
                    area.innerHTML = `
                        <p class="text-sm text-[#94a3b8] leading-relaxed mb-3">${esc(t('scan'))}</p>
                        ${qrSvg ? `<div class="bg-white p-2 w-48 h-48 mx-auto mb-3">${qrSvg}</div>` : ''}
                        <p class="text-xs text-[#94a3b8] mb-1">${esc(t('manual'))}</p>
                        <p class="break-all text-[#06b6d4] text-sm mb-4 select-all" style="${MONO}">${esc(s.secret.replace(/(.{4})/g, '$1 ').trim())}</p>
                        <form data-finish-totp class="flex gap-2">
                            <input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" class="${INPUT} text-center tracking-[0.4em]" style="${MONO}" placeholder="••••••">
                            <button type="submit" class="${BTN_PRIMARY} shrink-0">${esc(t('activate'))}</button>
                        </form>`;
                    const f = area.querySelector('[data-finish-totp]');
                    f.code.focus();
                    f.addEventListener('submit', async e => {
                        e.preventDefault();
                        try { await adopt(await call('totpEnrollFinish', { code: f.code.value.replace(/\s/g, '') }), msg); }
                        catch (err) { message(msg, errText(err)); f.code.select(); }
                    });
                } catch (err) {
                    message(msg, errText(err));
                    setup.disabled = false;
                }
            });
        }

        load();
    }


    // ─── PASSWORD RESET ───
    function openPasswordReset(prefill) {
        const m = openModal(t('forgotTitle'));
        m.body.innerHTML = `
            <p class="text-[#94a3b8] text-sm leading-relaxed">${esc(t('forgotLead'))}</p>
            <form data-reset class="space-y-3">
                <label class="block text-xs uppercase tracking-widest text-[#94a3b8]" style="${MONO}">${esc(t('forgotField'))}</label>
                <input name="id" autocomplete="username" class="${INPUT}" style="${MONO}" value="${esc(prefill || '')}">
                <button type="submit" class="${BTN_PRIMARY} w-full"><i class="ph ph-envelope-simple text-lg"></i>${esc(t('forgotSend'))}</button>
            </form>
            <p data-msg role="status" aria-live="polite"></p>`;
        const form = m.body.querySelector('[data-reset]'), msg = m.body.querySelector('[data-msg]');
        form.id.focus();
        form.addEventListener('submit', async e => {
            e.preventDefault();
            const id = form.id.value.trim();
            if (!id) { form.id.focus(); return; }
            const btn = form.querySelector('button'); btn.disabled = true;
            try { await call('requestPasswordReset', { identifier: id }); } catch (_) { /* same message either way */ }
            message(msg, t('forgotSent'), true);
        });
    }

    // ─── CHANGE EMAIL ───
    // Firebase sends a link to the new address; the change happens when it is opened.
    async function changeEmail(newEmail) {
        const user = auth.currentUser;
        const email = String(newEmail || '').trim();
        if (!user) throw Object.assign(new Error('signed-out'), { code: 'signed-out' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error(t('emailInvalid')), { code: 'invalid' });
        if (user.email && user.email.toLowerCase() === email.toLowerCase()) throw Object.assign(new Error(t('emailSame')), { code: 'same' });
        try {
            await user.verifyBeforeUpdateEmail(email);
        } catch (e) {
            const code = (e && e.code) || '';
            if (/requires-recent-login/.test(code)) throw Object.assign(new Error(t('emailRecent')), { code: 'recent' });
            if (/email-already-in-use/.test(code)) throw Object.assign(new Error(t('emailInUse')), { code: 'in-use' });
            if (/invalid-email/.test(code)) throw Object.assign(new Error(t('emailInvalid')), { code: 'invalid' });
            throw Object.assign(new Error(t('generic')), { code: 'generic' });
        }
        return t('emailSent').replace('{email}', email);
    }

    function openEmailChange() {
        const user = auth && auth.currentUser;
        if (!user) return;
        const m = openModal(t('emailTitle'));
        m.body.innerHTML = `
            <p class="text-[#94a3b8] text-sm leading-relaxed">${esc(t('emailLead'))}</p>
            <div>
                <p class="text-xs uppercase tracking-widest text-[#94a3b8] mb-1" style="${MONO}">${esc(t('emailCurrent'))}</p>
                <p class="text-white break-all" style="${MONO}">${esc(user.email || '—')}</p>
            </div>
            <form data-email class="space-y-3">
                <label class="block text-xs uppercase tracking-widest text-[#94a3b8]" style="${MONO}">${esc(t('emailNew'))}</label>
                <input name="email" type="email" autocomplete="email" class="${INPUT}" style="${MONO}">
                <button type="submit" class="${BTN_PRIMARY} w-full"><i class="ph ph-envelope-simple text-lg"></i>${esc(t('emailSend'))}</button>
            </form>
            <p data-msg role="status" aria-live="polite"></p>`;
        const form = m.body.querySelector('[data-email]'), msg = m.body.querySelector('[data-msg]');
        form.email.focus();
        form.addEventListener('submit', async e => {
            e.preventDefault();
            const btn = form.querySelector('button'); btn.disabled = true;
            try { message(msg, await changeEmail(form.email.value), true); }
            catch (err) { message(msg, err.message || t('generic')); btn.disabled = false; }
        });
    }

    // ─── ADMIN ───
    // Admin = account with the custom claim admin:true (or, as before, an operator
    // email) AND signed in with a second factor. The security rules decide; this
    // only steers what the pages show.
    const ADMIN_EMAILS = ['exinia@fraustrohbach.de', 'katadvaya@fraustrohbach.de'];
    async function isAdmin(user) {
        user = user || (auth && auth.currentUser);
        if (!user) return false;
        try {
            const r = await user.getIdTokenResult();
            const factor = ['passkey', 'totp'].includes(r.claims.secondFactor);
            const flagged = r.claims.admin === true || (!!user.email && ADMIN_EMAILS.includes(user.email.toLowerCase()));
            return factor && flagged;
        } catch (_) { return false; }
    }

    async function secondFactor() {
        const user = auth && auth.currentUser;
        if (!user) return null;
        const r = await user.getIdTokenResult();
        return r.claims.secondFactor || null;
    }

    window.ExiniaAuth = {
        init(opts) { auth = opts.auth; functions = opts.functions; if (opts.lang) langFn = opts.lang; },
        signIn, openSecurity, secondFactor, text: t,
        openPasswordReset, openEmailChange, changeEmail, isAdmin,
    };
})();
