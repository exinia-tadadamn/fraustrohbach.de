/**
 * seed-shared.js — runs in CI before the rules are deployed.
 *
 * Copies the shared app data that came over from the claude.ai artifacts into
 * Firestore (exShared/<app>/<collection>/<id>), e.g. the templates, gallery,
 * families and archive edits of the Meditationsnotizen. Runs once per app
 * (marker document exSeed/<app>), so later changes made on the website are
 * never overwritten and deleted entries do not come back.
 *
 * Usage (needs Application Default Credentials, as in CI):
 *   node scripts/seed-shared.js
 */
const fs = require('fs');
const path = require('path');
const admin = require(path.join(__dirname, '..', 'functions', 'node_modules', 'firebase-admin'));

const PROJECT_ID = process.env.GCLOUD_PROJECT || 'website-7c871';
admin.initializeApp({ projectId: PROJECT_ID });
const db = admin.firestore();

(async () => {
  const root = path.join(__dirname, 'seed');
  for (const app of fs.readdirSync(root)) {
    const marker = db.doc(`exSeed/${app}`);
    if ((await marker.get()).exists) { console.log(`${app}: already seeded`); continue; }
    let n = 0;
    for (const file of fs.readdirSync(path.join(root, app)).filter(f => f.endsWith('.json'))) {
      const coll = file.replace(/\.json$/, '');
      const docs = JSON.parse(fs.readFileSync(path.join(root, app, file), 'utf8'));
      const ids = Object.keys(docs);
      for (let i = 0; i < ids.length; i += 400) {
        const batch = db.batch();
        for (const id of ids.slice(i, i + 400)) batch.set(db.doc(`exShared/${app}/${coll}/${id}`), docs[id], { merge: true });
        await batch.commit();
      }
      n += ids.length;
    }
    await marker.set({ at: admin.firestore.FieldValue.serverTimestamp(), docs: n });
    console.log(`${app}: ${n} documents`);
  }
})().catch(e => { console.error(e); process.exit(1); });
