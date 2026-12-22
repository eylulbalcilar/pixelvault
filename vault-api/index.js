import 'dotenv/config'
import mongoose from 'mongoose'
import { createApp } from './src/app.js'
mongoose.set('sanitizeFilter', true)
try {
  await mongoose.connect(process.env.MONGO_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    waitQueueTimeoutMS: 3000,
  })
  const server = createApp().listen(Number(process.env.PORT || 5000))
  server.requestTimeout = 15000
  server.headersTimeout = 10000
  server.keepAliveTimeout = 5000
  server.maxRequestsPerSocket = 100
} catch {
  console.error('API startup failed. Check database and service configuration.')
  process.exit(1)
}
