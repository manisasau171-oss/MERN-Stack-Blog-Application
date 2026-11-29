// The backend URL is read from VITE_BACKEND_URL. Vite replaces import.meta.env.VITE_BACKEND_URL with
// its value at BUILD time (npm run build), so it must be set when the production build / Docker
// image is created. Examples:
//   development:      http://localhost:3000/api/v1        (frontend/.env)
//   docker compose:   http://localhost:3111/api/v1        (build argument)
//   Render:            https://mern-stack-blog-application-3.onrender.com/api/v1 (build argument)

// Small helper shared by both requests: turn an HTTP error status into a JavaScript error, so that
// TanStack Query reports it (isError) and the UI shows "Error: ..." instead of crashing on bad data.
const parseResponse = async (res) => {
  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`)
  }
  return await res.json()
}

export const getPosts = async (queryParams) => {
  const res = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/posts?` + new URLSearchParams(queryParams),
  )
  return await parseResponse(res)
}

export const createPost = async (post) => {
  // BUG FIX: the original template string contained a line break inside the URL
  // (".../\nposts"). Browsers silently strip it, but it is fragile and unclear, so it is now one line.
  const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(post),
  })
  return await parseResponse(res)
}

// Loads one post for the reading page (GET /posts/:id already exists in the backend).
// A 404 gets its own message so the page can show "post not found" instead of a generic error.
export const getPost = async (id) => {
  const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/posts/${encodeURIComponent(id)}`)
  if (res.status === 404) {
    const error = new Error('Post not found')
    error.status = 404
    throw error
  }
  return await parseResponse(res)
}
