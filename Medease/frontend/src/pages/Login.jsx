import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, getErrorMessage, saveTokens } from '../api'

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await apiFetch('/api/users/login/', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(getErrorMessage(data, 'Invalid username or password.'))
        return
      }
      saveTokens({ access: data.access, refresh: data.refresh })
      await onLoginSuccess()
      navigate('/medicines')
    } catch {
      setError('Unable to reach server. Make sure Django is running.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container" style={{ maxWidth: 440, paddingTop: 48 }}>
      <div className="card">
        <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Welcome Back</h1>
        <p className="med-meta" style={{ marginTop: 0, marginBottom: 20 }}>
          Sign in to access your cart, orders, and Prescription Medicines.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Priya or Arjun"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="med-meta" style={{ marginTop: 18, textAlign: 'center' }}>
          New to MedEase?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
