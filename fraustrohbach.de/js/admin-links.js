// Menu entries marked data-admin-only stay hidden unless an admin is signed in
// with a second factor (same check as the security rules). This only hides the
// link: the admin apps themselves are delivered by the adminApp Cloud Function,
// which checks the same thing on the server.
(function () {
    var ADMIN_EMAILS = ['exinia@fraustrohbach.de', 'katadvaya@fraustrohbach.de'];
    var FACTORS = ['passkey', 'totp'];

    function show(on) {
        document.querySelectorAll('[data-admin-only]').forEach(function (el) { el.style.display = on ? '' : 'none'; });
    }

    function watch() {
        if (!window.firebase || !firebase.apps || !firebase.apps.length) return false;
        firebase.auth().onIdTokenChanged(function (user) {
            if (!user) { show(false); return; }
            user.getIdTokenResult().then(function (r) {
                var c = r.claims || {}, email = String(c.email || user.email || '').toLowerCase();
                show(FACTORS.indexOf(c.secondFactor) >= 0 && (c.admin === true || ADMIN_EMAILS.indexOf(email) >= 0));
            }).catch(function () { show(false); });
        });
        return true;
    }

    show(false);
    if (!watch()) window.addEventListener('load', watch);
})();
