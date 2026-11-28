import mongoose from 'mongoose'

export function initDatabase() {
  const DATABASE_URL = process.env.DATABASE_URL
  mongoose.connection.on('open', () => {
    // SECURITY FIX: the original code printed the whole DATABASE_URL here. For MongoDB Atlas that URL
    // contains the username and password, which would then end up in Docker / Cloud Run / CI logs.
    console.info('successfully connected to database:', mongoose.connection.name)
  })
  const connection = mongoose.connect(DATABASE_URL)
  return connection
}
