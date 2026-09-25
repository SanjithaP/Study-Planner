import { useState } from 'react'
import useStore from '../store/useStore'
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, addMonths, subMonths, isSameMonth, isSameDay, isToday
} from 'date-fns'

export default function Calendar() {
  const { assignments, courses } = useStore()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selected, setSelected] = useState(new Date())
  const [showPanel, setShowPanel] = useState(false)

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)

  const getAssignmentsForDay = (day) =>
    assignments.filter(a => isSameDay(new Date(a.dueDate), day))

  const getCourse = (a) =>
    courses.find(c => c._id === (a.courseId?._id || a.courseId))

  const rows = []
  let day = startDate
  while (day <= endDate) {
    const week = []
    for (let i = 0; i < 7; i++) {
      week.push(new Date(day))
      day = addDays(day, 1)
    }
    rows.push(week)
  }

  const selectedAssignments = getAssignmentsForDay(selected)

  const handleDayClick = (day) => {
    setSelected(day)
    setShowPanel(true)
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #E8EAED', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '22px', fontWeight: 400, color: '#202124' }}>
          {format(currentMonth, 'MMMM yyyy')}
        </h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            style={{ padding: '6px 12px', border: '1px solid #DADCE0', borderRadius: '8px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '14px', color: '#3C4043' }}>←</button>
          <button onClick={() => setCurrentMonth(new Date())}
            style={{ padding: '6px 12px', border: '1px solid #DADCE0', borderRadius: '8px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 500, color: '#3C4043' }}>Today</button>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            style={{ padding: '6px 12px', border: '1px solid #DADCE0', borderRadius: '8px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '14px', color: '#3C4043' }}>→</button>
        </div>
      </div>

      {/* Main layout — side by side on desktop, stacked on mobile */}
      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
        {/* Calendar grid */}
        <div style={{ flex: 1, minWidth: '280px' }}>
          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '4px' }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '12px', fontWeight: 500, color: '#5F6368', padding: '8px 0' }}>{d}</div>
            ))}
          </div>

          {/* Grid */}
          <div style={{ border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#fff' }}>
            {rows.map((week, wi) => (
              <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                {week.map((day, di) => {
                  const dayAssignments = getAssignmentsForDay(day)
                  const isCurrentMonth = isSameMonth(day, currentMonth)
                  const isSelectedDay = isSameDay(day, selected)
                  const isTodayDate = isToday(day)

                  return (
                    <div
                      key={di}
                      onClick={() => handleDayClick(day)}
                      style={{
                        minHeight: '80px', padding: '6px',
                        borderBottom: wi < rows.length - 1 ? '1px solid #F1F3F4' : 'none',
                        borderRight: di < 6 ? '1px solid #F1F3F4' : 'none',
                        cursor: 'pointer',
                        backgroundColor: isSelectedDay ? '#E8F0FE' : '#fff',
                        opacity: isCurrentMonth ? 1 : 0.35,
                        transition: 'background 0.15s'
                      }}
                      onMouseEnter={e => { if (!isSelectedDay) e.currentTarget.style.backgroundColor = '#F8F9FA' }}
                      onMouseLeave={e => { if (!isSelectedDay) e.currentTarget.style.backgroundColor = '#fff' }}
                    >
                      <div style={{
                        width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px',
                        backgroundColor: isTodayDate ? '#1A73E8' : 'transparent',
                        fontSize: '12px', fontWeight: 500,
                        color: isTodayDate ? '#fff' : isSelectedDay ? '#1A73E8' : '#3C4043'
                      }}>
                        {format(day, 'd')}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {dayAssignments.slice(0, 2).map((a) => {
                          const course = getCourse(a)
                          return (
                            <div key={a._id} style={{
                              fontSize: '11px', padding: '1px 6px', borderRadius: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                              backgroundColor: (course?.color || '#1A73E8') + '20',
                              color: course?.color || '#1A73E8',
                            }}>
                              {a.title}
                            </div>
                          )
                        })}
                        {dayAssignments.length > 2 && (
                          <div style={{ fontSize: '11px', color: '#5F6368', paddingLeft: '4px' }}>+{dayAssignments.length - 2} more</div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Selected day panel */}
        {(showPanel || window.innerWidth >= 768) && (
          <div style={{ width: '100%', maxWidth: '260px', flexShrink: 0 }}>
            <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden', position: 'sticky', top: '24px' }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F3F4', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '14px', fontWeight: 500, color: '#202124' }}>{format(selected, 'EEEE')}</h2>
                  <p style={{ fontSize: '12px', color: '#5F6368', marginTop: '2px' }}>{format(selected, 'MMMM d, yyyy')}</p>
                </div>
                <button onClick={() => setShowPanel(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5F6368', fontSize: '18px', lineHeight: 1, display: window.innerWidth < 768 ? 'block' : 'none' }}>×</button>
              </div>

              {selectedAssignments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px' }}>
                  <p style={{ color: '#5F6368', fontSize: '13px' }}>Nothing due</p>
                </div>
              ) : (
                <div>
                  {selectedAssignments.map((a) => {
                    const course = getCourse(a)
                    return (
                      <div key={a._id} style={{ padding: '12px 16px', borderBottom: '1px solid #F1F3F4', display: 'flex', gap: '10px' }}>
                        <div style={{ width: '3px', borderRadius: '2px', flexShrink: 0, backgroundColor: course?.color || '#1A73E8', alignSelf: 'stretch', minHeight: '32px' }} />
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: 500, color: a.completed ? '#9AA0A6' : '#202124', textDecoration: a.completed ? 'line-through' : 'none' }}>{a.title}</p>
                          <p style={{ fontSize: '12px', color: '#5F6368', marginTop: '2px' }}>{course?.name}</p>
                          <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '12px', backgroundColor: '#F1F3F4', color: '#5F6368', fontWeight: 500 }}>{a.type}</span>
                            <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '12px', fontWeight: 500,
                              backgroundColor: a.priority === 'high' ? '#FCE8E6' : a.priority === 'medium' ? '#FEF7E0' : '#F1F3F4',
                              color: a.priority === 'high' ? '#C5221F' : a.priority === 'medium' ? '#B06000' : '#5F6368'
                            }}>{a.priority}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}