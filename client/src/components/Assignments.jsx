import { useState } from 'react'
import useStore from '../store/useStore'
import { format, isPast, isToday } from 'date-fns'

const TYPE_CHIPS = {
  assignment: { bg: '#E8F0FE', color: '#1A73E8' },
  exam: { bg: '#FCE8E6', color: '#C5221F' },
  quiz: { bg: '#FEF7E0', color: '#B06000' },
  project: { bg: '#F3E8FD', color: '#7B1FA2' },
  lab: { bg: '#E6F4EA', color: '#137333' },
}

const PRIORITY_CHIPS = {
  low: { bg: '#F1F3F4', color: '#5F6368' },
  medium: { bg: '#FEF7E0', color: '#B06000' },
  high: { bg: '#FCE8E6', color: '#C5221F' },
}

export default function Assignments() {
  const { assignments, courses, addAssignment, deleteAssignment, toggleComplete, fetchAssignments } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')
  const [bulkSelected, setBulkSelected] = useState([])
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [editLoading, setEditLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', courseId: '', type: 'assignment',
    dueDate: '', priority: 'medium', notes: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addAssignment(form)
      setForm({ title: '', courseId: '', type: 'assignment', dueDate: '', priority: 'medium', notes: '' })
      setShowForm(false)
    } finally {
      setLoading(false)
    }
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    setEditLoading(true)
    try {
      const res = await fetch(`http://localhost:5001/api/assignments/${selectedAssignment._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editForm)
      })
      const updated = await res.json()
      setSelectedAssignment(updated)
      await fetchAssignments()
      setEditMode(false)
    } finally {
      setEditLoading(false)
    }
  }

  const openEdit = (a) => {
    setEditForm({
      title: a.title,
      courseId: a.courseId?._id || a.courseId,
      type: a.type,
      dueDate: a.dueDate ? a.dueDate.split('T')[0] : '',
      priority: a.priority,
      notes: a.notes || ''
    })
    setEditMode(true)
  }

  const filtered = assignments.filter(a => {
    if (filter === 'pending') return !a.completed
    if (filter === 'completed') return a.completed
    if (filter === 'upcoming') return !a.completed && !isPast(new Date(a.dueDate))
    if (filter === 'important') return a.priority === 'high'
    return true
  })

  const getDueLabel = (date) => {
    const d = new Date(date)
    if (isToday(d)) return { label: 'Today', bg: '#FEF7E0', color: '#B06000' }
    if (isPast(d)) return { label: 'Overdue', bg: '#FCE8E6', color: '#C5221F' }
    return { label: format(d, 'MMM d'), bg: '#F1F3F4', color: '#5F6368' }
  }

  const toggleBulk = (e, id) => {
    e.stopPropagation()
    setBulkSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleBulkComplete = async () => {
    const allCompleted = bulkSelected.every(id =>
      assignments.find(a => a._id === id)?.completed
    )
    for (const id of bulkSelected) await toggleComplete(id, !allCompleted)
    setBulkSelected([])
  }

  const handleBulkDelete = async () => {
    for (const id of bulkSelected) await deleteAssignment(id)
    setBulkSelected([])
  }

  const getCourse = (a) => courses.find(c => c._id === (a.courseId?._id || a.courseId))
  const isMobile = window.innerWidth < 768

  const inputStyle = {
    width: '100%', border: '1px solid #DADCE0', borderRadius: '8px',
    padding: '8px 12px', fontSize: '13px', outline: 'none', boxSizing: 'border-box'
  }

  return (
    <div style={{ padding: '24px', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
      {/* Main list */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #E8EAED', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '22px', fontWeight: 400, color: '#202124' }}>Assignments</h1>
            <p style={{ color: '#5F6368', fontSize: '13px', marginTop: '4px' }}>
              {assignments.filter(a => !a.completed).length} pending
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{ backgroundColor: '#1A73E8', color: 'white', padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer', flexShrink: 0 }}
          >
            + Add assignment
          </button>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {['all', 'pending', 'upcoming', 'important', 'completed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 16px', borderRadius: '99px', fontSize: '13px', fontWeight: 500,
                cursor: 'pointer', textTransform: 'capitalize',
                backgroundColor: filter === f ? '#E8F0FE' : '#fff',
                color: filter === f ? '#1A73E8' : '#5F6368',
                border: filter === f ? '1px solid #C5D8FB' : '1px solid #DADCE0'
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Add Form */}
        {showForm && (
          <div style={{ background: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
            <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '15px', fontWeight: 500, color: '#202124', marginBottom: '16px' }}>New assignment</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Title</label>
                  <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={inputStyle} placeholder="e.g. Lab 5 Report" required />
                </div>
                <div>
                  <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Course</label>
                  <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} style={inputStyle} required>
                    <option value="">Select course</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={inputStyle}>
                    {['assignment', 'exam', 'quiz', 'project', 'lab'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Due date</label>
                  <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} style={inputStyle}>
                    {['low', 'medium', 'high'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Notes (optional)</label>
                <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={inputStyle} placeholder="Any additional notes..." />
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button type="submit" disabled={loading}
                  style={{ backgroundColor: loading ? '#DADCE0' : '#1A73E8', color: loading ? '#9AA0A6' : 'white', padding: '8px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer' }}>
                  {loading ? 'Adding...' : 'Add assignment'}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  style={{ backgroundColor: '#fff', color: '#3C4043', padding: '8px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, border: '1px solid #DADCE0', cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bulk action bar */}
        {bulkSelected.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '10px 16px', backgroundColor: '#E8F0FE', borderRadius: '8px', marginBottom: '12px', border: '1px solid #C5D8FB', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: '#1A73E8' }}>{bulkSelected.length} selected</span>
            <button onClick={() => setBulkSelected(filtered.map(a => a._id))}
              style={{ fontSize: '13px', color: '#1A73E8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
              Select all {filtered.length}
            </button>
            <div style={{ flex: 1 }} />
            <button onClick={handleBulkComplete}
              style={{ fontSize: '13px', color: '#137333', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
              {bulkSelected.every(id => assignments.find(a => a._id === id)?.completed) ? 'Mark as pending' : 'Mark complete'}
            </button>
            <button
              onClick={async () => {
                for (const id of bulkSelected) {
                  await fetch(`http://localhost:5001/api/assignments/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
                    body: JSON.stringify({ priority: 'high' })
                  })
                }
                await fetchAssignments()
                setBulkSelected([])
              }}
              style={{ fontSize: '13px', color: '#B06000', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
              Mark important
            </button>
            <button onClick={handleBulkDelete}
              style={{ fontSize: '13px', color: '#C5221F', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
              Delete
            </button>
            <button onClick={() => setBulkSelected([])}
              style={{ fontSize: '13px', color: '#5F6368', background: 'none', border: 'none', cursor: 'pointer' }}>
              ✕ Clear
            </button>
          </div>
        )}

        {/* List */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ color: '#5F6368', fontSize: '15px' }}>No assignments here</p>
          </div>
        ) : (
          <div style={{ background: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden' }}>
            {filtered.map((a, i) => {
              const course = getCourse(a)
              const due = getDueLabel(a.dueDate)
              const isBulkSelected = bulkSelected.includes(a._id)
              const isSelected = selectedAssignment?._id === a._id
              const typeChip = TYPE_CHIPS[a.type] || TYPE_CHIPS.assignment

              return (
                <div
                  key={a._id}
                  onClick={() => {
                    if (bulkSelected.length > 0) {
                      toggleBulk({ stopPropagation: () => {} }, a._id)
                    } else {
                      setSelectedAssignment(isSelected ? null : a)
                      setEditMode(false)
                    }
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '12px 16px',
                    borderBottom: i !== filtered.length - 1 ? '1px solid #F1F3F4' : 'none',
                    cursor: 'pointer', transition: 'background 0.15s',
                    backgroundColor: isSelected ? '#F8F9FA' : isBulkSelected ? '#E8F0FE' : '#fff',
                    opacity: a.completed ? 0.6 : 1
                  }}
                  onMouseEnter={e => { if (!isSelected && !isBulkSelected) e.currentTarget.style.backgroundColor = '#F8F9FA' }}
                  onMouseLeave={e => { if (!isSelected && !isBulkSelected) e.currentTarget.style.backgroundColor = '#fff' }}
                >
                  <div
                    onClick={(e) => toggleBulk(e, a._id)}
                    style={{
                      width: '18px', height: '18px', borderRadius: '3px', flexShrink: 0,
                      border: `2px solid ${isBulkSelected ? '#1A73E8' : '#DADCE0'}`,
                      backgroundColor: isBulkSelected ? '#1A73E8' : '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                    }}
                  >
                    {isBulkSelected && (
                      <svg width="10" height="10" fill="white" viewBox="0 0 24 24">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                      </svg>
                    )}
                  </div>

                  {course && (
                    <div style={{ width: '3px', height: '36px', borderRadius: '2px', backgroundColor: course.color, flexShrink: 0 }} />
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: 500, color: a.completed ? '#9AA0A6' : '#202124', textDecoration: a.completed ? 'line-through' : 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {a.priority === 'high' && !a.completed && <span style={{ color: '#EA4335', marginRight: '4px' }}>●</span>}
                      {a.title}
                    </p>
                    <p style={{ fontSize: '12px', color: '#80868B', marginTop: '2px' }}>{course?.name}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '12px', backgroundColor: typeChip.bg, color: typeChip.color }}>
                      {a.type}
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '12px', backgroundColor: due.bg, color: due.color }}>
                      {due.label}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Action / Edit panel */}
      {selectedAssignment && (() => {
        const a = selectedAssignment
        const course = getCourse(a)
        const due = getDueLabel(a.dueDate)
        const typeChip = TYPE_CHIPS[a.type] || TYPE_CHIPS.assignment
        const priorityChip = PRIORITY_CHIPS[a.priority] || PRIORITY_CHIPS.medium

        return (
          <div style={{ width: '100%', maxWidth: isMobile ? '100%' : '280px', flexShrink: 0 }}>
            <div style={{ background: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden', position: isMobile ? 'relative' : 'sticky', top: '24px' }}>

              {/* Panel header */}
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F3F4', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {course && <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: course.color }} />}
                  <span style={{ fontSize: '13px', fontWeight: 500, color: '#202124' }}>{course?.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {!editMode && (
                    <button
                      onClick={() => openEdit(a)}
                      title="Edit"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5F6368', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F3F4'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => { setSelectedAssignment(null); setEditMode(false) }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5F6368', fontSize: '18px', lineHeight: 1 }}
                  >×</button>
                </div>
              </div>

              {/* Edit mode */}
              {editMode ? (
                <form onSubmit={handleEditSave} style={{ padding: '16px' }}>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Title</label>
                    <input type="text" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                      style={{ ...inputStyle, fontSize: '13px' }} required />
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Course</label>
                    <select value={editForm.courseId} onChange={e => setEditForm({ ...editForm, courseId: e.target.value })}
                      style={{ ...inputStyle, fontSize: '13px' }}>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Type</label>
                      <select value={editForm.type} onChange={e => setEditForm({ ...editForm, type: e.target.value })} style={{ ...inputStyle, fontSize: '13px' }}>
                        {['assignment', 'exam', 'quiz', 'project', 'lab'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Priority</label>
                      <select value={editForm.priority} onChange={e => setEditForm({ ...editForm, priority: e.target.value })} style={{ ...inputStyle, fontSize: '13px' }}>
                        {['low', 'medium', 'high'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Due date</label>
                    <input type="date" value={editForm.dueDate} onChange={e => setEditForm({ ...editForm, dueDate: e.target.value })}
                      style={{ ...inputStyle, fontSize: '13px' }} required />
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '12px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Notes</label>
                    <input type="text" value={editForm.notes} onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                      style={{ ...inputStyle, fontSize: '13px' }} placeholder="Optional notes..." />
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="submit" disabled={editLoading}
                      style={{ flex: 1, backgroundColor: editLoading ? '#DADCE0' : '#1A73E8', color: editLoading ? '#9AA0A6' : 'white', padding: '8px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer' }}>
                      {editLoading ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setEditMode(false)}
                      style={{ flex: 1, backgroundColor: '#fff', color: '#3C4043', padding: '8px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, border: '1px solid #DADCE0', cursor: 'pointer' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* View mode */}
                  <div style={{ padding: '16px', borderBottom: '1px solid #F1F3F4' }}>
                    <p style={{ fontSize: '15px', fontWeight: 500, color: '#202124', marginBottom: '10px', textDecoration: a.completed ? 'line-through' : 'none' }}>
                      {a.title}
                    </p>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '12px', backgroundColor: typeChip.bg, color: typeChip.color }}>{a.type}</span>
                      <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '12px', backgroundColor: priorityChip.bg, color: priorityChip.color }}>{a.priority}</span>
                      <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '12px', backgroundColor: due.bg, color: due.color }}>{due.label}</span>
                    </div>
                    {a.notes && <p style={{ fontSize: '12px', color: '#80868B', marginTop: '10px' }}>{a.notes}</p>}
                  </div>

                  {/* Actions */}
                  <div style={{ padding: '8px' }}>
                    {[
                      {
                        icon: <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>,
                        label: a.completed ? 'Mark as pending' : 'Mark as complete',
                        color: '#137333',
                        action: async () => { await toggleComplete(a._id, !a.completed); setSelectedAssignment({ ...a, completed: !a.completed }) }
                      },
                      {
                        icon: <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>,
                        label: 'Edit assignment',
                        color: '#1A73E8',
                        action: () => openEdit(a)
                      },
                      {
                        icon: <path d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/>,
                        label: a.priority === 'high' ? 'Remove important' : 'Mark as important',
                        color: '#B06000',
                        action: async () => {
                          const newPriority = a.priority === 'high' ? 'medium' : 'high'
                          const res = await fetch(`http://localhost:5001/api/assignments/${a._id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
                            body: JSON.stringify({ priority: newPriority })
                          })
                          const updated = await res.json()
                          setSelectedAssignment(updated)
                          await fetchAssignments()
                        }
                      },
                      {
                        icon: <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>,
                        label: 'Delete',
                        color: '#C5221F',
                        action: async () => { await deleteAssignment(a._id); setSelectedAssignment(null) }
                      },
                    ].map((item, idx) => (
                      <button
                        key={idx}
                        onClick={item.action}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '12px',
                          width: '100%', padding: '10px 12px', borderRadius: '8px',
                          background: 'none', border: 'none', cursor: 'pointer',
                          fontSize: '13px', fontWeight: 500, color: item.color,
                          transition: 'background 0.15s', textAlign: 'left'
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F8F9FA'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <svg width="16" height="16" fill={item.color} viewBox="0 0 24 24">{item.icon}</svg>
                        {item.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )
      })()}
    </div>
  )
}