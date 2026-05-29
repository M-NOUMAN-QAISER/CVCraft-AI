import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { startServer } from './routes/routes.js'
dotenv.config()

const app = express()

// ─── CORS ─────────────────────────────────────────────────────────────────
// Only allow requests from your frontend origin
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:4000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// ─── Rate Limiting ─────────────────────────────────────────────────────────
// Global: 100 requests per 15 min per IP
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
}))

// Stricter limit on AI endpoint: 10 requests per 15 min per IP
app.use('/ai/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'AI analysis limit reached. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
}))

startServer(app)