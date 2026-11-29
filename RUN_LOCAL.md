# Local Run Guide

## Run with Docker Compose

1. Ensure Docker Desktop is running and MongoDB is reachable from Docker. You can use MongoDB on the host (`host.docker.internal`) or MongoDB Atlas.
2. Copy the root environment template and set the database connection string:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Start the application from the repository root:

   ```powershell
   docker compose up --build
   ```

4. Open the frontend at **http://localhost:3112**. The backend health endpoint is **http://localhost:3111/health**.

Compose starts two containers: the API and the frontend. It does not start a MongoDB container or create a database volume. Posts are stored in the MongoDB database named in `DATABASE_URL`.

## Stop

Press `Ctrl+C`, then run `docker compose down` from the repository root.

## Run with Node.js

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. Set `DATABASE_URL` in `backend/.env` to a reachable MongoDB database, then run `npm ci` and `npm run dev` in each project folder.

## UI

The React UI uses the refreshed BlogSpace design. Blog operations and API routes are retained.
