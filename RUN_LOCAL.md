# Assignment 4 BlogSpace UI Refresh — Local Run Guide

This is the original MERN Blog Application with a UI refresh. Backend/API and database functionality remain in place.

## Docker run (recommended)
1. Open this folder in VS Code (the folder containing `docker-compose.yml`).
2. Ensure Docker Desktop is running.
3. Create your local environment file in PowerShell: `Copy-Item .env.example .env` (only once).
4. In a terminal at this folder, run: `docker compose up --build`.
5. Open **http://localhost:3112**. Backend health check: **http://localhost:3111/health**.

## Stop
Press `Ctrl+C`, then run `docker compose down`. Posts persist in the dedicated named volume.

## Isolated Docker names/ports
This Compose project uses project name `assignment4-blog-redesign`, containers `manisa-assignment4-blog-db`, `manisa-assignment4-blog-backend`, `manisa-assignment4-blog-frontend`, host ports 3112 (frontend) and 3111 (backend), and a separate volume `assignment4-redesign-db-data`. MongoDB is internal to the Compose network. These settings are intended to avoid conflicts with an older run of Assignment 4.

## UI changes
The React UI uses a cream background, navy header, coral action buttons, rounded cards, gold globe logo and refreshed BlogSpace wording inspired by the user's reference screenshot. Blog operations and routes are retained.
