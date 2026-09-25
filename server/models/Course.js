import mongoose from 'mongoose'

const courseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  color: { type: String, default: '#6366f1' },
  credits: { type: Number, default: 3 },
  semester: { type: String, default: 'Spring 2026' }
}, { timestamps: true })

export default mongoose.model('Course', courseSchema)