import express from 'express'
import Assignment from '../models/Assignment.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.get('/', auth, async (req, res) => {
  const assignments = await Assignment.find({ userId: req.userId }).populate('courseId', 'name color')
  res.json(assignments)
})

router.post('/', auth, async (req, res) => {
  const assignment = await Assignment.create({ ...req.body, userId: req.userId })
  res.status(201).json(assignment)
})

router.put('/:id', auth, async (req, res) => {
  const assignment = await Assignment.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true }
  )
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' })
  res.json(assignment)
})

router.delete('/:id', auth, async (req, res) => {
  await Assignment.findOneAndDelete({ _id: req.params.id, userId: req.userId })
  res.json({ message: 'Assignment deleted' })
})

export default router