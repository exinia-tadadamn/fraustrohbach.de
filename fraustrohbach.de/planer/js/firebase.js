// ─── FIREBASE INIT ───
// Same Firebase project as fraustrohbach.de, so the website account works here too.
const firebaseConfig = {
    apiKey: "AIzaSyCzS5TxVpbnxOruWWIVpxnz9SPQ1uZ0B2w",
    authDomain: "website-7c871.firebaseapp.com",
    projectId: "website-7c871",
    storageBucket: "website-7c871.firebasestorage.app",
    messagingSenderId: "371207772629",
    appId: "1:371207772629:web:b1b7782d37df9b72a3055c",
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const functions = firebase.functions();

// Local development against the Firebase emulators: open the app on localhost
// with ?emulator (remembered for the tab session).
(function connectEmulators() {
    const local = ['localhost', '127.0.0.1'].includes(location.hostname);
    let wanted = false;
    try {
        if (new URLSearchParams(location.search).has('emulator')) sessionStorage.setItem('gp_emulator', '1');
        wanted = sessionStorage.getItem('gp_emulator') === '1';
    } catch (_) { /* ignore */ }
    if (local && wanted) {
        auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true });
        db.useEmulator('127.0.0.1', 8080);
        functions.useEmulator('127.0.0.1', 5001);
    }
})();
