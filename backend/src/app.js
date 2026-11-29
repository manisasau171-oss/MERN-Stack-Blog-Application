import { postsRoutes } from './routes/posts.js'
import bodyParser from 'body-parser'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'

const app = express()

// CORS: browsers only let a page call an API on another origin if the API allows that origin.
// - CORS_ORIGIN not set  -> allow every origin (original behaviour; convenient for local development)
// - CORS_ORIGIN set      -> allow only the listed origin(s), e.g. the deployed frontend URL.
//   Several origins can be given, separated by commas.
const corsOrigin = process.env.CORS_ORIGIN
app.use(
  cors(
    corsOrigin
      ? { origin: corsOrigin.split(',').map((origin) => origin.trim()) }
      : undefined,
  ),
)
app.use(bodyParser.json())
postsRoutes(app)

app.get('/', (req, res) => {
  res.send('Hello from Express!')
})

// Health endpoint used by Docker Compose, the Docker HEALTHCHECK and for checking the deployed backend.
// It answers 200 only when the MongoDB connection is open (readyState 1 = connected).
app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    database: connected ? 'connected' : 'disconnected',
  })
})

export { app }
