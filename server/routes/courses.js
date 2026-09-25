import express from 'express'
import Course from '../models/Course.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.get('/', auth, async (req, res) => {
  const courses = await Course.find({ userId: req.userId })
  res.json(courses)
})

router.post('/', auth, async (req, res) => {
  const course = await Course.create({ ...req.body, userId: req.userId })
  res.status(201).json(course)
})

router.put('/:id', auth, async (req, res) => {
  const course = await Course.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true }
  )
  if (!course) return res.status(404).json({ message: 'Course not found' })
  res.json(course)
})

router.delete('/:id', auth, async (req, res) => {
  await Course.findOneAndDelete({ _id: req.params.id, userId: req.userId })
  res.json({ message: 'Course deleted' })
})

export default router