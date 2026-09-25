import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const register = useStore((s) => s.register)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(name, email, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-google-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-google-blue rounded-xl mb-4">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/>
            </svg>
          </div>
          <h1 className="font-google text-2xl text-google-gray-900 font-normal">StudyPlanner</h1>
          <p className="text-google-gray-700 text-sm mt-1">Create your account</p>
        </div>

        <div className="bg-white rounded-xl border border-google-gray-300 p-8">
          {error && (
            <div className="bg-google-red-light border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-google-gray-700 mb-1.5 block font-medium">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white text-google-gray-900 rounded-lg px-4 py-2.5 border border-google-gray-300 focus:outline-none focus:border-google-blue focus:ring-1 focus:ring-google-blue transition text-sm"
                placeholder="Your name"
                required
              />
            </div>

            <div>
              <label className="text-sm text-google-gray-700 mb-1.5 block font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white text-google-gray-900 rounded-lg px-4 py-2.5 border border-google-gray-300 focus:outline-none focus:border-google-blue focus:ring-1 focus:ring-google-blue transition text-sm"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="text-sm text-google-gray-700 mb-1.5 block font-medium">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white text-google-gray-900 rounded-lg px-4 py-2.5 border border-google-gray-300 focus:outline-none focus:border-google-blue focus:ring-1 focus:ring-google-blue transition text-sm"
                placeholder="••••••••"
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-google-blue hover:bg-google-blue-dark disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition text-sm mt-2"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-google-gray-700 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-google-blue hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}