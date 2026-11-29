# MERN Stack Blog Application

A React and Express blog application with MongoDB persistence, Docker support, Render deployment, and GitHub Actions CI/CD.

## Live services

- Frontend: https://mern-stack-blog-application-4.onrender.com/
- Backend health: https://mern-stack-blog-application-3.onrender.com/health
- Docker Hub backend: https://hub.docker.com/r/manisa2005/mern-stack-backend
- Docker Hub frontend: https://hub.docker.com/r/manisa2005/mern-stack-frontend
- GitHub: https://github.com/manisasau171-oss/MERN-Stack-Blog-Application

## Architecture

- `frontend/`: React 19 and Vite; Render serves the production frontend as a static site.
- `backend/`: Express 5 API using Mongoose and MongoDB Atlas.
- `docker-compose.yml`: starts the backend and frontend containers. It does not start MongoDB; set `DATABASE_URL` to a reachable MongoDB instance.
- `.github/workflows/deploy.yml`: runs backend and frontend CI, triggers the existing Render services, and checks their health.
- `.github/workflows/docker-publish.yml`: after a successful Render workflow, builds and pushes both Docker images to Docker Hub.

## Requirements

- Node.js 22 and npm for local development and checks.
- Docker Desktop for Docker builds and Compose.
- A MongoDB instance, either local or MongoDB Atlas.

## Local development

Copy the example environment files, then set `DATABASE_URL` to a MongoDB database. For Atlas, use the `blog` database path and keep credentials out of tracked files.

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Run the backend and frontend in separate terminals:

```powershell
Set-Location backend
npm ci
npm run dev
```

```powershell
Set-Location frontend
npm ci
npm run dev
```

The example frontend URL is `http://localhost:3111/api/v1`; the backend example listens on port `3111`.

## Docker Compose

The root `.env.example` is for Compose. Copy it to `.env` and set `DATABASE_URL`. The example uses a MongoDB server on the host at `host.docker.internal`; replace it with your Atlas URI if you do not run MongoDB locally.

```powershell
Copy-Item .env.example .env
# Edit .env and set DATABASE_URL to your MongoDB connection string.
docker compose up --build
```

Open `http://localhost:3112`. Backend health is at `http://localhost:3111/health`. Compose runs two containers; MongoDB is external. Posts persist in the configured MongoDB database, not in a Compose volume.

To stop the containers, press `Ctrl+C` and run `docker compose down`.

## API

- `GET /health` — reports API and database readiness.
- `GET /api/v1/posts` — list posts; supports author/tag filters and sorting.
- `POST /api/v1/posts` — create a post.
- `GET /api/v1/posts/:id` — fetch one post.
- `PATCH /api/v1/posts/:id` — update a post.
- `DELETE /api/v1/posts/:id` — delete a post.

## Checks

```powershell
# Backend
Set-Location backend
npm ci
npm run lint
npm test -- --runInBand

# Frontend, from a second terminal
Set-Location frontend
npm ci
npm run lint
npm run build
```

GitHub Actions runs the backend lint/tests and frontend lint/build before the Render deployment. Docker Hub publishing runs only after the Render workflow succeeds.

## Deployment configuration

The repository workflows use these GitHub Actions secrets:

- `RENDER_BACKEND_DEPLOY_HOOK`
- `RENDER_FRONTEND_DEPLOY_HOOK`
- `DOCKERHUB_TOKEN` (Docker Hub access token with read/write permission)

The Docker Hub account name and repository names are configured in the workflow as `manisa2005/mern-stack-backend` and `manisa2005/mern-stack-frontend`. Successful publishing creates `latest` and commit-SHA tags.

Set `DATABASE_URL` on the Render backend service, not in GitHub source or a Docker image. Use a connection string whose database path is `/blog`, such as `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/blog?retryWrites=true&w=majority`. URL-encode special characters in the password. Set `CORS_ORIGIN` to the frontend origin if restricting browser access. The frontend's `VITE_BACKEND_URL` is a build-time value and should point to `https://mern-stack-blog-application-3.onrender.com/api/v1` for the deployed site.

## Security

Never commit `.env` files, database passwords, deploy hooks, or Docker Hub tokens. The supplied MongoDB password was pasted into chat; rotate it in Atlas, then update the Render backend's `DATABASE_URL` with the replacement. The local `.env` is ignored by Git.
