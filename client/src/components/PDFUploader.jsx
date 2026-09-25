import { useState } from 'react'
import useStore from '../store/useStore'
import api from '../api/axios'

export default function PDFUploader() {
  const { courses, fetchAssignments } = useStore()
  const [step, setStep] = useState('upload')
  const [file, setFile] = useState(null)
  const [events, setEvents] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (f && f.type === 'application/pdf') {
      setFile(f)
      setError('')
    } else {
      setError('Please upload a PDF file')
    }
  }

  const handleParse = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('syllabus', file)
      const res = await api.post('/syllabus/parse', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setEvents(res.data.events)
      setSelected(res.data.events.map((_, i) => i))
      setStep('preview')
    } catch {
      setError('Failed to parse PDF. Try another file.')
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!selectedCourse) return setError('Please select a course')
    setLoading(true)
    try {
      const toImport = events.filter((_, i) => selected.includes(i))
      await api.post('/syllabus/import', { events: toImport, courseId: selectedCourse })
      await fetchAssignments()
      setStep('done')
    } catch {
      setError('Import failed')
    } finally {
      setLoading(false)
    }
  }

  const toggleSelect = (i) => {
    setSelected(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
    )
  }

  const TYPE_COLORS = {
    exam: { bg: '#FCE8E6', color: '#C5221F' },
    quiz: { bg: '#FEF7E0', color: '#B06000' },
    lab: { bg: '#E6F4EA', color: '#137333' },
    project: { bg: '#EDE7F6', color: '#6200EE' },
    assignment: { bg: '#E8F0FE', color: '#1A73E8' },
  }

  return (
    <div style={{ padding: '24px', maxWidth: '800px' }}>
      {/* Header */}
      <div style={{ paddingBottom: '16px', borderBottom: '1px solid #E8EAED', marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '22px', fontWeight: 400, color: '#202124' }}>Syllabus Import</h1>
        <p style={{ color: '#5F6368', fontSize: '13px', marginTop: '4px' }}>Upload a syllabus PDF to auto-extract assignments and exams</p>
      </div>

      {step === 'upload' && (
        <div>
          <div
            onClick={() => document.getElementById('pdf-input').click()}
            style={{
              border: `2px dashed ${file ? '#1A73E8' : '#DADCE0'}`,
              borderRadius: '12px', padding: '48px 24px', textAlign: 'center',
              cursor: 'pointer', transition: 'all 0.15s',
              backgroundColor: file ? '#E8F0FE' : '#fff'
            }}
            onMouseEnter={e => { if (!file) e.currentTarget.style.borderColor = '#9AA0A6' }}
            onMouseLeave={e => { if (!file) e.currentTarget.style.borderColor = '#DADCE0' }}
          >
            <input id="pdf-input" type="file" accept=".pdf" onChange={handleFile} style={{ display: 'none' }} />
            <svg width="40" height="40" fill={file ? '#1A73E8' : '#9AA0A6'} viewBox="0 0 24 24" style={{ margin: '0 auto 12px' }}>
              <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/>
            </svg>
            {file ? (
              <div>
                <p style={{ color: '#1A73E8', fontWeight: 500, fontSize: '14px' }}>{file.name}</p>
                <p style={{ color: '#5F6368', fontSize: '12px', marginTop: '4px' }}>Click to change file</p>
              </div>
            ) : (
              <div>
                <p style={{ color: '#3C4043', fontWeight: 500, fontSize: '14px' }}>Click to upload syllabus</p>
                <p style={{ color: '#9AA0A6', fontSize: '12px', marginTop: '4px' }}>PDF files only</p>
              </div>
            )}
          </div>

          {error && <p style={{ color: '#C5221F', fontSize: '13px', marginTop: '8px' }}>{error}</p>}

          <button
            onClick={handleParse}
            disabled={!file || loading}
            style={{
              marginTop: '16px',
              backgroundColor: !file || loading ? '#DADCE0' : '#1A73E8',
              color: !file || loading ? '#9AA0A6' : 'white',
              padding: '10px 24px', borderRadius: '8px', fontSize: '14px',
              fontWeight: 500, border: 'none',
              cursor: !file || loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Parsing...' : 'Parse Syllabus'}
          </button>
        </div>
      )}

      {step === 'preview' && (
        <div>
          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <p style={{ color: '#5F6368', fontSize: '13px' }}>
              Found <strong style={{ color: '#202124' }}>{events.length}</strong> events · <strong style={{ color: '#202124' }}>{selected.length}</strong> selected
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <label style={{ color: '#5F6368', fontSize: '13px', fontWeight: 500 }}>Import to:</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                style={{ border: '1px solid #DADCE0', borderRadius: '8px', padding: '6px 12px', fontSize: '13px', color: '#202124', outline: 'none', cursor: 'pointer' }}
              >
                <option value="">Select course</option>
                {courses.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Events list */}
          <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden', marginBottom: '16px' }}>
            {events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px' }}>
                <p style={{ color: '#5F6368', fontSize: '14px' }}>No dates found in this PDF.</p>
                <p style={{ color: '#9AA0A6', fontSize: '12px', marginTop: '4px' }}>Try a different syllabus format.</p>
              </div>
            ) : (
              events.map((event, i) => {
                const chip = TYPE_COLORS[event.type] || TYPE_COLORS.assignment
                const isSelected = selected.includes(i)
                return (
                  <div
                    key={i}
                    onClick={() => toggleSelect(i)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '12px 16px',
                      borderBottom: i < events.length - 1 ? '1px solid #F1F3F4' : 'none',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#F8F9FA' : '#fff',
                      transition: 'background 0.15s'
                    }}
                  >
                    <div style={{
                      width: '18px', height: '18px', borderRadius: '4px', flexShrink: 0,
                      border: `2px solid ${isSelected ? '#1A73E8' : '#DADCE0'}`,
                      backgroundColor: isSelected ? '#1A73E8' : '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {isSelected && (
                        <svg width="10" height="10" fill="white" viewBox="0 0 24 24">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                        </svg>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '13px', fontWeight: 500, color: '#202124', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {event.title}
                      </p>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '12px', backgroundColor: chip.bg, color: chip.color, flexShrink: 0 }}>
                      {event.type}
                    </span>
                    <span style={{ fontSize: '12px', color: '#5F6368', flexShrink: 0, minWidth: '80px', textAlign: 'right' }}>
                      {new Date(event.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                )
              })
            )}
          </div>

          {error && <p style={{ color: '#C5221F', fontSize: '13px', marginBottom: '8px' }}>{error}</p>}

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={handleImport}
              disabled={loading || selected.length === 0}
              style={{
                backgroundColor: loading || selected.length === 0 ? '#DADCE0' : '#1A73E8',
                color: loading || selected.length === 0 ? '#9AA0A6' : 'white',
                padding: '10px 24px', borderRadius: '8px', fontSize: '14px',
                fontWeight: 500, border: 'none', cursor: 'pointer'
              }}
            >
              {loading ? 'Importing...' : `Import ${selected.length} events`}
            </button>
            <button
              onClick={() => { setStep('upload'); setFile(null); setEvents([]) }}
              style={{ backgroundColor: '#fff', color: '#3C4043', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, border: '1px solid #DADCE0', cursor: 'pointer' }}
            >
              Back
            </button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ width: '56px', height: '56px', backgroundColor: '#E6F4EA', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="28" height="28" fill="#34A853" viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
            </svg>
          </div>
          <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '20px', fontWeight: 400, color: '#202124' }}>Import complete!</h2>
          <p style={{ color: '#5F6368', fontSize: '14px', marginTop: '8px' }}>Your assignments have been added successfully.</p>
          <button
            onClick={() => { setStep('upload'); setFile(null); setEvents([]) }}
            style={{ marginTop: '24px', backgroundColor: '#1A73E8', color: 'white', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
          >
            Import another
          </button>
        </div>
      )}
    </div>
  )
}