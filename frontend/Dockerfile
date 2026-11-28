# ---------- Frontend image (React + Vite, served by nginx) ----------
# Multi-stage build: stage 1 has Node + all build tools (large); stage 2 only contains nginx and the
# finished static files (small). Only the last stage becomes the final image.

# ===== Stage 1: build the React app =====
FROM node:22-alpine AS build
WORKDIR /build

# IMPORTANT - Vite bakes VITE_* variables into the JavaScript at BUILD time.
# Changing an environment variable when the container STARTS has no effect on the compiled app.
# So the backend API URL must be given when the image is built:
#   docker build --build-arg VITE_BACKEND_URL=https://<backend-url>/api/v1 -t blog-frontend .
ARG VITE_BACKEND_URL
# Fail early instead of silently producing an app that talks to the wrong backend.
RUN test -n "$VITE_BACKEND_URL" || \
    (echo "ERROR: build argument VITE_BACKEND_URL is required, e.g. --build-arg VITE_BACKEND_URL=http://localhost:3111/api/v1" && exit 1)
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL

# Dependency manifests first (so the "npm ci" layer is cached until dependencies change)
COPY package.json package-lock.json ./
RUN npm ci

# Now the source code, then the production build (output goes to /build/dist)
COPY . .
RUN npm run build

# ===== Stage 2: serve the static files with nginx =====
FROM nginx:alpine AS final

# The official nginx image runs envsubst on every file in /etc/nginx/templates/*.template at start-up and
# writes the result to /etc/nginx/conf.d/. That lets nginx listen on the PORT variable.
# Cloud Run sends traffic to $PORT (8080), so 8080 is the default. Locally map it with: -p 3000:8080
ENV PORT=8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# Copy ONLY the compiled site from the build stage (no node, no source code, no node_modules)
COPY --from=build /build/dist /usr/share/nginx/html

EXPOSE 8080

# No CMD needed: the nginx image already starts the web server.
