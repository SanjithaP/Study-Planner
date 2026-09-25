import express from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const router = express.Router()

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body

  const existing = await User.findOne({ email })
  if (existing) return res.status(400).json({ message: 'Email already in use' })

  const user = await User.create({ name, email, password })
  const token = generateToken(user._id)

  res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email })
  if (!user) return res.status(400).json({ message: 'Invalid credentials' })

  const match = await user.comparePassword(password)
  if (!match) return res.status(400).json({ message: 'Invalid credentials' })

  const token = generateToken(user._id)
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } })
})

import auth from '../middleware/auth.js'
import User from '../models/User.js'

// Get profile
router.get('/profile', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('-password')
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json(user)
})

// Update profile
router.put('/profile', auth, async (req, res) => {
  const { name, email } = req.body
  const user = await User.findByIdAndUpdate(
    req.userId,
    { name, email },
    { new: true }
  ).select('-password')
  res.json(user)
})

// Change password
router.put('/password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(req.userId)

  const match = await user.comparePassword(currentPassword)
  if (!match) return res.status(400).json({ message: 'Current password is incorrect' })

  user.password = newPassword
  await user.save()
  res.json({ message: 'Password updated successfully' })
})

export default router