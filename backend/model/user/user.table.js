import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    // Optional — not set for Google OAuth users
    passwordHash: {
      type: String,
      default: null
    },

    // Google OAuth fields
    googleId: {
      type: String,
      default: null
    },

    avatar: {
      type: String,
      default: null
    },

    // How the user signed up
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local'
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  {
    timestamps: true
  }
)

const User = mongoose.model('User', userSchema)

export { User }