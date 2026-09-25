import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'
import api from '../api/axios'

export default function Profile() {
  const { user, logout } = useStore()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('profile')
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' })
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [profileMsg, setProfileMsg] = useState({ text: '', type: '' })
  const [passwordMsg, setPasswordMsg] = useState({ text: '', type: '' })
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setProfileLoading(true)
    setProfileMsg({ text: '', type: '' })
    try {
      const res = await api.put('/auth/profile', profileForm)
      const updated = res.data
      localStorage.setItem('user', JSON.stringify({ id: updated._id, name: updated.name, email: updated.email }))
      useStore.setState({ user: { id: updated._id, name: updated.name, email: updated.email } })
      setProfileMsg({ text: 'Profile updated successfully', type: 'success' })
    } catch (err) {
      setProfileMsg({ text: err.response?.data?.message || 'Update failed', type: 'error' })
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSave = async (e) => {
    e.preventDefault()
    setPasswordMsg({ text: '', type: '' })
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return setPasswordMsg({ text: 'New passwords do not match', type: 'error' })
    }
    if (passwordForm.newPassword.length < 6) {
      return setPasswordMsg({ text: 'Password must be at least 6 characters', type: 'error' })
    }
    setPasswordLoading(true)
    try {
      await api.put('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })
      setPasswordMsg({ text: 'Password changed successfully', type: 'success' })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPasswordMsg({ text: err.response?.data?.message || 'Failed to change password', type: 'error' })
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const inputStyle = {
    width: '100%', border: '1px solid #DADCE0', borderRadius: '8px',
    padding: '10px 12px', fontSize: '14px', outline: 'none',
    boxSizing: 'border-box', color: '#202124'
  }

  const tabs = ['profile', 'password']

  return (
    <div style={{ padding: '24px', maxWidth: '600px' }}>
      {/* Header */}
      <div style={{ paddingBottom: '16px', borderBottom: '1px solid #E8EAED', marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '22px', fontWeight: 400, color: '#202124' }}>Account</h1>
        <p style={{ color: '#5F6368', fontSize: '13px', marginTop: '4px' }}>Manage your profile and security settings</p>
      </div>

      {/* Avatar + name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#1A73E8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: 'white', fontSize: '24px', fontWeight: 600, fontFamily: 'Google Sans, sans-serif' }}>{initials}</span>
        </div>
        <div>
          <p style={{ fontSize: '20px', fontWeight: 500, color: '#202124', fontFamily: 'Google Sans, sans-serif' }}>{user?.name}</p>
          <p style={{ fontSize: '14px', color: '#5F6368', marginTop: '2px' }}>{user?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', borderBottom: '1px solid #E8EAED' }}>
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: '14px', fontWeight: 500, textTransform: 'capitalize',
              color: activeTab === tab ? '#1A73E8' : '#5F6368',
              borderBottom: activeTab === tab ? '2px solid #1A73E8' : '2px solid transparent',
              transition: 'all 0.15s', marginBottom: '-1px'
            }}
          >
            {tab === 'password' ? 'Security' : 'Profile'}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', padding: '24px' }}>
          <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '15px', fontWeight: 500, color: '#202124', marginBottom: '20px' }}>Personal information</h2>
          <form onSubmit={handleProfileSave}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Full name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                style={inputStyle}
                required
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Email address</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                style={inputStyle}
                required
              />
            </div>

            {profileMsg.text && (
              <div style={{
                padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px',
                backgroundColor: profileMsg.type === 'success' ? '#E6F4EA' : '#FCE8E6',
                color: profileMsg.type === 'success' ? '#137333' : '#C5221F',
                border: `1px solid ${profileMsg.type === 'success' ? '#C8E6C9' : '#FFCDD2'}`
              }}>
                {profileMsg.text}
              </div>
            )}

            <button
              type="submit"
              disabled={profileLoading}
              style={{ backgroundColor: profileLoading ? '#DADCE0' : '#1A73E8', color: profileLoading ? '#9AA0A6' : 'white', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
            >
              {profileLoading ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'password' && (
        <div style={{ backgroundColor: '#fff', border: '1px solid #E8EAED', borderRadius: '12px', padding: '24px' }}>
          <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '15px', fontWeight: 500, color: '#202124', marginBottom: '20px' }}>Change password</h2>
          <form onSubmit={handlePasswordSave}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Current password</label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                style={inputStyle}
                placeholder="••••••••"
                required
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>New password</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                style={inputStyle}
                placeholder="••••••••"
                minLength={6}
                required
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '13px', color: '#5F6368', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Confirm new password</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                style={inputStyle}
                placeholder="••••••••"
                required
              />
            </div>

            {passwordMsg.text && (
              <div style={{
                padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px',
                backgroundColor: passwordMsg.type === 'success' ? '#E6F4EA' : '#FCE8E6',
                color: passwordMsg.type === 'success' ? '#137333' : '#C5221F',
                border: `1px solid ${passwordMsg.type === 'success' ? '#C8E6C9' : '#FFCDD2'}`
              }}>
                {passwordMsg.text}
              </div>
            )}

            <button
              type="submit"
              disabled={passwordLoading}
              style={{ backgroundColor: passwordLoading ? '#DADCE0' : '#1A73E8', color: passwordLoading ? '#9AA0A6' : 'white', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
            >
              {passwordLoading ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </div>
      )}

      {/* Danger zone */}
      <div style={{ backgroundColor: '#fff', border: '1px solid #FFCDD2', borderRadius: '12px', padding: '20px', marginTop: '24px' }}>
        <h2 style={{ fontFamily: 'Google Sans, sans-serif', fontSize: '14px', fontWeight: 500, color: '#C5221F', marginBottom: '8px' }}>Sign out</h2>
        <p style={{ fontSize: '13px', color: '#5F6368', marginBottom: '16px' }}>Sign out of your account on this device.</p>
        <button
          onClick={handleLogout}
          style={{ backgroundColor: '#fff', color: '#C5221F', padding: '8px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 500, border: '1px solid #FFCDD2', cursor: 'pointer' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FCE8E6'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff'}
        >
          Sign out
        </button>
      </div>
    </div>
  )
}