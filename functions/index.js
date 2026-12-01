/**
 * Firebase Cloud Functions
 *
 * The Instagram scraper was removed to comply with platform Terms of Service
 * and eliminate legal/account-ban risks. If you need Instagram content in blog
 * posts, copy the image URL and caption manually into the compose form.
 *
 * Callsign login: `nicknames/{callsign}` only stores `{ uid }` and is readable
 * only by its owner. These functions resolve a callsign server-side so that no
 * email address is ever exposed to other visitors.
 */

const functions = require('firebase-functions');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

// Public web API key of this Firebase project (the same one shipped in the
// site's JS). Used only to verify a password via the Identity Toolkit API.
const WEB_API_KEY = process.env.WEB_API_KEY || 'AIzaSyCzS5TxVpbnxOruWWIVpxnz9SPQ1uZ0B2w';
// Sent as Referer in case the API key is restricted to the website's domain.
const SITE_ORIGIN = 'https://fraustrohbach.de/';

// Operator accounts that may not have a `nicknames` doc.
const OPERATOR_ALIASES = {
  exinia: 'exinia@fraustrohbach.de',
  katadvaya: 'katadvaya@fraustrohbach.de',
};

function normalizeCallsign(value) {
  const callsign = String(value || '').trim().toLowerCase();
  if (!/^[^/\s]{1,64}$/.test(callsign) || callsign === '.' || callsign === '..') {
    throw new HttpsError('invalid-argument', 'Invalid callsign.');
  }
  return callsign;
}

async function emailForCallsign(callsign) {
  if (OPERATOR_ALIASES[callsign]) return OPERATOR_ALIASES[callsign];
  const snap = await db.collection('nicknames').doc(callsign).get();
  if (!snap.exists || !snap.data().uid) return null;
  try {
    const user = await admin.auth().getUser(snap.data().uid);
    return user.email || null;
  } catch (_) {
    return null;
  }
}

// Placeholder: returns a graceful error if anything still calls the old endpoint.
exports.scrapeInstagram = functions.https.onCall(() => {
  throw new functions.https.HttpsError(
    'unimplemented',
    'Instagram auto-import has been disabled. Please paste image URLs and captions manually.'
  );
});

/**
 * resolveCallsign({ callsign, password }) → { email }
 * Returns the account email only after the password has been verified, so the
 * caller learns nothing they could not already sign in with.
 */
exports.resolveCallsign = onCall(async (request) => {
  const data = request.data || {};
  const callsign = normalizeCallsign(data.callsign);
  const password = String(data.password || '');
  const denied = new HttpsError('permission-denied', 'Invalid credentials.');
  if (!password || password.length > 256) throw denied;

  const email = await emailForCallsign(callsign);
  if (!email) throw denied;

  // The Functions emulator sets FIREBASE_AUTH_EMULATOR_HOST when the Auth emulator runs.
  const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST
    ? `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com`
    : 'https://identitytoolkit.googleapis.com';
  const res = await fetch(
    `${authHost}/v1/accounts:signInWithPassword?key=${WEB_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: SITE_ORIGIN },
      body: JSON.stringify({ email, password, returnSecureToken: false }),
    }
  );
  if (!res.ok) throw denied;
  return { email };
});

/** checkCallsign({ callsign }) → { available } — nothing else is returned. */
exports.checkCallsign = onCall(async (request) => {
  const callsign = normalizeCallsign((request.data || {}).callsign);
  if (OPERATOR_ALIASES[callsign]) return { available: false };
  const snap = await db.collection('nicknames').doc(callsign).get();
  const ownUid = request.auth && request.auth.uid;
  return { available: !snap.exists || Boolean(ownUid && snap.data().uid === ownUid) };
});
