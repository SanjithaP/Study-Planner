import { useState } from 'react'
import useStore from '../store/useStore'

const COLORS = [
  '#1A73E8', '#EA4335', '#34A853', '#F9AB00',
  '#9C27B0', '#00BCD4', '#FF5722', '#607D8B'
]

export default function Courses() {
  const { courses, addCourse, deleteCourse } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', color: '#1A73E8', credits: 3, semester: 'Spring 2026' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addCourse(form)
      setForm({ name: '', color: '#1A73E8', credits: 3, semester: 'Spring 2026' })
      setShowForm(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #E8EAED', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '22px', fontWeight: 400, color: '#202124' }}>Courses</h1>
          <p style={{ color: '#5F6368', fontSize: '13px', marginTop: '4px' }}>
            {courses.length} course{courses.length !== 1 ? 's' : ''} this semester
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{ backgroundColor: '#1A73E8', color: 'white', padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer', flexShrink: 0 }}
        >
          + Add course
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '15px', fontWeight: 500, color: '#202124', marginBottom: '16px' }}>New course</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Course name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={{ width: '100%', border: '1px solid #DADCE0', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                  placeholder="e.g. IoT Systems"
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Semester</label>
                <input
                  type="text"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  style={{ width: '100%', border: '1px solid #DADCE0', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                  placeholder="Spring 2026"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Credits</label>
                <input
                  type="number"
                  value={form.credits}
                  onChange={(e) => setForm({ ...form, credits: parseInt(e.target.value) })}
                  style={{ width: '100%', border: '1px solid #DADCE0', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                  min={1} max={6}
                />
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Color</label>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, color })}
                      style={{
                        width: '24px', height: '24px', borderRadius: '50%',
                        backgroundColor: color, border: 'none', cursor: 'pointer',
                        outline: form.color === color ? '2px solid #1A73E8' : 'none',
                        outlineOffset: '2px', flexShrink: 0
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="submit"
                disabled={loading}
                style={{ backgroundColor: loading ? '#DADCE0' : '#1A73E8', color: loading ? '#9AA0A6' : 'white', padding: '8px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
              >
                {loading ? 'Adding...' : 'Add course'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{ backgroundColor: '#fff', color: '#3C4043', padding: '8px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, border: '1px solid #DADCE0', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Course Cards */}
      {courses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontSize: '15px', fontWeight: 500, color: '#5F6368' }}>No courses yet</p>
          <p style={{ fontSize: '13px', color: '#9AA0A6', marginTop: '4px' }}>Add your first course to get started</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
          {courses.map((course) => (
            <div
              key={course._id}
              style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden', transition: 'border-color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#BDC1C6'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#E8EAED'}
              className="group"
            >
              <div style={{ height: '4px', backgroundColor: course.color }} />
              <div style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <h3 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '15px', fontWeight: 500, color: '#202124' }}>{course.name}</h3>
                  <button
                    onClick={() => deleteCourse(course._id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#DADCE0', fontSize: '18px', lineHeight: 1, marginLeft: '8px', flexShrink: 0 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#EA4335'}
                    onMouseLeave={e => e.currentTarget.style.color = '#DADCE0'}
                  >
                    ×
                  </button>
                </div>
                <p style={{ fontSize: '13px', color: '#5F6368' }}>{course.semester}</p>
                <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F1F3F4' }}>
                  <span style={{ fontSize: '12px', color: '#5F6368', backgroundColor: '#F1F3F4', padding: '4px 10px', borderRadius: '12px', fontWeight: 500 }}>
                    {course.credits} credits
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}