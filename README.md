# Assignment 4 Blog Application — UI Refresh

> **Local run after UI refresh:** The Docker Compose setup is isolated from the earlier project instance. See [RUN_LOCAL.md](RUN_LOCAL.md). Create the environment file with `Copy-Item .env.example .env` (once), run `docker compose up --build`, and open http://localhost:3112. API health: http://localhost:3111/health.

---

# MERN Blog — Containerization, Cloud Deployment & CI/CD (Assignment 4)

Course: Web Application Projects with React (CSE 3395) · B.Tech CSIT · 5th Semester · 2026–2027

This repository takes the MERN Stack Blog Application from the previous chapters (`ch3S`) and adds:
**Docker** images, **Docker Compose**, **MongoDB Atlas + Docker Hub + Google Cloud Run** deployment,
and **GitHub Actions** CI/CD. The method follows *Modern Full-Stack React Projects* (Daniel Bugl), Chapter 5.

> **Replace every placeholder in `UPPER_CASE`** (e.g. `DOCKERHUB_USER`, `PROJECT_ID`) with your own values.
> Never paste real passwords, tokens or connection strings into files that are committed to Git.

---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Original application architecture](#2-original-application-architecture)
3. [Technology stack](#3-technology-stack)
4. [Project folder structure](#4-project-folder-structure)
5. [Prerequisites](#5-prerequisites)
6. [Backend setup (local development)](#6-backend-setup-local-development)
7. [Frontend setup (local development)](#7-frontend-setup-local-development)
8. [Environment configuration](#8-environment-configuration)
9. [Dockerfiles explained](#9-dockerfiles-explained)
10. [Docker images and containers](#10-docker-images-and-containers)
11. [Docker Compose](#11-docker-compose)
12. [MongoDB Atlas](#12-mongodb-atlas)
13. [Docker Hub](#13-docker-hub)
14. [Google Cloud Run (manual deployment)](#14-google-cloud-run-manual-deployment)
15. [GitHub repository setup](#15-github-repository-setup)
16. [GitHub Actions — CI](#16-github-actions--ci)
17. [GitHub Actions — CD](#17-github-actions--cd)
18. [Required GitHub secrets](#18-required-github-secrets)
19. [Testing commands](#19-testing-commands)
20. [Troubleshooting](#20-troubleshooting)
21. [Changes made to the original project](#21-changes-made-to-the-original-project)
22. [Verification status](#22-verification-status)

---

## 1. Project overview

A blog where you can list posts, create posts, filter by author and sort by creation/update date.
The React frontend talks to an Express REST API, which stores posts in MongoDB.

Assignment 4 deliverables and where to find them:

| Assignment part | Implemented in |
|---|---|
| 1. Docker containerization | `backend/Dockerfile`, `frontend/Dockerfile`, both `.dockerignore` files |
| 2. Docker Compose | `docker-compose.yml` |
| 3. Cloud deployment | Sections 12–14 (Atlas, Docker Hub, Cloud Run) |
| 4. Continuous Integration | `.github/workflows/backend-ci.yml`, `frontend-ci.yml` |
| 5. Continuous Delivery | `.github/workflows/deploy.yml` |

## 2. Original application architecture

```
 Browser ──HTTP──► React app (Vite build, TanStack Query)
    │                         │  fetch( VITE_BACKEND_URL + "/posts" )
    │                         ▼
    └────────────────► Express API  /api/v1/posts  (GET, POST, PATCH, DELETE, filters, sorting)
                              │  Mongoose
                              ▼
                          MongoDB  (database "blog", collection "posts")
```

* **Backend** (`backend/src`): `index.js` (starts server) → `app.js` (Express app, CORS, routes) →
  `routes/posts.js` (REST routes) → `services/posts.js` (business logic) → `db/models/post.js`
  (Mongoose schema: `title`, `author`, `contents`, `tags`, timestamps) and `db/init.js` (connection).
* **Frontend** (`frontend/src`): `App.jsx` (QueryClientProvider) → `Blog.jsx` (`useQuery` for posts) →
  `components/` (`CreatePost` uses `useMutation`, `PostFilter`, `PostSorting`, `PostList`, `Post`);
  `api/posts.js` holds the `fetch` calls.
* **Tests**: Jest + `mongodb-memory-server` (`backend/src/__tests__`).

## 3. Technology stack

MongoDB · Express 5 · React 19 · Node.js 22 · Mongoose 9 · Vite · TanStack Query · Jest · ESLint ·
Docker · Docker Compose · nginx · MongoDB Atlas · Docker Hub · Google Cloud Run · GitHub Actions

## 4. Project folder structure

```
ch3S/
├── backend/
│   ├── src/                  application code (app.js, index.js, routes, services, db, tests)
│   ├── Dockerfile            backend image
│   ├── .dockerignore
│   ├── .env.example          copy to .env for local development
│   ├── eslint.config.js      (added) backend linting
│   ├── jest.config.json
│   └── package.json
├── frontend/
│   ├── src/                  React application
│   ├── Dockerfile            multi-stage: build with Node, serve with nginx
│   ├── nginx.conf.template   nginx config (SPA routing, listens on $PORT)
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
├── .github/workflows/
│   ├── backend-ci.yml
│   ├── frontend-ci.yml
│   └── deploy.yml            CI gate + Docker Hub + Cloud Run
├── docker-compose.yml        frontend + backend + MongoDB
├── .env.example              variables for docker-compose.yml
├── .gitignore / .gitattributes
├── docs/
│   ├── REPORT.md             brief report required by the assignment
│   └── SCREENSHOT_CHECKLIST.md
└── README.md
```

## 5. Prerequisites

| Tool | Used for | Check |
|---|---|---|
| Node.js 22 LTS | local development | `node -v` |
| Git | version control | `git --version` |
| Docker Desktop (includes Compose) | containers | `docker --version` and `docker compose version` |
| MongoDB (optional) | local dev without Docker | or run `docker run -d --name dbserver -p 27017:27017 mongo:7` |
| Accounts | MongoDB Atlas, Docker Hub, Google Cloud (billing enabled), GitHub | — |

## 6. Backend setup (local development)

Run in a terminal, in the `backend` folder:

```bash
cd backend
cp .env.example .env        # Windows CMD: copy .env.example .env
npm install
npm run dev                 # nodemon, restarts on changes — http://localhost:3000
```

Needs a MongoDB at the address in `DATABASE_URL` (default `mongodb://localhost:27017/blog`).
Check: open <http://localhost:3000/health> → `{"status":"ok","database":"connected"}`.

## 7. Frontend setup (local development)

In a second terminal:

```bash
cd frontend
cp .env.example .env        # Windows CMD: copy .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## 8. Environment configuration

| File | Variable | Meaning |
|---|---|---|
| `backend/.env` | `PORT` | port the API listens on (Cloud Run injects `8080`) |
| | `DATABASE_URL` | MongoDB connection string (local, Compose or Atlas) |
| | `CORS_ORIGIN` | optional; comma-separated allowed browser origins. Empty = allow all |
| `frontend/.env` | `VITE_BACKEND_URL` | backend API base, e.g. `http://localhost:3000/api/v1` |
| `.env` (root) | `MONGO_ROOT_USERNAME`, `MONGO_ROOT_PASSWORD` | credentials used by `docker-compose.yml` |

All `.env` files are in `.gitignore`/`.dockerignore`. Only the `.env.example` files are committed.

> **Important — Vite variables are build-time.** `VITE_BACKEND_URL` is copied into the JavaScript when
> `npm run build` runs. Changing it later (for example with `docker run -e`) does **not** change the
> already-built app. That is why the frontend Docker image takes it as a **build argument**
> (`--build-arg VITE_BACKEND_URL=...`) and refuses to build without it.

## 9. Dockerfiles explained

### `backend/Dockerfile`

| Instruction | Why |
|---|---|
| `FROM node:22-alpine` | small official Node image |
| `COPY package*.json` + `RUN npm ci --omit=dev` | install only production dependencies; this layer is cached until the dependencies change |
| `COPY src ./src` | application code only (tests, `.env`, `node_modules` are removed by `.dockerignore`) |
| `USER node` | do not run as root |
| `ENV PORT=3000`, `EXPOSE 3000` | default port; Cloud Run overrides `PORT` |
| `HEALTHCHECK` | calls `/health`; container is "healthy" only when MongoDB is connected |
| `CMD ["node","src/index.js"]` | `index.js` listens on `0.0.0.0:$PORT` |

A single stage is enough because the backend has no build step. No credentials are inside the image:
`DATABASE_URL` is supplied when the container starts.

### `frontend/Dockerfile` (multi-stage)

1. **build stage** (`node:22-alpine`): `npm ci`, then `npm run build` with `VITE_BACKEND_URL` taken from the build argument.
2. **final stage** (`nginx:alpine`): only the compiled files from `/build/dist` plus `nginx.conf.template`.
   The final image contains no Node.js and no source code.

`nginx.conf.template` serves the files, falls back to `index.html` for unknown paths (**SPA routing**),
and listens on `${PORT}` (default `8080`, which is what Cloud Run expects).

### `.dockerignore` files
Keep images small and safe: `node_modules`, `.env*`, `.git`, logs, coverage, editor files, and (backend) tests.

**How to verify:** build (Section 10), then `docker run` and open the URLs shown there.

## 10. Docker images and containers

Run from the project root. Use the same names everywhere (`blog-backend`, `blog-frontend`).

```bash
# 1. Build the images
docker build -t blog-backend ./backend
docker build --build-arg VITE_BACKEND_URL=http://localhost:3001/api/v1 -t blog-frontend ./frontend

# 2. List the images
docker images

# 3. A private network so the containers can find each other BY NAME (not "localhost")
docker network create blog-net

# 4. Database, backend, frontend containers
docker run -d --name blog-db --network blog-net mongo:7
docker run -d --name blog-backend --network blog-net -p 3001:3001 \
  -e PORT=3001 -e DATABASE_URL=mongodb://blog-db:27017/blog \
  -e CORS_ORIGIN=http://localhost:3000 blog-backend
docker run -d --name blog-frontend -p 3000:8080 blog-frontend

# 5. Check
docker ps                              # all three "Up"; backend becomes "(healthy)"
curl http://localhost:3001/health      # {"status":"ok","database":"connected"}
docker logs blog-backend               # "successfully connected to database: blog"
# open http://localhost:3000  -> create a post

# 6. Stop and remove
docker stop blog-frontend blog-backend blog-db
docker rm blog-frontend blog-backend blog-db
docker network rm blog-net
```

**How the pieces find each other**

* Backend → MongoDB: both are on `blog-net`, so the host name is the container name (`blog-db`).
  `localhost` inside the backend container would mean the backend container itself.
* Browser → backend: the React code runs **in your browser**, not in the container, so the API URL must be
  reachable from your computer: `http://localhost:3001` (the published port). `http://blog-backend:3001`
  would not work from a browser.
* CORS: the page comes from `http://localhost:3000` and calls `http://localhost:3001`, a different origin,
  so the backend must allow it — that is what `CORS_ORIGIN` does.

## 11. Docker Compose

`docker-compose.yml` manages three services on one private network:

| Service | Image | Notes |
|---|---|---|
| `blog-database` | `mongo:7` | root user from `.env`, named volume `blog-db-data` (persistent), health check (`mongosh ping`), **no published port** |
| `blog-backend` | built from `./backend` | `DATABASE_URL` uses host `blog-database`; starts only when the database is **healthy**; published on `3001` |
| `blog-frontend` | built from `./frontend` | build arg `VITE_BACKEND_URL=http://localhost:3001/api/v1`; starts after the backend is healthy; published on `3000` |

```bash
cp .env.example .env                  # then edit MONGO_ROOT_PASSWORD (letters and digits only)

docker compose up --build -d          # build + start everything in the background
docker compose ps                     # status; database and backend show "healthy"
docker compose logs -f                # follow all logs (Ctrl+C to stop following)
docker compose logs blog-backend      # one service
docker compose restart blog-backend   # restart one service
docker compose stop                   # stop (containers kept)
docker compose down                   # remove containers + network, KEEP the data volume
docker compose down -v                # remove containers AND delete the database volume (data lost!)
```

Open <http://localhost:3000>. **Prove persistence:** create a post → `docker compose down` →
`docker compose up -d` → the post is still there (it lives in the `blog-db-data` volume).

Optional — look inside MongoDB (the port is not published, so go through the container):
`docker compose exec blog-database mongosh -u root -p YOUR_PASSWORD --authenticationDatabase admin blog`

## 12. MongoDB Atlas

1. Sign in at <https://cloud.mongodb.com> → **Create** a project and a **free (M0)** cluster.
2. **Database Access → Add New Database User**: choose a username and a password (letters/digits only
   makes the URL easier). Role: *Read and write to any database* (or restrict to database `blog`).
3. **Network Access → Add IP Address**: Cloud Run has no fixed outgoing IP address, so for this assignment
   use **Allow access from anywhere (`0.0.0.0/0`)**. This is acceptable for a learning project *because*
   the database still requires the username and password. (Production systems use private networking.)
4. **Database → Connect → Drivers**: copy the connection string, which looks like
   `mongodb+srv://<db_user>:<db_password>@<cluster>.mongodb.net/?retryWrites=true&w=majority`.
   Replace the placeholders and add the database name **`blog`** before the `?`:
   `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/blog?retryWrites=true&w=majority`
   (if the password contains special characters, URL-encode them).
5. Keep this string **secret**. It goes only into (a) your local, git-ignored `backend/.env` for testing and
   (b) the GitHub secret `DATABASE_URL` / the Cloud Run environment variable. Never into code or Docker images.

Test it locally before deploying:

```bash
cd backend
# put the Atlas string in backend/.env as DATABASE_URL=..., then
npm start
curl http://localhost:3000/health          # {"status":"ok","database":"connected"}
```

Existing models and the database name (`blog`) are unchanged, so the blog works exactly as before.
For the screenshot, show **Database → Browse Collections** (`blog.posts`) *without* the connection string.

## 13. Docker Hub

1. Create an account at <https://hub.docker.com>.
2. Create two **public** repositories: `blog-backend` and `blog-frontend`.
   (Cloud Run can pull public Docker Hub images directly; private ones need an Artifact Registry remote repository.)
3. Create an **access token**: Account Settings → Personal access token → permissions *Read & Write*.
   Copy it once; you will paste it only into GitHub secrets (`DOCKERHUB_TOKEN`) or `docker login`'s prompt.

```bash
docker login -u DOCKERHUB_USER                       # paste the token when asked for the password

# Build for Cloud Run (amd64). The frontend needs the REAL backend URL (see Section 14, step 3)
docker build --platform linux/amd64 -t blog-backend ./backend
docker build --platform linux/amd64 \
  --build-arg VITE_BACKEND_URL=https://BACKEND_URL/api/v1 -t blog-frontend ./frontend

docker tag blog-backend  DOCKERHUB_USER/blog-backend:1.0.0
docker tag blog-backend  DOCKERHUB_USER/blog-backend:latest
docker tag blog-frontend DOCKERHUB_USER/blog-frontend:1.0.0
docker tag blog-frontend DOCKERHUB_USER/blog-frontend:latest

docker push DOCKERHUB_USER/blog-backend:1.0.0
docker push DOCKERHUB_USER/blog-backend:latest
docker push DOCKERHUB_USER/blog-frontend:1.0.0
docker push DOCKERHUB_USER/blog-frontend:latest

docker pull DOCKERHUB_USER/blog-backend:latest       # test: pull it back
```

Repository URLs will be `https://hub.docker.com/r/DOCKERHUB_USER/blog-backend` and
`https://hub.docker.com/r/DOCKERHUB_USER/blog-frontend`.

## 14. Google Cloud Run (manual deployment)

Do this once by hand to understand it. (The CD workflow later does the same automatically.)

**Setup:** create a project in <https://console.cloud.google.com>, enable billing, and enable the
**Cloud Run Admin API** (APIs & Services → Library → *Cloud Run Admin API*).

**Step 1 — backend.** Cloud Run → **Create service** → *Deploy one revision from an existing container image*:

* Container image URL: `docker.io/DOCKERHUB_USER/blog-backend:latest`
* Service name: `blog-backend`; choose a region (for India, `asia-south1` (Mumbai) is nearby)
* Authentication: **Allow public access** (unauthenticated invocations)
* Container → Variables & secrets → add `DATABASE_URL` = your Atlas connection string
* Leave the container port at **8080**; Cloud Run sets `PORT=8080` and the app listens on it. Create.

Test: open `https://BACKEND_URL/health` → `{"status":"ok","database":"connected"}` and
`https://BACKEND_URL/api/v1/posts` → `[]` or your posts.

**Step 2 — build and push the frontend with that backend URL** (Section 13: `--build-arg VITE_BACKEND_URL=https://BACKEND_URL/api/v1`).

**Step 3 — frontend.** Create another service: image `docker.io/DOCKERHUB_USER/blog-frontend:latest`,
name `blog-frontend`, public access. **Keep the container port at 8080** (the book uses 80 with the plain nginx
image; this project's nginx is configured to listen on `$PORT`, so no change is needed).

**Step 4 — CORS (recommended).** Edit the backend service → add variable `CORS_ORIGIN` = the frontend URL
(`https://FRONTEND_URL`, no trailing slash) → Deploy. Now only your frontend may call the API from a browser.

**Step 5 — verify:** open the frontend URL, see the posts, create one, refresh the page — it is still there
(stored in Atlas). Record the two URLs in `docs/REPORT.md` **after** you have seen them working.

> Cloud Run caches Docker Hub images for up to an hour, so after pushing `:latest` again use a new tag
> (for example `:1.0.1`) when deploying. The CD workflow uses the Git commit SHA as the tag for this reason.

## 15. GitHub repository setup

1. On <https://github.com/new> create an **empty** repository (no README/.gitignore/licence), e.g. `mern-blog-assignment4`.
2. In the project root:

```bash
git init -b main
git add .
git status                       # CHECK: no .env files, no node_modules in the list!
git commit -m "Assignment 4: Docker, Compose, CI/CD"
git remote add origin https://github.com/GITHUB_USER/REPO_NAME.git
git push -u origin main
```

3. Add the secrets (Section 18) **before** relying on the Deploy workflow (without them its first job
   fails immediately with a clear message listing the missing secret).

## 16. GitHub Actions — CI

Files: `.github/workflows/backend-ci.yml` and `frontend-ci.yml`.

| Workflow | Steps |
|---|---|
| Backend CI | checkout → Node 22 → `npm ci` → `npm run lint` → `npm test` |
| Frontend CI | checkout → Node 22 → `npm ci` → `npm run lint` → `npm run build` |

**Triggers:** every push to a branch other than `main`, every pull request to `main`, and manual
(*Run workflow* button). Pushes to `main` run the same CI jobs *inside* the Deploy workflow, so they are
not executed twice. The backend tests start a temporary in-memory MongoDB; no database setup is needed.

**Demonstrate CI:**

```bash
git switch -c feature/ci-demo
# make a small change, e.g. edit a heading in frontend/src/Blog.jsx
git commit -am "Demo: trigger CI"
git push -u origin feature/ci-demo
```

Open the repository → **Actions** tab → both *Backend CI* and *Frontend CI* run (green ✔ when they pass).
Then open a **Pull request** into `main`; the checks appear on the PR as well.

## 17. GitHub Actions — CD

File: `.github/workflows/deploy.yml`. Runs when code is pushed or merged to `main` (or started manually).

```
backend-ci ─┐
            ├─► deploy-backend ─► deploy-frontend ─► smoke-test
frontend-ci ┘
```

| Job | What it does |
|---|---|
| `backend-ci`, `frontend-ci` | run the CI workflows; **if either fails nothing is deployed** |
| `deploy-backend` | checks secrets exist → logs in to Docker Hub → builds and pushes `DOCKERHUB_USER/blog-backend:<commit SHA>` and `:latest` → authenticates to Google Cloud → deploys the SHA-tagged image to Cloud Run service `blog-backend` with `DATABASE_URL` |
| `deploy-frontend` | builds the frontend image **with the backend URL from the previous job** as `VITE_BACKEND_URL` → pushes it → deploys service `blog-frontend` → sets `CORS_ORIGIN` on the backend to the frontend URL |
| `smoke-test` | checks the frontend answers, `/health` is OK, CORS allows the frontend, then creates → lists → deletes a test post through the public API |

**First run** creates the two Cloud Run services; later runs add new revisions.

**Demonstrate CD:** merge the pull request from Section 16 into `main` (or push a small change to `main`) →
Actions → **Deploy** workflow → all jobs green → open the frontend URL and see your change.
Do not claim automated deployment in your report until you have seen this succeed.

## 18. Required GitHub secrets

Repository → **Settings → Secrets and variables → Actions → New repository secret**.
Secret values are encrypted and masked (`***`) in logs. Never put them in files.

| Secret | Value | Where to get it |
|---|---|---|
| `DOCKERHUB_USERNAME` | your Docker Hub user name | Docker Hub |
| `DOCKERHUB_TOKEN` | access token (Read & Write) | Docker Hub → Account settings → Personal access tokens |
| `GCP_PROJECT_ID` | project **ID** (not the display name) | Google Cloud console → project selector |
| `GCP_REGION` | e.g. `asia-south1` | the region you want for Cloud Run |
| `DATABASE_URL` | Atlas connection string (with `/blog`) | Section 12 |
| `GOOGLE_CREDENTIALS` | the full JSON of a service-account key | below |

**Create the Google service account and key** (Cloud Shell or any terminal with `gcloud`):

```bash
gcloud config set project PROJECT_ID
gcloud services enable run.googleapis.com

gcloud iam service-accounts create github-deployer --display-name "GitHub Actions deployer"

for ROLE in roles/run.admin roles/iam.serviceAccountUser; do
  gcloud projects add-iam-policy-binding PROJECT_ID \
    --member "serviceAccount:github-deployer@PROJECT_ID.iam.gserviceaccount.com" --role "$ROLE"
done

gcloud iam service-accounts keys create github-deployer-key.json \
  --iam-account github-deployer@PROJECT_ID.iam.gserviceaccount.com
```

Open `github-deployer-key.json`, copy **all** of its text into the GitHub secret `GOOGLE_CREDENTIALS`,
then **delete the file** (`rm github-deployer-key.json`). It is also covered by `.gitignore`.
If your organisation blocks service-account keys, use the Workload Identity option below.

**More secure option — Workload Identity Federation (no key file).** `deploy.yml` already supports it:
if the secret `GCP_WORKLOAD_IDENTITY_PROVIDER` exists, it is used instead of `GOOGLE_CREDENTIALS`.

```bash
gcloud iam workload-identity-pools create github-pool --location=global
gcloud iam workload-identity-pools providers create-oidc github-provider --location=global \
  --workload-identity-pool=github-pool --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition="assertion.repository=='GITHUB_USER/REPO_NAME'"
gcloud iam service-accounts add-iam-policy-binding github-deployer@PROJECT_ID.iam.gserviceaccount.com \
  --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/attribute.repository/GITHUB_USER/REPO_NAME"
```

Then create the secrets `GCP_WORKLOAD_IDENTITY_PROVIDER` =
`projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider`
and `GCP_SERVICE_ACCOUNT` = `github-deployer@PROJECT_ID.iam.gserviceaccount.com`.
*(This option is provided for completeness and has not been run by the author of this repository.)*

**Security note:** `DATABASE_URL` is stored as a Cloud Run environment variable, so people with access to
your Google Cloud project can read it in the console. For a college project this is fine (it is what the
book does); Google Secret Manager is the next step up for real systems.

## 19. Testing commands

| What | Command (folder) | Expected |
|---|---|---|
| Backend tests | `npm test` (`backend/`) | 2 suites, 27 tests pass |
| Backend lint | `npm run lint` (`backend/`) | no output = OK |
| Frontend lint | `npm run lint` (`frontend/`) | no output = OK |
| Frontend build | `VITE_BACKEND_URL=http://localhost:3000/api/v1 npm run build` (`frontend/`) | `built in …ms` |
| Compose file check | `docker compose config` (root) | prints the resolved configuration |
| API smoke test | `curl http://localhost:3001/health` | `{"status":"ok","database":"connected"}` |

Windows PowerShell sets the variable differently: `$env:VITE_BACKEND_URL="http://localhost:3000/api/v1"; npm run build`.
The backend tests download a MongoDB binary the first time (needs internet).

## 20. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `npm test` ⇒ *Cannot use import statement outside a module* | the original Windows-only script; fixed in this repo (`node --experimental-vm-modules …`) |
| Frontend shows *Error: Failed to fetch* | wrong `VITE_BACKEND_URL` baked into the build, or CORS. Rebuild the frontend with the correct `--build-arg`; check the browser's Network tab |
| Frontend calls `http://localhost:3000/...` in the cloud | image built without the real URL. Rebuild with `--build-arg VITE_BACKEND_URL=https://BACKEND_URL/api/v1` and redeploy |
| `docker build` frontend: *build argument VITE_BACKEND_URL is required* | intended safety check — pass `--build-arg` |
| `docker compose up`: *required variable MONGO_ROOT_PASSWORD is missing* | create `.env` from `.env.example` |
| Backend container restarts / exits with *Authentication failed* | the password in `.env` differs from the one the volume was created with. `docker compose down -v` (deletes data) and start again |
| Backend: *MongooseServerSelectionError* on Atlas | Network Access does not allow `0.0.0.0/0`, wrong password (URL-encode special characters), or missing `/blog` |
| Cloud Run: *container failed to start and listen on PORT=8080* | read the revision's **Logs**; usually a bad `DATABASE_URL`. The backend exits with an error when it cannot reach MongoDB |
| Cloud Run frontend gives 502/blank page after changing the port to 80 | leave the container port at **8080** |
| Cloud Run asks for login / 403 | service is not public: enable *Allow unauthenticated invocations*; some organisations block this with a policy |
| Workflow: *Repository secret X is not set* | add it under Settings → Secrets and variables → Actions |
| Workflow: *permission denied* on Cloud Run | the service account needs `roles/run.admin` and `roles/iam.serviceAccountUser` |
| Deployed an updated image but see the old site | Docker Hub images are cached by Cloud Run for up to an hour; deploy a new tag (the workflow uses the commit SHA) |
| Port already in use (3000/3001) | stop the other program or change the left side of `"3000:8080"` |

## 21. Changes made to the original project

The original application code was kept. Only genuine problems were fixed:

| # | File | Problem found | Fix |
|---|---|---|---|
| 1 | `backend/package.json` | `"test": "set NODE_OPTIONS=… && jest"` only works on Windows; on Linux (GitHub Actions) every test suite fails to start | `node --experimental-vm-modules node_modules/jest/bin/jest.js` (works everywhere) |
| 2 | `backend/src/db/init.js` | printed the full `DATABASE_URL`, i.e. the **Atlas password**, into logs | logs only the database name |
| 3 | `backend/src/index.js` | `app.listen(PORT)` without host/default; on database error the process ended with exit code 0; `.env` was loaded after `app.js` was imported | listens on `0.0.0.0`, default port, exit code 1 on failure, `import 'dotenv/config'` first |
| 4 | `frontend/src/App.jsx`, `api/posts.js` | invisible non-breaking-space characters (copied from the PDF book) → **ESLint failed with 9 errors**, so CI would fail | replaced by normal spaces |
| 5 | `frontend/src/components/PostFilter.jsx` | unused `import { CreatePost }` (lint error, accidental circular import) | removed |
| 6 | `frontend/src/api/posts.js` | line break inside the `createPost` URL template string; HTTP errors were not detected | one-line URL; error status → thrown error that TanStack Query shows |
| 7 | `backend/package-lock.json` | `mongoose 9.2.4` and `body-parser 2.3.0` had published security advisories (critical/high) | `npm audit fix` updated the lock file within the existing `^` ranges → 0 vulnerabilities in production dependencies |
| 8 | `frontend/.gitignore` | did not ignore `.env` | added; plus root `.gitignore` |

**Added (new):** `GET /health`, optional `CORS_ORIGIN`, backend ESLint, HTTP-level API tests
(`backend/src/__tests__/api.test.js`), Dockerfiles, `.dockerignore` files, nginx config, Compose file,
three workflows, `.env.example` files, this README and `docs/`.

Credentials check: the supplied ZIP contained `backend/.env` (`PORT`, `mongodb://localhost:27017/blog`) and
`frontend/.env` (`http://localhost:3000/api/v1`). Both contain only local values — **no real secrets were found**,
and neither file is included here. The ZIP also contained ~14,500 files of `node_modules`, which were left out.

## 22. Verification status

Be honest in your report. The table shows what was checked while preparing this repository and what only you can do.

| Item | Status |
|---|---|
| Backend lint + 27 Jest tests (clean install, same commands as CI) | ✅ verified |
| Frontend lint + production build (clean install) | ✅ verified |
| Backend in production mode (prod-only dependencies) against MongoDB **with authentication**: health, create/list/filter/sort, CORS, persistence after restart, exit code 1 on bad credentials | ✅ verified (run natively, not in Docker) |
| Production frontend served by the project's nginx template, UI test in headless Firefox: load posts, create post, filter, sort | ✅ verified (run natively, not in Docker) |
| `docker-compose.yml` schema/variable check (`docker compose config`), Dockerfile lint (hadolint), workflow lint (actionlint) | ✅ verified |
| `docker build` / `docker run` / `docker compose up` | ⏳ **you must run these** (Docker was not available where this was prepared) |
| MongoDB Atlas, Docker Hub, Cloud Run, GitHub Actions runs, public URLs | ⏳ **you must run these** — they need your accounts |

Record real URLs, run results and screenshots in `docs/REPORT.md` as you complete each step.
