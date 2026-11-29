# BlogSpace Deployment Report

**Course:** Web Application Projects with React (CSE 3395)
**Topic:** MERN application containerization and CI/CD deployment
**Student:** ____________________  **Roll no.:** ____________________

## 1. Project links

| Item | Link |
|---|---|
| GitHub repository | https://github.com/manisasau171-oss/MERN-Stack-Blog-Application |
| Render frontend | https://mern-stack-blog-application-4.onrender.com/ |
| Render backend health | https://mern-stack-blog-application-3.onrender.com/health |
| Docker Hub backend image | https://hub.docker.com/r/manisa2005/mern-stack-backend |
| Docker Hub frontend image | https://hub.docker.com/r/manisa2005/mern-stack-frontend |

## 2. Technology roles

- **React and Vite** render the blog interface and build the static frontend.
- **Express and Mongoose** provide the REST API and connect it to MongoDB.
- **MongoDB Atlas** stores posts outside the application containers.
- **Docker** packages backend and frontend images; **Docker Compose** runs both locally against an external MongoDB database.
- **Docker Hub** stores the versioned backend and frontend images.
- **Render** hosts the backend and frontend services.
- **GitHub Actions** runs lint, tests, frontend build, Render deploy checks, and Docker Hub publishing.

## 3. Deployment flow

1. The backend and frontend source is maintained in the GitHub repository.
2. A push to `main` runs backend lint/tests and frontend lint/build.
3. On CI success, GitHub Actions triggers the existing Render backend and frontend deploy hooks and checks their health.
4. After the Render workflow succeeds, a second workflow builds and publishes both Docker images to Docker Hub with `latest` and commit-SHA tags.
5. The Render backend reads `DATABASE_URL` from its service environment. The value must remain secret and point to the intended database (normally `/blog`).

## 4. Verification evidence

Capture your own screenshots after checking the current services. Do not include passwords, tokens, or connection strings.

| Check | Evidence |
|---|---|
| Backend CI and frontend CI | [Add GitHub Actions screenshot] |
| Render deploy and verification | [Add successful Deploy to Render run screenshot] |
| Backend image and tag on Docker Hub | [Add screenshot] |
| Frontend image and tag on Docker Hub | [Add screenshot] |
| Blog UI and post creation | [Add screenshot] |
| Atlas `blog.posts` collection | [Add screenshot with credentials hidden] |
| Local Docker Compose run | [Add screenshot, if performed] |

## 5. Security notes

Store the MongoDB connection string only in a local ignored `.env` or Render's backend environment settings. Store deploy hooks and Docker Hub access tokens as GitHub Actions secrets. Rotate any credential that has been pasted into chat or committed to source control.
