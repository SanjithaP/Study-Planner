import { useState, useEffect } from 'react'
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'
import Courses from '../components/Courses'
import Calendar from '../components/Calendar'
import Assignments from '../components/Assignments'
import Overview from '../components/Overview'
import PDFUploader from '../components/PDFUploader'
import Profile from '../pages/Profile'

const NAV = [
  { to: '/', label: 'Overview', end: true, icon: <path d="M3 13h1v7c0 .55.45 1 1 1h4v-5h4v5h4c.55 0 1-.45 1-1v-7h1l-8-8-8 8zm5 6v-5h4v5H8z"/> },
  { to: '/courses', label: 'Courses', icon: <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/> },
  { to: '/assignments', label: 'Assignments', icon: <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/> },
  { to: '/calendar', label: 'Calendar', icon: <path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"/> },
  { to: '/syllabus', label: 'Syllabus Import', icon: <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/> },
  { to: '/profile', label: 'Profile', icon: <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/> },
]

export default function Dashboard() {
  const { user, logout, fetchCourses, fetchAssignments } = useStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    fetchCourses()
    fetchAssignments()
  }, [])

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (!mobile) setSidebarOpen(true)
      else setSidebarOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleNavClick = () => {
    if (isMobile) setSidebarOpen(false)
  }

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const HamburgerBtn = ({ onClick }) => (
    <button
      onClick={onClick}
      style={{ width: '40px', height: '40px', borderRadius: '50%', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5F6368', flexShrink: 0 }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F3F4'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
    >
      <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
        <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
      </svg>
    </button>
  )

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8F9FA', display: 'flex', position: 'relative' }}>

      {/* Mobile overlay backdrop */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 30 }}
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: '256px',
        minWidth: '256px',
        backgroundColor: '#fff',
        borderRight: '1px solid #E8EAED',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        zIndex: 40,
        // On mobile: fixed overlay, on desktop: static
        ...(isMobile ? {
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s ease',
          boxShadow: sidebarOpen ? '2px 0 8px rgba(0,0,0,0.15)' : 'none',
        } : {
          position: 'relative',
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          marginLeft: sidebarOpen ? '0' : '-256px',
          transition: 'all 0.25s ease',
          overflow: 'hidden',
        })
      }}>
        {/* Logo row with hamburger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderBottom: '1px solid #E8EAED', flexShrink: 0 }}>
          <HamburgerBtn onClick={() => setSidebarOpen(false)} />
          <div style={{ width: '28px', height: '28px', backgroundColor: '#1A73E8', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="14" height="14" fill="white" viewBox="0 0 24 24">
              <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '17px', fontWeight: 500, color: '#202124', whiteSpace: 'nowrap' }}>
            StudyPlanner
          </span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '8px', display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto' }}>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={handleNavClick}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '10px 12px', borderRadius: '24px',
                fontSize: '14px', fontWeight: 500,
                textDecoration: 'none', whiteSpace: 'nowrap',
                transition: 'background 0.15s',
                backgroundColor: isActive ? '#E8F0FE' : 'transparent',
                color: isActive ? '#1A73E8' : '#3C4043',
              })}
              onMouseEnter={e => {
                if (!e.currentTarget.style.backgroundColor.includes('E8F0FE'))
                  e.currentTarget.style.backgroundColor = '#F1F3F4'
              }}
              onMouseLeave={e => {
                if (!e.currentTarget.style.backgroundColor.includes('E8F0FE'))
                  e.currentTarget.style.backgroundColor = 'transparent'
              }}
            >
              {({ isActive }) => (
                <>
                  <svg width="20" height="20" fill={isActive ? '#1A73E8' : '#5F6368'} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                    {item.icon}
                  </svg>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
            <div
            onClick={() => navigate('/profile')}
            style={{ padding: '12px', borderTop: '1px solid #E8EAED', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0, cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F1F3F4'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
            >
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#1A73E8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ color: 'white', fontSize: '12px', fontWeight: 600 }}>{initials}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '13px', fontWeight: 500, color: '#202124', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{user?.name}</p>
                <p style={{ fontSize: '11px', color: '#5F6368', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{user?.email}</p>
            </div>
            <svg width="16" height="16" fill="#9AA0A6" viewBox="0 0 24 24">
                <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/>
            </svg>
            </div>
            </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', minWidth: 0, display: 'flex', flexDirection: 'column', width: '100%' }}>
        {/* Top bar — always visible on mobile, only when sidebar closed on desktop */}
        {(isMobile || !sidebarOpen) && (
          <div style={{ height: '52px', borderBottom: '1px solid #E8EAED', display: 'flex', alignItems: 'center', padding: '0 8px', gap: '8px', backgroundColor: '#fff', position: 'sticky', top: 0, zIndex: 10, flexShrink: 0 }}>
            <HamburgerBtn onClick={() => setSidebarOpen(true)} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '28px', height: '28px', backgroundColor: '#1A73E8', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" fill="white" viewBox="0 0 24 24">
                  <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/>
                </svg>
              </div>
              <span style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '17px', fontWeight: 500, color: '#202124' }}>StudyPlanner</span>
            </div>
          </div>
        )}

        {/* Page content */}
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/assignments" element={<Assignments />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/syllabus" element={<PDFUploader />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}