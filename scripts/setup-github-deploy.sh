#!/usr/bin/env bash
# One-time setup (run in Google Cloud Shell) so GitHub Actions can deploy
# without a service-account key (Workload Identity Federation).
set -euo pipefail
PROJECT_ID=website-7c871
PROJECT_NUMBER=371207772629
REPO=exinia-tadadamn/fraustrohbach.de
DEPLOY_BRANCH=live-online
SA=github-deploy@${PROJECT_ID}.iam.gserviceaccount.com
COMPUTE_SA=${PROJECT_NUMBER}-compute@developer.gserviceaccount.com

gcloud config set project "$PROJECT_ID"
gcloud services enable iamcredentials.googleapis.com sts.googleapis.com iam.googleapis.com \
  cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  run.googleapis.com eventarc.googleapis.com firebaserules.googleapis.com \
  cloudbilling.googleapis.com pubsub.googleapis.com

# Deploy service account and its roles
gcloud iam service-accounts describe "$SA" >/dev/null 2>&1 || \
  gcloud iam service-accounts create github-deploy --display-name="GitHub deploy"
for ROLE in roles/firebase.admin roles/cloudfunctions.admin roles/run.admin roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" --member="serviceAccount:$SA" --role="$ROLE" --condition=None >/dev/null
done
gcloud iam service-accounts add-iam-policy-binding "$COMPUTE_SA" \
  --member="serviceAccount:$SA" --role="roles/iam.serviceAccountUser" >/dev/null
# The Firebase CLI also checks actAs on the App Engine default service account.
if gcloud iam service-accounts describe "${PROJECT_ID}@appspot.gserviceaccount.com" >/dev/null 2>&1; then
  gcloud iam service-accounts add-iam-policy-binding "${PROJECT_ID}@appspot.gserviceaccount.com" \
    --member="serviceAccount:$SA" --role="roles/iam.serviceAccountUser" >/dev/null
fi

# The default compute service account builds and runs the functions. With an
# org policy that skips automatic Editor grants it needs these roles explicitly.
for ROLE in roles/cloudbuild.builds.builder roles/logging.logWriter roles/datastore.user roles/firebaseauth.admin; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" --member="serviceAccount:$COMPUTE_SA" --role="$ROLE" --condition=None >/dev/null
done
# Custom tokens for second-factor sign-in are signed by that same account.
gcloud iam service-accounts add-iam-policy-binding "$COMPUTE_SA" \
  --member="serviceAccount:$COMPUTE_SA" --role="roles/iam.serviceAccountTokenCreator" >/dev/null

# GitHub OIDC → Google (only this repository, only the live-online branch)
gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools create github --location=global --display-name="GitHub"
gcloud iam workload-identity-pools providers describe fraustrohbach --location=global --workload-identity-pool=github >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools providers create-oidc fraustrohbach --location=global \
    --workload-identity-pool=github --display-name="fraustrohbach.de" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref" \
    --attribute-condition="assertion.repository=='${REPO}' && assertion.ref=='refs/heads/${DEPLOY_BRANCH}'"
# Keep the condition current if the provider already existed (e.g. after switching the deploy branch)
gcloud iam workload-identity-pools providers update-oidc fraustrohbach --location=global \
  --workload-identity-pool=github \
  --attribute-condition="assertion.repository=='${REPO}' && assertion.ref=='refs/heads/${DEPLOY_BRANCH}'" >/dev/null
gcloud iam service-accounts add-iam-policy-binding "$SA" --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github/attribute.repository/${REPO}" >/dev/null

echo "Done. GitHub Actions on ${REPO}@${DEPLOY_BRANCH} can now deploy as ${SA}."
