import useStore from '../store/useStore'
import { format, isThisWeek, isPast, addDays, startOfWeek, isSameDay } from 'date-fns'

const WEEKS_TO_SHOW = 16

export default function Overview() {
  const { assignments, courses, user } = useStore()

  const pending = assignments.filter(a => !a.completed)
  const overdue = assignments.filter(a => !a.completed && isPast(new Date(a.dueDate)))
  const thisWeek = assignments.filter(a => !a.completed && isThisWeek(new Date(a.dueDate)))
  const upcoming = assignments
    .filter(a => !a.completed)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5)

  const today = new Date()
  const heatmapStart = addDays(startOfWeek(today), -WEEKS_TO_SHOW * 7)
  const heatmapDays = Array.from({ length: WEEKS_TO_SHOW * 7 }, (_, i) => {
    const date = addDays(heatmapStart, i)
    const count = assignments.filter(a => isSameDay(new Date(a.dueDate), date)).length
    return { date, count }
  })

  const getHeatColor = (count) => {
    if (count === 0) return '#E8EAED'
    if (count === 1) return '#B3D1F7'
    if (count === 2) return '#6AA9F0'
    if (count === 3) return '#1A73E8'
    return '#0D47A1'
  }

  const getCourse = (a) =>
    courses.find(c => c._id === (a.courseId?._id || a.courseId))

  const stats = [
    { label: 'Courses', value: courses.length, color: '#1A73E8', bg: '#E8F0FE' },
    { label: 'Pending', value: pending.length, color: '#B06000', bg: '#FEF7E0' },
    { label: 'This Week', value: thisWeek.length, color: '#137333', bg: '#E6F4EA' },
    { label: 'Overdue', value: overdue.length, color: '#C5221F', bg: '#FCE8E6' },
  ]

  return (
    <div style={{ padding: '24px', maxWidth: '1200px' }}>
      {/* Header */}
      <div style={{ paddingBottom: '16px', borderBottom: '1px solid #E8EAED', marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '22px', fontWeight: 400, color: '#202124' }}>
          Hello, {user?.name?.split(' ')[0]}
        </h1>
        <p style={{ color: '#5F6368', fontSize: '13px', marginTop: '4px' }}>
          {format(new Date(), 'EEEE, MMMM d')} · {pending.length} task{pending.length !== 1 ? 's' : ''} pending
        </p>
      </div>

      {/* Stats — auto responsive grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {stats.map((s) => (
          <div key={s.label} style={{ backgroundColor: s.bg, borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontSize: '28px', fontFamily: 'Google Sans, sans-serif', fontWeight: 400, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: '#5F6368', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Cards — stack on mobile */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {/* Upcoming deadlines */}
        <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F3F4' }}>
            <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '13px', fontWeight: 500, color: '#202124' }}>Upcoming deadlines</h2>
          </div>
          {upcoming.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p style={{ color: '#5F6368', fontSize: '13px' }}>All caught up!</p>
            </div>
          ) : (
            <div>
              {upcoming.map((a) => {
                const course = getCourse(a)
                const due = new Date(a.dueDate)
                const daysLeft = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24))
                return (
                  <div key={a._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', borderBottom: '1px solid #F1F3F4' }}>
                    <div style={{ width: '3px', height: '36px', borderRadius: '2px', flexShrink: 0, backgroundColor: course?.color || '#1A73E8' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '13px', fontWeight: 500, color: '#202124', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</p>
                      <p style={{ fontSize: '12px', color: '#5F6368' }}>{course?.name}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span style={{
                        fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '12px',
                        backgroundColor: daysLeft < 0 ? '#FCE8E6' : daysLeft <= 2 ? '#FEF7E0' : '#E6F4EA',
                        color: daysLeft < 0 ? '#C5221F' : daysLeft <= 2 ? '#B06000' : '#137333'
                      }}>
                        {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? 'Today' : daysLeft === 1 ? 'Tomorrow' : `${daysLeft}d left`}
                      </span>
                      <p style={{ fontSize: '11px', color: '#9AA0A6', marginTop: '4px' }}>{format(due, 'MMM d')}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Course progress */}
        <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F3F4' }}>
            <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '13px', fontWeight: 500, color: '#202124' }}>Course progress</h2>
          </div>
          {courses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p style={{ color: '#5F6368', fontSize: '13px' }}>No courses yet</p>
            </div>
          ) : (
            <div style={{ padding: '8px 16px' }}>
              {courses.map((course) => {
                const total = assignments.filter(a => (a.courseId?._id || a.courseId) === course._id).length
                const done = assignments.filter(a => (a.courseId?._id || a.courseId) === course._id && a.completed).length
                const pct = total === 0 ? 0 : Math.round((done / total) * 100)
                return (
                  <div key={course._id} style={{ padding: '10px 0', borderBottom: '1px solid #F1F3F4' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: course.color }} />
                        <span style={{ fontSize: '13px', fontWeight: 500, color: '#202124' }}>{course.name}</span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#5F6368' }}>{done}/{total} done</span>
                    </div>
                    <div style={{ height: '4px', backgroundColor: '#F1F3F4', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '4px', borderRadius: '2px', width: `${pct}%`, backgroundColor: course.color, transition: 'width 0.5s' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Workload Heatmap */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', padding: '20px' }}>
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '13px', fontWeight: 500, color: '#202124' }}>Workload heatmap</h2>
          <p style={{ fontSize: '12px', color: '#5F6368', marginTop: '2px' }}>Assignment density over the past 16 weeks</p>
        </div>
        <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', paddingBottom: '8px' }}>
          {Array.from({ length: WEEKS_TO_SHOW }, (_, wi) => (
            <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {Array.from({ length: 7 }, (_, di) => {
                const cell = heatmapDays[wi * 7 + di]
                return (
                  <div
                    key={di}
                    title={`${format(cell.date, 'MMM d')} — ${cell.count} assignment${cell.count !== 1 ? 's' : ''}`}
                    style={{ width: '14px', height: '14px', borderRadius: '3px', backgroundColor: getHeatColor(cell.count), cursor: 'pointer', flexShrink: 0 }}
                  />
                )
              })}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
          <span style={{ fontSize: '12px', color: '#5F6368' }}>Less</span>
          {['#E8EAED', '#B3D1F7', '#6AA9F0', '#1A73E8', '#0D47A1'].map(c => (
            <div key={c} style={{ width: '14px', height: '14px', borderRadius: '3px', backgroundColor: c }} />
          ))}
          <span style={{ fontSize: '12px', color: '#5F6368' }}>More</span>
        </div>
      </div>
    </div>
  )
}