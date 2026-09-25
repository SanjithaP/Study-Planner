import mongoose from 'mongoose'

const assignmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true, trim: true },
  type: { type: String, enum: ['assignment', 'exam', 'quiz', 'project', 'lab'], default: 'assignment' },
  dueDate: { type: Date, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  completed: { type: Boolean, default: false },
  notes: { type: String, default: '' }
}, { timestamps: true })

export default mongoose.model('Assignment', assignmentSchema)