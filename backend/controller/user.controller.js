import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { User } from '../model/user/user.table.js'
import { AuthToken } from '../model/authToken/authToken.table.js'

// ─── US1: User Registration ────────────────────────────────────────────────
const userSignUp = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const newUser = await User.create({ firstName, lastName, email, passwordHash })

    return res.status(201).json({
      message: 'User created successfully',
      data: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email
      }
    })
  } catch (error) {
    console.error('[userSignUp Error]', error.message)
    return res.status(500).json({ message: 'Server error. Please try again.' })
  }
}

// ─── US2: User Login ───────────────────────────────────────────────────────
const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      data: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error('[userLogin Error]', error.message)
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' })
  }
}

// ─── US3: User Logout ─────────────────────────────────────────────────────
const userLogout = async (req, res) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader.split(' ')[1]

    const decoded = jwt.decode(token)

    await AuthToken.create({
      userId: req.user.id,
      token,
      expiresAt: new Date(decoded.exp * 1000)
    })

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
      redirectTo: '/'
    })
  } catch (error) {
    console.error('[userLogout Error]', error.message)
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' })
  }
}

export { userSignUp, userLogin, userLogout }