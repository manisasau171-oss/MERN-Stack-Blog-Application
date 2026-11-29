# Screenshot checklist

Capture real screenshots from your own accounts. Hide connection strings, passwords, deploy hooks, and access tokens.

| # | Screenshot | How to capture it | Must show |
|---|---|---|---|
| 1 | GitHub Actions checks | Open the successful `Deploy to Render` run | Backend CI, frontend CI, backend deploy, frontend deploy, and verification succeeded |
| 2 | Docker Hub backend | Open `manisa2005/mern-stack-backend` tags | `latest` and a commit-SHA tag |
| 3 | Docker Hub frontend | Open `manisa2005/mern-stack-frontend` tags | `latest` and a commit-SHA tag |
| 4 | Render backend | Open `MERN-Stack-Blog-Application-3` | Deployed status and service URL; hide environment values |
| 5 | Render frontend | Open `MERN-Stack-Blog-Application-4` | Deployed status and public URL |
| 6 | Public application | Open the Render frontend URL | Blog page and URL bar |
| 7 | Blog operation | Create a post and refresh the page | The post remains visible |
| 8 | MongoDB Atlas | Open Browse Collections for the configured database | `blog.posts`; do not show credentials |
| 9 | GitHub repository | Open the repository home page | Current branch and project files |
| 10 | Local Compose (optional) | Run `docker compose up --build` and inspect `docker compose ps` | Two application containers; MongoDB is external to Compose |
