/**
 * set-admin-claims.js — runs in CI before the rules are deployed.
 *
 * Marks the operator accounts with the custom claim { admin: true } so that
 * admin rights belong to the account itself and survive an email change.
 * Also makes sure their callsigns (exinia, katadvaya) point at the account
 * (nicknames/{callsign} = { uid }), so callsign login keeps working after an
 * email change.
 *
 * Idempotent. Accounts are found by their current email; an address that no
 * longer exists (e.g. after an email change) is skipped — the claim is
 * already on the account then.
 *
 * Usage (needs Application Default Credentials, as in CI):
 *   node scripts/set-admin-claims.js
 */
const path = require('path');
const admin = require(path.join(__dirname, '..', 'functions', 'node_modules', 'firebase-admin'));

const PROJECT_ID = process.env.GCLOUD_PROJECT || 'website-7c871';
const OPERATORS = [
  { callsign: 'exinia', email: 'exinia@fraustrohbach.de' },
  { callsign: 'katadvaya', email: 'katadvaya@fraustrohbach.de' },
];

admin.initializeApp({ projectId: PROJECT_ID });

(async () => {
  for (const op of OPERATORS) {
    let user;
    try {
      user = await admin.auth().getUserByEmail(op.email);
    } catch (e) {
      if (e.code === 'auth/user-not-found') { console.log(`skip ${op.callsign}: no account with that email (claim set earlier?)`); continue; }
      throw e;
    }
    const claims = user.customClaims || {};
    if (claims.admin !== true) {
      await admin.auth().setCustomUserClaims(user.uid, { ...claims, admin: true });
      console.log(`${op.callsign}: admin claim set`);
    } else {
      console.log(`${op.callsign}: admin claim already set`);
    }
    const ref = admin.firestore().collection('nicknames').doc(op.callsign);
    const snap = await ref.get();
    if (!snap.exists) {
      await ref.set({ uid: user.uid });
      console.log(`${op.callsign}: callsign linked to the account`);
    } else if (snap.data().uid !== user.uid) {
      console.warn(`${op.callsign}: callsign belongs to another account — left unchanged`);
    }
  }
})().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
