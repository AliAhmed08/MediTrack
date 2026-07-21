# Deployment Guide: Netlify + Vercel + MongoDB Atlas

This walks through taking MediTrack from local/Docker/Kubernetes to live cloud infrastructure: the frontend on Netlify, the backend and appointment microservice each as their own Vercel project, and MongoDB Atlas as the production database.

**Read this before you start:** deploying the two Node services to Vercel means giving up real-time sync. Vercel's serverless functions are stateless and don't stay alive for a persistent WebSocket connection to attach to - so `server/api/index.js` and `appointment-service/api/index.js` (the Vercel entry points) intentionally skip Socket.IO entirely, unlike `server.js`/`appointment-service/server.js` (used everywhere else). The app still works fully - creating/editing/deleting still works, React Query still refetches after your own mutations - you just lose the "another device sees my change within seconds without refreshing" behavior described in the Real-Time Sync section of the main README. If that matters more to you than using Vercel specifically, deploy the two Node services to a platform that supports long-running processes instead (Render, Railway, Fly.io, a plain VM) using the existing `server.js`/`server.js` entry points and `Dockerfile.prod` images - everything else in this guide (Atlas, Netlify) stays the same either way.

## Order of operations

These three platforms depend on each other's URLs, so there's a specific order that avoids a lot of backtracking:

```
1. MongoDB Atlas        (need the connection string before deploying anything)
2. Vercel: backend       (need its URL before step 3 and step 5)
3. Vercel: appointment   (needs backend's URL; produces its own URL for steps 4 and 5)
4. Vercel: backend again (set APPOINTMENT_SERVICE_URL now that step 3 exists)
5. Netlify: frontend      (needs both Vercel URLs from steps 2-3)
6. Vercel: both, again    (set CLIENT_URL now that step 5's Netlify URL exists, for CORS)
```

## 1. MongoDB Atlas

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a new cluster (the free M0 tier is enough for this project).
2. **Database Access** → add a database user with a username/password (not OAuth-only - you need credentials for the connection string).
3. **Network Access** → add `0.0.0.0/0` ("allow access from anywhere"). This is necessary because Vercel serverless functions run on dynamic IPs that change between invocations - there's no fixed IP range to whitelist instead. (If you deploy the backend somewhere with a static IP instead, scope this down to that IP.)
4. **Connect** → "Drivers" → copy the connection string, which looks like:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/healthcare_management_system?retryWrites=true&w=majority
   ```
   Fill in your actual username/password and keep the database name (`healthcare_management_system`) so it matches what the app already expects.

## 2. Backend (patients) → Vercel

1. Push this repo to GitHub if you haven't already.
2. In the [Vercel dashboard](https://vercel.com), **Add New Project** → import the repo.
3. **Root Directory**: set to `server` (this is what makes Vercel treat this one service, not the whole mono-repo, as the project).
4. Framework Preset: "Other" (it's a plain Node.js API, not a frontend framework Vercel needs to build).
5. Environment Variables:
   | Key | Value |
   |---|---|
   | `MONGO_URI` | your Atlas connection string from step 1 |
   | `NODE_ENV` | `production` |
   | `CLIENT_URL` | leave blank for now - you'll set this in step 6 |
6. Deploy. Note the resulting URL, e.g. `https://meditrack-backend.vercel.app`.
7. Sanity check: `curl https://meditrack-backend.vercel.app/api/health` should return `{"success":true,...}`.

## 3. Appointment microservice → Vercel

1. **Add New Project** again, same GitHub repo.
2. **Root Directory**: `appointment-service`.
3. Framework Preset: "Other".
4. Environment Variables:
   | Key | Value |
   |---|---|
   | `MONGO_URI` | same Atlas connection string as step 2 |
   | `NODE_ENV` | `production` |
   | `PATIENTS_SERVICE_URL` | `https://meditrack-backend.vercel.app/api` (the URL from step 2, **with** `/api`) |
   | `CLIENT_URL` | leave blank for now |
5. Deploy. Note this URL too, e.g. `https://meditrack-appointment.vercel.app`.
6. Sanity check: `curl https://meditrack-appointment.vercel.app/api/health`.

## 4. Back to the backend project: wire up the appointment service

1. Open the **backend** Vercel project's settings → Environment Variables.
2. Add `APPOINTMENT_SERVICE_URL` = `https://meditrack-appointment.vercel.app/api` (from step 3).
3. Redeploy (Vercel → Deployments → "..." → Redeploy on the latest deployment - env var changes don't apply retroactively).
4. Sanity check the cross-service call: `curl https://meditrack-backend.vercel.app/api/health/appointment` should now return `"reachable": true`.

## 5. Frontend → Netlify

1. In the [Netlify dashboard](https://app.netlify.com), **Add new site** → **Import an existing project** → same GitHub repo.
2. `client/netlify.toml` already sets the base directory, build command, and publish directory (`client/dist`) - Netlify should pick these up automatically.
3. Site settings → Environment variables, add:
   | Key | Value |
   |---|---|
   | `VITE_PATIENTS_API_URL` | `https://meditrack-backend.vercel.app/api` |
   | `VITE_APPOINTMENTS_API_URL` | `https://meditrack-appointment.vercel.app/api` |

   These are **build-time** variables - Vite bakes them into the static bundle, so they must be set before the build runs, not changed afterward without a rebuild (same reason `client/Dockerfile.prod` uses build `ARG`s for the same two values).
4. Deploy. Note the resulting URL, e.g. `https://meditrack.netlify.app`.

## 6. Back to both Vercel projects: lock down CORS

1. In **both** the backend and appointment Vercel projects, set `CLIENT_URL` = `https://meditrack.netlify.app` (from step 5).
2. If you also want Netlify's deploy-preview URLs (e.g. `https://deploy-preview-12--meditrack.netlify.app`) to work against the API during PR review, set `CLIENT_URL` to a comma-separated list instead - both `app.js` files already parse it that way:
   ```
   CLIENT_URL=https://meditrack.netlify.app,https://deploy-preview-12--meditrack.netlify.app
   ```
3. Redeploy both Vercel projects.

## 7. Verify the whole thing end to end

Visit your Netlify URL and:
1. Add a patient (exercises frontend → Vercel backend → Atlas)
2. Book an appointment for them (exercises frontend → Vercel appointment service → Vercel backend, over plain HTTPS this time instead of Docker/K8s internal DNS → Atlas)
3. Confirm both show up on the Dashboard
4. The navbar's "Live" indicator will show **"Reconnecting..."** permanently on this deployment - that's expected, see the callout at the top of this doc. Everything else should work normally.

## What stays the same regardless of where you deploy

- `infra/k8s/`, `docker-compose.yml`, and the `Dockerfile.prod` images are untouched by any of this - they're a separate, fully-functional deployment path (with real-time sync intact) for anyone who'd rather run this on Kubernetes/a container host instead of Netlify+Vercel.
- `server.js` / `appointment-service/server.js` (the long-running entry points) are unchanged - `api/index.js` in each service is purely additive, a second entry point for Vercel specifically.
