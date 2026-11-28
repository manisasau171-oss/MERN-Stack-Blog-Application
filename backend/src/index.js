// Load variables from a local .env file (if one exists) BEFORE anything else runs.
// In Docker / Cloud Run there is no .env file: the platform injects the variables directly.
import 'dotenv/config'
import { app } from './app.js'
import { initDatabase } from './db/init.js'

try {
  await initDatabase()
  // Cloud Run provides PORT (8080 by default). Locally the .env file sets it. 3000 is the fallback.
  const PORT = process.env.PORT || 3000
  // 0.0.0.0 = listen on every network interface, which is required inside a container
  // (listening only on "localhost" would make the server unreachable from outside the container).
  app.listen(PORT, '0.0.0.0')
  console.info(`express server running on port ${PORT}`)
} catch (err) {
  console.error('error connecting to database:', err.message)
  // Exit with an error code so Docker / Cloud Run notice the failure and report it,
  // instead of leaving a "running" container that cannot serve any data.
  process.exit(1)
}
