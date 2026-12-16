import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, getErrorMessage } from '../../api'

export default function RegisterForm() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [userType, setUserType] = useState('customer')
  const [preferredCategory, setPreferredCategory] = useState('Pain Relief')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const res = await apiFetch('/api/users/register/', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          password,
          user_type: userType,
          preferred_category: userType === 'customer' ? preferredCategory : '',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not create account.'))
        return
      }
      navigate('/login')
    } catch {
      setError('Unable to reach server.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container" style={{ maxWidth: 460, paddingTop: 40 }}>
      <div className="card">
        <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Create Account</h1>
        <p className="med-meta" style={{ marginTop: 0, marginBottom: 20 }}>
          Join MedEase as a customer or a pharmacy partner.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reg-username">Username</label>
            <input
              id="reg-username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Email (optional)</label>
            <input
              id="reg-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-type">Account Type</label>
            <select
              id="reg-type"
              className="select"
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="pharmacy">Pharmacy</option>
            </select>
          </div>

          {userType === 'customer' && (
            <div className="form-group">
              <label htmlFor="reg-category">Category</label>
              <select
                id="reg-category"
                className="select"
                value={preferredCategory}
                onChange={(e) => setPreferredCategory(e.target.value)}
              >
                <option value="Pain Relief">Pain Relief</option>
                <option value="Vitamins">Vitamins</option>
                <option value="Cold & Cough">Cold & Cough</option>
                <option value="Skin Care">Skin Care</option>
                <option value="Baby Care">Baby Care</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              type="password"
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="med-meta" style={{ marginTop: 18, textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}
