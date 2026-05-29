import { Router } from 'express'
import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { googleCallback } from '../../controller/googleAuth.controller.js'

/**
 * Initialises the Google OAuth strategy and registers two routes:
 *   GET /auth/google         — redirects user to Google consent screen
 *   GET /auth/google/callback — Google redirects here after user approves
 */
function googleAuthRoute (middlewares = []) {
  const route = Router()

  if (middlewares.length > 0) {
    route.use(...middlewares)
  }

  // Configure Passport Google strategy
  passport.use(new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:  process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/auth/google/callback',
      scope: ['profile', 'email']
    },
    (_accessToken, _refreshToken, profile, done) => {
      // Attach profile to request for use in controller
      done(null, profile)
    }
  ))

  passport.serializeUser((user, done) => done(null, user))
  passport.deserializeUser((user, done) => done(null, user))

  // Step 1 — redirect to Google
  route.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }))

  // Step 2 — Google redirects back here
  route.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/?auth_error=true' }),
    (req, res, next) => {
      // Attach passport profile for the controller
      req.googleProfile = req.user
      next()
    },
    googleCallback
  )

  return route
}

export { googleAuthRoute }