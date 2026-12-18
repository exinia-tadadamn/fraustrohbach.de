/**
 * Firebase Cloud Functions
 *
 * The Instagram scraper was removed to comply with platform Terms of Service
 * and eliminate legal/account-ban risks (its unused placeholder is gone too).
 *
 * Sign-in and second factor (used by the website and the Gegenwartsplaner):
 *  - `nicknames/{callsign}` only stores `{ uid }` and is readable only by its
 *    owner; callsigns are resolved here, so no email is ever exposed.
 *  - Second factors (passkey and authenticator app / TOTP) are verified here.
 *    A successful second factor signs the user in with a custom token that
 *    carries the claim `secondFactor: 'passkey' | 'totp'`; the security rules
 *    require that claim for admins and for every account that has a factor.
 *
 * Server-only collections (clients have no access, see firestore.rules):
 *   mfa/{uid}             { passkey: bool, totp: bool }  — read by the rules
 *   mfaSecrets/{uid}      { totpSecret, totpPending, totpLastStep }
 *   passkeys/{credId}     { uid, publicKey, counter, transports, name, createdAt }
 *   mfaTickets/{ticket}   short-lived sign-in / enrollment challenges
 */

const crypto = require('crypto');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require('@simplewebauthn/server');

admin.initializeApp();
const db = admin.firestore();
const { FieldValue } = require('firebase-admin/firestore');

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

// Pages allowed to use passkeys. The passkey's relying party is the hostname.
const PASSKEY_ORIGINS = [
  'https://fraustrohbach.de',
  'https://www.fraustrohbach.de',
  'https://website-7c871.web.app',
  'https://website-7c871.firebaseapp.com',
];
const IS_EMULATOR = process.env.FUNCTIONS_EMULATOR === 'true';
if (IS_EMULATOR) PASSKEY_ORIGINS.push('http://localhost:5173', 'http://localhost:5000');

// Callable from the website: anyone may invoke (each function checks password,
// sign-in or ownership itself). Set explicitly so every deploy re-applies it.
const PUBLIC = { invoker: 'public' };

const RP_NAME = 'EXINIA.';
const TICKET_TTL_MS = 5 * 60 * 1000;
const MAX_TOTP_ATTEMPTS = 5;
const FACTORS = ['passkey', 'totp'];

const denied = () => new HttpsError('permission-denied', 'Invalid credentials.');

// ─── HELPERS ───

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

async function emailForIdentifier(identifier) {
  const id = String(identifier || '').trim();
  if (id.includes('@')) return id.length <= 320 ? id : null;
  return emailForCallsign(normalizeCallsign(id));
}

/** True if the password is correct (also for accounts with Firebase-native MFA). */
async function passwordIsValid(email, password) {
  // The Functions emulator sets FIREBASE_AUTH_EMULATOR_HOST when the Auth emulator runs.
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST
    ? `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com`
    : 'https://identitytoolkit.googleapis.com';
  const res = await fetch(`${host}/v1/accounts:signInWithPassword?key=${WEB_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: SITE_ORIGIN },
    body: JSON.stringify({ email, password, returnSecureToken: false }),
  });
  return res.ok;
}

async function factorsOf(uid) {
  const snap = await db.collection('mfa').doc(uid).get();
  const d = snap.exists ? snap.data() : {};
  return { passkey: d.passkey === true, totp: d.totp === true };
}

async function writeFactors(uid, factors) {
  const ref = db.collection('mfa').doc(uid);
  if (factors.passkey || factors.totp) await ref.set({ passkey: !!factors.passkey, totp: !!factors.totp });
  else await ref.delete();
}

function requireAuth(request) {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Please sign in.');
  return request.auth.uid;
}

/**
 * Changing factors requires a session that was itself confirmed with a second
 * factor — unless the account has none yet. So a stolen password alone can
 * neither add nor remove a factor.
 */
async function requireStrongSession(request) {
  const uid = requireAuth(request);
  const factors = await factorsOf(uid);
  if ((factors.passkey || factors.totp) && !FACTORS.includes(request.auth.token.secondFactor)) {
    throw new HttpsError('failed-precondition', 'second-factor-required');
  }
  return { uid, factors };
}

function passkeyContext(request) {
  const origin = request.rawRequest && request.rawRequest.headers && request.rawRequest.headers.origin;
  if (!origin || !PASSKEY_ORIGINS.includes(origin)) {
    throw new HttpsError('failed-precondition', 'passkey-origin');
  }
  return { origin, rpID: new URL(origin).hostname };
}

async function newTicket(data) {
  const id = crypto.randomBytes(24).toString('hex');
  await db.collection('mfaTickets').doc(id).set({ ...data, attempts: 0, expiresAt: Date.now() + TICKET_TTL_MS });
  return id;
}

async function readTicket(id, purpose) {
  if (!/^[a-f0-9]{48}$/.test(String(id || ''))) throw denied();
  const ref = db.collection('mfaTickets').doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('deadline-exceeded', 'expired');
  const t = snap.data();
  if (t.purpose !== purpose || t.expiresAt < Date.now()) {
    await ref.delete();
    throw new HttpsError('deadline-exceeded', 'expired');
  }
  return { ref, ticket: t };
}

async function signInToken(uid, factor) {
  return admin.auth().createCustomToken(uid, { secondFactor: factor });
}

// ─── TOTP (RFC 6238, SHA-1, 6 digits, 30 s) ───

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(buf) {
  let bits = 0, value = 0, out = '';
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}
function base32Decode(str) {
  let bits = 0, value = 0;
  const out = [];
  for (const ch of str.replace(/=+$/, '').toUpperCase()) {
    const idx = B32.indexOf(ch);
    if (idx < 0) continue;
    value = (value << 5) | idx; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}
function totpAt(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const o = h[h.length - 1] & 15;
  const code = (h.readUInt32BE(o) & 0x7fffffff) % 1e6;
  return String(code).padStart(6, '0');
}
/** Returns the matching time step (±1 for clock drift) or null. */
function matchTotp(secret, code, lastStep) {
  const c = String(code || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(c)) return null;
  const now = Math.floor(Date.now() / 30000);
  for (const step of [now - 1, now, now + 1]) {
    if (lastStep && step <= lastStep) continue; // no code reuse
    const expected = totpAt(secret, step);
    if (crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(c))) return step;
  }
  return null;
}

// ─── LEGACY / CALLSIGN ───

/** resolveCallsign({ callsign, password }) → { email } — kept for older pages. */
exports.resolveCallsign = onCall(PUBLIC, async (request) => {
  const data = request.data || {};
  const callsign = normalizeCallsign(data.callsign);
  const password = String(data.password || '');
  if (!password || password.length > 256) throw denied();
  const email = await emailForCallsign(callsign);
  if (!email || !(await passwordIsValid(email, password))) throw denied();
  return { email };
});

/** checkCallsign({ callsign }) → { available } — nothing else is returned. */
exports.checkCallsign = onCall(PUBLIC, async (request) => {
  const callsign = normalizeCallsign((request.data || {}).callsign);
  if (OPERATOR_ALIASES[callsign]) return { available: false };
  const snap = await db.collection('nicknames').doc(callsign).get();
  const ownUid = request.auth && request.auth.uid;
  return { available: !snap.exists || Boolean(ownUid && snap.data().uid === ownUid) };
});

// ─── SIGN-IN WITH SECOND FACTOR ───

/**
 * beginSignIn({ identifier, password })
 *  → { email }                                   no second factor: sign in with password
 *  → { email, ticket, methods, passkeyOptions? } finish with finishSignIn
 * The email is only returned once the password has been verified.
 */
exports.beginSignIn = onCall(PUBLIC, async (request) => {
  const data = request.data || {};
  const password = String(data.password || '');
  if (!password || password.length > 256) throw denied();
  const email = await emailForIdentifier(data.identifier);
  if (!email || !(await passwordIsValid(email, password))) throw denied();

  const user = await admin.auth().getUserByEmail(email);
  const factors = await factorsOf(user.uid);
  if (!factors.passkey && !factors.totp) return { email };

  const methods = FACTORS.filter(f => factors[f]);
  const ticketData = { purpose: 'signin', uid: user.uid };
  let passkeyOptions = null;
  if (factors.passkey) {
    try {
      const { rpID } = passkeyContext(request);
      const keys = await db.collection('passkeys').where('uid', '==', user.uid).get();
      passkeyOptions = await generateAuthenticationOptions({
        rpID,
        userVerification: 'preferred',
        allowCredentials: keys.docs.map(d => ({ id: d.id, transports: d.data().transports || undefined })),
      });
      ticketData.challenge = passkeyOptions.challenge;
    } catch (_) {
      passkeyOptions = null; // e.g. an origin without passkey support: offer TOTP only
    }
  }
  const ticket = await newTicket(ticketData);
  return { email, ticket, methods, passkeyOptions };
});

/** finishSignIn({ ticket, passkey? | totp? }) → { token } (custom token with secondFactor claim) */
exports.finishSignIn = onCall(PUBLIC, async (request) => {
  const data = request.data || {};
  const { ref, ticket } = await readTicket(data.ticket, 'signin');
  const uid = ticket.uid;

  if (data.passkey) {
    if (!ticket.challenge) throw denied();
    const { origin, rpID } = passkeyContext(request);
    const credId = String(data.passkey.id || '');
    const keySnap = credId && credId.length < 1024 ? await db.collection('passkeys').doc(credId).get() : null;
    if (!keySnap || !keySnap.exists || keySnap.data().uid !== uid) throw denied();
    const key = keySnap.data();
    let result;
    try {
      result = await verifyAuthenticationResponse({
        response: data.passkey,
        expectedChallenge: ticket.challenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        credential: {
          id: credId,
          publicKey: Buffer.from(key.publicKey, 'base64url'),
          counter: key.counter || 0,
          transports: key.transports || undefined,
        },
      });
    } catch (_) {
      throw denied();
    }
    if (!result.verified) throw denied();
    await ref.delete();
    await keySnap.ref.update({ counter: result.authenticationInfo.newCounter, lastUsedAt: FieldValue.serverTimestamp() });
    return { token: await signInToken(uid, 'passkey') };
  }

  if (data.totp !== undefined) {
    if (ticket.attempts >= MAX_TOTP_ATTEMPTS) { await ref.delete(); throw new HttpsError('resource-exhausted', 'too-many-attempts'); }
    await ref.update({ attempts: FieldValue.increment(1) });
    const secretRef = db.collection('mfaSecrets').doc(uid);
    const s = (await secretRef.get()).data() || {};
    if (!s.totpSecret) throw denied();
    const step = matchTotp(s.totpSecret, data.totp, s.totpLastStep);
    if (step === null) throw new HttpsError('permission-denied', 'wrong-code');
    await secretRef.update({ totpLastStep: step });
    await ref.delete();
    return { token: await signInToken(uid, 'totp') };
  }

  throw new HttpsError('invalid-argument', 'No second factor given.');
});

// ─── MANAGE FACTORS (profile → "Set up second factor") ───

exports.mfaStatus = onCall(PUBLIC, async (request) => {
  const uid = requireAuth(request);
  const factors = await factorsOf(uid);
  const keys = await db.collection('passkeys').where('uid', '==', uid).get();
  return {
    totp: factors.totp,
    passkeys: keys.docs.map(d => ({
      id: d.id,
      name: d.data().name || 'Passkey',
      createdAt: d.data().createdAt ? d.data().createdAt.toMillis() : null,
    })),
    secondFactor: request.auth.token.secondFactor || null,
  };
});

exports.passkeyRegisterStart = onCall(PUBLIC, async (request) => {
  const { uid } = await requireStrongSession(request);
  const { rpID } = passkeyContext(request);
  const user = await admin.auth().getUser(uid);
  const keys = await db.collection('passkeys').where('uid', '==', uid).get();
  if (keys.size >= 10) throw new HttpsError('resource-exhausted', 'too-many-passkeys');
  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID,
    userName: user.email || user.displayName || uid,
    userDisplayName: user.displayName || user.email || 'Operator',
    userID: Buffer.from(uid, 'utf8'),
    attestationType: 'none',
    excludeCredentials: keys.docs.map(d => ({ id: d.id, transports: d.data().transports || undefined })),
    authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
  });
  const ticket = await newTicket({ purpose: 'passkey-register', uid, challenge: options.challenge });
  return { ticket, options };
});

exports.passkeyRegisterFinish = onCall(PUBLIC, async (request) => {
  const { uid, factors } = await requireStrongSession(request);
  const data = request.data || {};
  const { ref, ticket } = await readTicket(data.ticket, 'passkey-register');
  if (ticket.uid !== uid) throw denied();
  const { origin, rpID } = passkeyContext(request);
  let result;
  try {
    result = await verifyRegistrationResponse({
      response: data.response,
      expectedChallenge: ticket.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });
  } catch (e) {
    throw new HttpsError('invalid-argument', 'passkey-invalid');
  }
  await ref.delete();
  if (!result.verified || !result.registrationInfo) throw new HttpsError('invalid-argument', 'passkey-invalid');
  const cred = result.registrationInfo.credential;
  const name = String(data.name || '').trim().slice(0, 60) || 'Passkey';
  await db.collection('passkeys').doc(cred.id).set({
    uid,
    publicKey: Buffer.from(cred.publicKey).toString('base64url'),
    counter: cred.counter || 0,
    transports: cred.transports || [],
    name,
    createdAt: FieldValue.serverTimestamp(),
  });
  await writeFactors(uid, { ...factors, passkey: true });
  // Upgrade the current session so the user is not locked out by the rules.
  return { token: await signInToken(uid, 'passkey') };
});

exports.passkeyRemove = onCall(PUBLIC, async (request) => {
  const { uid, factors } = await requireStrongSession(request);
  const id = String((request.data || {}).id || '');
  const snap = id && id.length < 1024 ? await db.collection('passkeys').doc(id).get() : null;
  if (!snap || !snap.exists || snap.data().uid !== uid) throw new HttpsError('not-found', 'not-found');
  await snap.ref.delete();
  const left = await db.collection('passkeys').where('uid', '==', uid).limit(1).get();
  await writeFactors(uid, { ...factors, passkey: !left.empty });
  return { ok: true };
});

exports.totpEnrollStart = onCall(PUBLIC, async (request) => {
  const { uid } = await requireStrongSession(request);
  const user = await admin.auth().getUser(uid);
  const secret = base32Encode(crypto.randomBytes(20));
  await db.collection('mfaSecrets').doc(uid).set({ totpPending: secret }, { merge: true });
  const label = encodeURIComponent(`EXINIA:${user.email || user.displayName || 'operator'}`);
  return { secret, uri: `otpauth://totp/${label}?secret=${secret}&issuer=EXINIA&algorithm=SHA1&digits=6&period=30` };
});

exports.totpEnrollFinish = onCall(PUBLIC, async (request) => {
  const { uid, factors } = await requireStrongSession(request);
  const ref = db.collection('mfaSecrets').doc(uid);
  const s = (await ref.get()).data() || {};
  if (!s.totpPending) throw new HttpsError('failed-precondition', 'no-pending-setup');
  const step = matchTotp(s.totpPending, (request.data || {}).code, null);
  if (step === null) throw new HttpsError('permission-denied', 'wrong-code');
  await ref.set({ totpSecret: s.totpPending, totpPending: FieldValue.delete(), totpLastStep: step }, { merge: true });
  await writeFactors(uid, { ...factors, totp: true });
  return { token: await signInToken(uid, 'totp') };
});

exports.totpDisable = onCall(PUBLIC, async (request) => {
  const { uid, factors } = await requireStrongSession(request);
  await db.collection('mfaSecrets').doc(uid).delete();
  await writeFactors(uid, { ...factors, totp: false });
  return { ok: true };
});

// ─── Admin-only apps ───
// The apps live in functions/admin-apps/, NOT in the public hosting folder, so
// only an admin (same check as the security rules: second factor + admin email
// or admin claim) can ever load them. The page fraustrohbach.de/kurzvideo/ is
// just a loader that asks for the app after sign-in.
const fs = require('fs');
const path = require('path');
const ADMIN_EMAILS = ['exinia@fraustrohbach.de', 'katadvaya@fraustrohbach.de'];
const ADMIN_APPS = { kurzvideo: 'kurzvideo.html' };
const adminAppCache = new Map();

function isAdminRequest(request) {
  const t = request.auth && request.auth.token;
  if (!t || !FACTORS.includes(t.secondFactor)) return false;
  return t.admin === true || (typeof t.email === 'string' && ADMIN_EMAILS.includes(t.email.toLowerCase()));
}

/** adminApp({ id }) → { html } — only for admins signed in with a second factor */
exports.adminApp = onCall(PUBLIC, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'sign-in-required');
  if (!isAdminRequest(request)) throw new HttpsError('permission-denied', 'admin-only');
  const id = String((request.data && request.data.id) || '');
  if (!Object.prototype.hasOwnProperty.call(ADMIN_APPS, id)) throw new HttpsError('not-found', 'unknown-app');
  if (!adminAppCache.has(id)) adminAppCache.set(id, fs.readFileSync(path.join(__dirname, 'admin-apps', ADMIN_APPS[id]), 'utf8'));
  return { html: adminAppCache.get(id) };
});
