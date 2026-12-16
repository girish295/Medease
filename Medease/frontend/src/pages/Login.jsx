import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiShield } from 'react-icons/fi'
import { apiFetch, getErrorMessage, saveTokens } from '../api'

const DEMO_ACCOUNTS = [
  { label: 'Customer (Arjun)', user: 'Arjun', pass: 'secret123' },
  { label: 'Pharmacy (Priya)', user: 'Priya', pass: 'secret123' },
  { label: 'Pain Relief (Rohan)', user: 'rohan_pain', pass: 'secret123' },
  { label: 'Baby Care (Sneha)', user: 'sneha_baby', pass: 'secret123' },
]

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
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
      const userData = await onLoginSuccess()
      navigate(userData?.user_type === 'pharmacy' ? '/pharmacy' : '/')
    } catch {
      setError('Unable to reach server. Make sure Django is running.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-showcase">
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,255,255,0.16)',
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: '0.78rem',
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            <FiShield size={14} /> Secure JWT Session
          </div>
          <h1 style={{ color: '#fff', fontSize: '1.9rem', marginBottom: 10 }}>
            Welcome Back to MedEase
          </h1>
          <p style={{ opacity: 0.9, fontSize: '0.95rem', margin: 0 }}>
            Sign in to unlock Prescription Medicines, sync your cart across tabs,
            track live orders, or manage your pharmacy dashboard.
          </p>
        </div>

        <div style={{ marginTop: 28 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.85, marginBottom: 10 }}>
            Quick Fill Demo Accounts:
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.user}
                type="button"
                className="demo-chip"
                onClick={() => {
                  setUsername(acc.user)
                  setPassword(acc.pass)
                  setError('')
                }}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Sign In</h2>
        <p className="med-meta" style={{ marginTop: 0, marginBottom: 20 }}>
          Enter your MedEase credentials below.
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
            <div className="input-icon-wrap">
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                className="input"
                style={{ paddingRight: 40 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
              <button
                type="button"
                className="input-eye-btn"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <FiEyeOff size={17} /> : <FiEye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 8 }}
            disabled={submitting}
          >
            <FiLock size={15} />
            {submitting ? 'Signing in...' : 'Sign In'}
            <FiArrowRight size={15} />
          </button>
        </form>

        <p className="med-meta" style={{ marginTop: 20, textAlign: 'center', marginBottom: 0 }}>
          New to MedEase?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
