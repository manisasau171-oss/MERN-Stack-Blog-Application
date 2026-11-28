# ---------- Backend image (Express + Mongoose) ----------
# Single stage is enough here: the backend has no build step, so a multi-stage build
# would add complexity without making the image smaller.

# Official Node.js LTS image, "alpine" variant = small (Linux distribution of only a few MB).
FROM node:22-alpine

# All following commands run inside /app in the container.
WORKDIR /app

# Production mode: makes Express and other libraries faster and quieter.
ENV NODE_ENV=production
# Default port. Cloud Run overrides PORT (it uses 8080); docker-compose overrides it with 3111.
ENV PORT=3000

# 1) Copy ONLY the dependency manifests first. Docker caches each step ("layer"), so as long as
#    package.json / package-lock.json do not change, the slow "npm ci" below is reused from cache
#    even when the source code changes.
COPY package.json package-lock.json ./

# 2) Install exactly the locked versions, production dependencies only (no jest, nodemon, eslint ...).
RUN npm ci --omit=dev && npm cache clean --force

# 3) Copy the application source. Files listed in .dockerignore (node_modules, .env, tests ...) are skipped.
COPY src ./src

# Do not run as root inside the container (security best practice). The "node" user already exists in the image.
USER node

# Documentation only: tells readers which port the app listens on. Publishing is done with -p / ports:.
EXPOSE 3000

# Docker marks the container "healthy" only if /health answers 200 (i.e. MongoDB is connected).
# Uses Node's built-in fetch, because alpine images do not contain curl.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

# Exec form (no shell) so that Docker's stop signal reaches Node directly.
# Secrets such as DATABASE_URL are NOT in the image: they are passed at run time with -e / environment:.
CMD ["node", "src/index.js"]
