import express from 'express'
import multer from 'multer'
import { createRequire } from 'module'
import auth from '../middleware/auth.js'
import Assignment from '../models/Assignment.js'

const require = createRequire(import.meta.url)
const pdfParseModule = require('pdf-parse')
const PDFParse = pdfParseModule.PDFParse

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() })

const TYPE_KEYWORDS = {
  exam: ['exam', 'midterm', 'final', 'test'],
  quiz: ['quiz'],
  lab: ['lab', 'laboratory'],
  project: ['project', 'presentation'],
  assignment: ['assignment', 'homework', 'hw', 'due', 'submit', 'submission']
}

function detectType(text) {
  const lower = text.toLowerCase()
  for (const [type, keywords] of Object.entries(TYPE_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) return type
  }
  return 'assignment'
}

function extractEvents(text) {
  const events = []
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)

  const datePatterns = [
    /(\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s*\d{4})/gi,
    /(\b\d{1,2}\/\d{1,2}\/\d{2,4})/g,
    /(\b\d{4}-\d{2}-\d{2})/g,
    /(\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:\s*,?\s*\d{4})?)/gi,
  ]

  for (const line of lines) {
    for (const pattern of datePatterns) {
      const matches = [...line.matchAll(pattern)]
      for (const match of matches) {
        const dateStr = match[1]
        const parsed = new Date(dateStr)
        if (!isNaN(parsed.getTime())) {
          const title = line
            .replace(match[0], '')
            .replace(/[:\-–|]/g, ' ')
            .trim()
            .slice(0, 80) || 'Untitled Event'

          events.push({
            title,
            dueDate: parsed.toISOString().split('T')[0],
            type: detectType(line),
            priority: detectType(line) === 'exam' ? 'high' : 'medium'
          })
          break
        }
      }
    }
  }

  return events.slice(0, 30)
}

router.post('/parse', auth, upload.single('syllabus'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

  const parser = new PDFParse({ data: req.file.buffer })
  const data = await parser.getText()
  const text = data.text
  const events = extractEvents(text)

  res.json({ events, rawText: text.slice(0, 500) })
})

router.post('/import', auth, async (req, res) => {
  const { events, courseId } = req.body
  if (!events?.length) return res.status(400).json({ message: 'No events to import' })

  const created = await Assignment.insertMany(
    events.map(e => ({ ...e, userId: req.userId, courseId }))
  )

  res.status(201).json({ imported: created.length, assignments: created })
})

export default router