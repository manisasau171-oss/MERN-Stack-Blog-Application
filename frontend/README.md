# BlogSpace frontend

React 19 single-page application built with Vite. In development, configure `VITE_BACKEND_URL` in `.env` (see `.env.example`). The Docker image receives this value at build time. The deployed frontend calls the Render backend at `https://mern-stack-blog-application-3.onrender.com/api/v1`.

```powershell
npm ci
npm run dev
npm run lint
npm run build
```
