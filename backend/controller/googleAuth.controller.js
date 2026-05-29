import jwt from 'jsonwebtoken'
import { User } from '../model/user/user.table.js'

/**
 * Called after Passport successfully verifies the Google token.
 * Finds or creates the user in MongoDB, issues a JWT, and
 * redirects the frontend with the token in the URL hash.
 */
const googleCallback = async (req, res) => {
  try {
    const { id, emails, name, photos } = req.googleProfile

    const email      = emails[0].value
    const firstName  = name.givenName  || 'User'
    const lastName   = name.familyName || ''
    const avatar     = photos?.[0]?.value || null

    // Find existing user or create a new one
    let user = await User.findOne({ email })

    if (!user) {
      user = await User.create({
        firstName,
        lastName,
        email,
        googleId: id,
        avatar,
        authProvider: 'google',
        passwordHash: null
      })
    } else if (!user.googleId) {
      // Existing local account — link Google to it
      user.googleId     = id
      user.avatar       = avatar
      user.authProvider = 'google'
      await user.save()
    }

    // Issue JWT — same format as local login
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    // Pass token and user data to frontend via query params
    const userData = encodeURIComponent(JSON.stringify({
      id:        user._id,
      firstName: user.firstName,
      lastName:  user.lastName,
      email:     user.email,
      avatar:    user.avatar,
      role:      user.role
    }))

    const frontendUrl = process.env.ALLOWED_ORIGINS?.split(',')[0] || 'http://localhost:4000'

    // Redirect to frontend with token — JS will pick it up and save to localStorage
    res.redirect(`${frontendUrl}/?token=${token}&user=${userData}`)
  } catch (error) {
    console.error('[googleCallback Error]', error.message)
    const frontendUrl = process.env.ALLOWED_ORIGINS?.split(',')[0] || 'http://localhost:4000'
    res.redirect(`${frontendUrl}/?auth_error=true`)
  }
}

export { googleCallback }