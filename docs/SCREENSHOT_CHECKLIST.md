# Screenshot checklist (capture each one yourself, from your own real run)

Do **not** edit or fake screenshots. Hide or blur anything secret (connection strings, tokens, keys).
Save them as `01-…png`, `02-…png` etc. in a folder you submit with the report. Tick each box when done.

| # | Screenshot | How to capture it | Must show | Done |
|---|---|---|---|---|
| 1 | Backend image built | run `docker build -t blog-backend ./backend` | the final lines ("naming to docker.io/library/blog-backend") | ☐ |
| 2 | Frontend image built | run `docker build --build-arg VITE_BACKEND_URL=http://localhost:3001/api/v1 -t blog-frontend ./frontend` | both stages finishing, final naming line | ☐ |
| 3 | Images + containers running | `docker images` then `docker ps` after the Section 10 commands | `blog-backend`, `blog-frontend` images; 3 containers "Up" (backend "healthy") | ☐ |
| 4 | Compose services running | `docker compose up --build -d` then `docker compose ps` | 3 services; database/backend `healthy` | ☐ |
| 5 | Blog working via Compose | browser at `http://localhost:3000` after creating a post | the post list and the "Post created successfully!" message, URL bar visible | ☐ |
| 5b | Data persistence (optional, impressive) | `docker compose down`, `docker compose up -d`, reload page | the same post still listed | ☐ |
| 6 | MongoDB Atlas | Atlas → Database → Browse Collections (`blog.posts`) and Network Access page | cluster, `blog` database, `posts` collection. **No connection string / password** | ☐ |
| 7 | Docker Hub backend repo | hub.docker.com/r/USER/blog-backend → Tags | tag(s) and "pushed … ago" | ☐ |
| 8 | Docker Hub frontend repo | hub.docker.com/r/USER/blog-frontend → Tags | tag(s) | ☐ |
| 9 | Cloud Run backend | Cloud Run console → `blog-backend` | green check, URL, region, container image from Docker Hub | ☐ |
| 10 | Cloud Run frontend | Cloud Run console → `blog-frontend` | green check, URL, image from Docker Hub | ☐ |
| 11 | GitHub repository | repository home page | file list (`backend`, `frontend`, `.github`, `docker-compose.yml`), repo URL | ☐ |
| 12 | Backend CI success | Actions → *Backend CI* run | green ✔ and the steps (install, lint, test) | ☐ |
| 13 | Frontend CI success | Actions → *Frontend CI* run | green ✔ and the steps (install, lint, build) | ☐ |
| 14 | CD workflow success | Actions → *Deploy* run | job graph with every job green (CI → deploy-backend → deploy-frontend → smoke-test) | ☐ |
| 15 | App running publicly | browser at the Cloud Run **frontend** URL | URL bar (`*.run.app`) and the blog | ☐ |
| 16 | Post created in the cloud | create a post on the public site, refresh | the new post, URL bar visible; optionally Atlas showing the same document | ☐ |
| 17 | Secrets configured (extra) | GitHub → Settings → Secrets and variables → Actions | secret **names** only (values are hidden by GitHub) | ☐ |
| 18 | Automatic deployment demo (extra) | change visible text, merge to `main`, wait for *Deploy* | before/after of the site + the run that was triggered by your commit | ☐ |
