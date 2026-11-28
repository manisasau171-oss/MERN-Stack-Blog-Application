# Assignment 4 — Brief Report

**Course:** Web Application Projects with React (CSE 3395) · B.Tech CSIT · 5th Semester · 2026–2027
**Topic:** Containerization, Cloud Deployment and CI/CD Automation of a MERN Stack Blog Application
**Student:** ______________________  **Roll no.:** ______________

> Fill every `[ … ]` after you have actually done and seen that step work. Delete this note before submitting.

## 1. Links

| Item | URL |
|---|---|
| GitHub repository | [ https://github.com/…/… ] |
| Docker Hub – backend | [ https://hub.docker.com/r/…/blog-backend ] |
| Docker Hub – frontend | [ https://hub.docker.com/r/…/blog-frontend ] |
| Cloud Run – backend | [ https://blog-backend-….run.app ] |
| Cloud Run – frontend (public application) | [ https://blog-frontend-….run.app ] |

## 2. Roles of each technology (for the viva)

* **Docker** packages the application and everything it needs into an *image*; a running image is a *container*. The same image runs identically on my laptop and in the cloud.
* **Docker Compose** describes several containers (frontend, backend, MongoDB), their network, ports, volumes and start order in one file and starts them with one command.
* **MongoDB Atlas** is the managed cloud database; Cloud Run containers are temporary and must not store data themselves.
* **Docker Hub** is the registry where the built images are stored so that Cloud Run (and others) can pull them.
* **Google Cloud Run** runs the containers as public, auto-scaling HTTPS services without managing servers.
* **GitHub Actions** runs the pipeline automatically: CI (install, lint, test, build) on every push/pull request, CD (build images, push to Docker Hub, deploy to Cloud Run) on merges to `main`.

## 3. Deployment procedure (summary)

1. Inspected the original project; fixed problems found (README §21).
2. Wrote the backend and frontend Dockerfiles and `.dockerignore` files; built the images and ran the containers on a private Docker network.
3. Wrote `docker-compose.yml` (database with persistent volume and health check → backend → frontend) and tested persistence.
4. Created a MongoDB Atlas cluster, database user and network access; obtained the connection string.
5. Created two Docker Hub repositories; built (with the backend URL as a build argument), tagged and pushed the images.
6. Deployed the backend, then the frontend, as Cloud Run services; set `DATABASE_URL` and `CORS_ORIGIN`.
7. Pushed the code to GitHub; created CI workflows and the deploy workflow; stored credentials as repository secrets.
8. Demonstrated CI on a pull request and CD by merging into `main`.

## 4. Source code implemented

* `backend/Dockerfile`, `backend/.dockerignore`, `frontend/Dockerfile`, `frontend/nginx.conf.template`, `frontend/.dockerignore`
* `docker-compose.yml`
* `.github/workflows/backend-ci.yml`, `frontend-ci.yml`, `deploy.yml`
* Backend additions: `/health` endpoint, optional `CORS_ORIGIN`, listening on `0.0.0.0:$PORT`, ESLint config, HTTP-level API tests
* Fixes to the original code: see README §21

## 5. Challenges encountered and how they were solved

| Challenge | Solution |
|---|---|
| Vite reads `VITE_BACKEND_URL` at **build** time, so a container environment variable cannot change it | passed as `--build-arg`; the Dockerfile fails if it is missing; the CD workflow builds the frontend only after the backend URL is known |
| Browser cannot use the Docker service name `blog-backend` | the browser uses the published address `http://localhost:3001`; only container-to-container traffic uses service names |
| `localhost` inside a container is the container itself | backend uses host `blog-database` (Compose DNS) |
| `npm test` failed on Linux (Windows-only `set` syntax) | cross-platform test script |
| Lint failed because of invisible non-breaking spaces copied from the book | replaced with normal spaces |
| Backend printed the database password in its log | log only the database name |
| Cloud Run port | nginx listens on `$PORT` (8080) |
| [ add your own: problems you actually met ] | [ … ] |

## 6. Results

| Check | Result / evidence |
|---|---|
| Local Docker containers working | [ screenshot 3 ] |
| Docker Compose application working, data persists | [ screenshots 4, 5, 5b ] |
| Images on Docker Hub | [ screenshots 7, 8 ] |
| Cloud Run services deployed | [ screenshots 9, 10 ] |
| Public application, view + create posts | [ screenshots 15, 16 ] |
| Backend CI / Frontend CI | [ screenshots 12, 13 ] |
| CD workflow after merge to `main` | [ screenshot 14 ] |
