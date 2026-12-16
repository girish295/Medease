import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiActivity,
  FiCheck,
  FiEye,
  FiEyeOff,
  FiShoppingBag,
  FiUser,
} from 'react-icons/fi'
import { apiFetch, getErrorMessage } from '../../api'

export default function RegisterForm() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [userType, setUserType] = useState('customer')
  const [preferredCategory, setPreferredCategory] = useState('Pain Relief')

  const [shopName, setShopName] = useState('')
  const [licenseNumber, setLicenseNumber] = useState('')
  const [shopPhone, setShopPhone] = useState('')
  const [shopAddress, setShopAddress] = useState('')
  const [shopCity, setShopCity] = useState('')
  const [shopState, setShopState] = useState('')
  const [shopPincode, setShopPincode] = useState('')

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const payload = {
      username,
      email,
      password,
      user_type: userType,
      preferred_category: userType === 'customer' ? preferredCategory : '',
    }

    if (userType === 'pharmacy') {
      payload.shop_name = shopName
      payload.license_number = licenseNumber
      payload.shop_phone = shopPhone
      payload.shop_address = shopAddress
      payload.shop_city = shopCity
      payload.shop_state = shopState
      payload.shop_pincode = shopPincode
    }

    setSubmitting(true)
    try {
      const res = await apiFetch('/api/users/register/', {
        method: 'POST',
        body: JSON.stringify(payload),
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
            <FiActivity size={14} /> Join MedEase
          </div>
          <h1 style={{ color: '#fff', fontSize: '1.9rem', marginBottom: 10 }}>
            One Platform for Buyers &amp; Pharmacies
          </h1>
          <p style={{ opacity: 0.9, fontSize: '0.95rem' }}>
            Create a <strong>Customer</strong> account to order medicines and track deliveries,
            or a <strong>Pharmacy</strong> seller account with your shop address and drug license.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 10, marginTop: 24 }}>
          <div
            style={{
              background: 'rgba(255,255,255,0.12)',
              borderRadius: 10,
              padding: '10px 14px',
              fontSize: '0.85rem',
            }}
          >
            <strong>Customer:</strong> Access Prescription Medicines, persistent Cart &amp; Orders.
          </div>
          <div
            style={{
              background: 'rgba(255,255,255,0.12)',
              borderRadius: 10,
              padding: '10px 14px',
              fontSize: '0.85rem',
            }}
          >
            <strong>Pharmacy Seller:</strong> Register your shop, license &amp; address to list medicines and fulfill orders.
          </div>
        </div>
      </div>

      <div className="auth-card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Create Account</h2>
        <p className="med-meta" style={{ marginTop: 0, marginBottom: 16 }}>
          Choose your account type to get started.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="role-grid">
            <button
              type="button"
              className={`role-card ${userType === 'customer' ? 'active' : ''}`}
              onClick={() => setUserType('customer')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700 }}>
                <FiUser size={16} /> Customer
              </div>
              <div className="med-meta" style={{ marginTop: 3 }}>
                Buy &amp; track medicines
              </div>
            </button>

            <button
              type="button"
              className={`role-card ${userType === 'pharmacy' ? 'active' : ''}`}
              onClick={() => setUserType('pharmacy')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700 }}>
                <FiShoppingBag size={16} /> Pharmacy
              </div>
              <div className="med-meta" style={{ marginTop: 3 }}>
                Sell &amp; manage orders
              </div>
            </button>
          </div>

          <div className="form-group">
            <label htmlFor="reg-username">Username</label>
            <input
              id="reg-username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a unique username"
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
              placeholder="you@example.com"
            />
          </div>

          {userType === 'customer' && (
            <div className="form-group">
              <label htmlFor="reg-category">Preferred Category</label>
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

          {userType === 'pharmacy' && (
            <div
              style={{
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 14,
                marginBottom: 14,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10, color: 'var(--primary-hover)' }}>
                Pharmacy / Seller Details
              </div>

              <div className="form-group">
                <label htmlFor="reg-shop-name">Shop / Pharmacy Name</label>
                <input
                  id="reg-shop-name"
                  className="input"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. MedEase Central Pharmacy"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label htmlFor="reg-license">Drug License No.</label>
                  <input
                    id="reg-license"
                    className="input"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="e.g. DL-HYD-2024-8812"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="reg-shop-phone">Shop Phone</label>
                  <input
                    id="reg-shop-phone"
                    className="input"
                    value={shopPhone}
                    onChange={(e) => setShopPhone(e.target.value)}
                    placeholder="e.g. 9876501234"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-shop-address">Shop Address</label>
                <input
                  id="reg-shop-address"
                  className="input"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder="Street, building / landmark"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="reg-shop-city">City</label>
                  <input
                    id="reg-shop-city"
                    className="input"
                    value={shopCity}
                    onChange={(e) => setShopCity(e.target.value)}
                    placeholder="Hyderabad"
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="reg-shop-state">State</label>
                  <input
                    id="reg-shop-state"
                    className="input"
                    value={shopState}
                    onChange={(e) => setShopState(e.target.value)}
                    placeholder="Telangana"
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="reg-shop-pincode">Pincode</label>
                  <input
                    id="reg-shop-pincode"
                    className="input"
                    value={shopPincode}
                    onChange={(e) => setShopPincode(e.target.value)}
                    placeholder="500033"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <div className="input-icon-wrap">
              <input
                id="reg-password"
                type={showPass ? 'text' : 'password'}
                className="input"
                style={{ paddingRight: 40 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <div className="form-group">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              type={showPass ? 'text' : 'password'}
              className="input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {confirmPassword.length > 0 && (
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: passwordsMatch ? 'var(--success)' : 'var(--danger)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {passwordsMatch ? <><FiCheck size={13} /> Passwords match</> : 'Passwords do not match'}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : `Register as ${userType === 'pharmacy' ? 'Pharmacy' : 'Customer'}`}
          </button>
        </form>

        <p className="med-meta" style={{ marginTop: 18, textAlign: 'center', marginBottom: 0 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
