import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, getErrorMessage } from '../api'

export default function Checkout({ cart, onOrderPlaced, notify }) {
  const navigate = useNavigate()
  const items = cart.items || []
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [doctorName, setDoctorName] = useState('')
  const [address, setAddress] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateAddr = (field, value) => {
    setAddress((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await apiFetch('/api/orders/checkout/', {
        method: 'POST',
        body: JSON.stringify({
          payment_method: paymentMethod,
          doctor_name: doctorName,
          address,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not place order.'))
        return
      }
      await onOrderPlaced()
      if (notify) notify('Order placed successfully!')
      navigate(`/orders/${data.id}`)
    } catch {
      setError('Unable to reach server.')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h3>Your cart is empty</h3>
          <p className="med-meta">Add medicines before checking out.</p>
          <Link to="/medicines" className="btn btn-primary" style={{ marginTop: 12 }}>
            Browse Medicines
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container" style={{ maxWidth: 960 }}>
      <h1 style={{ marginBottom: 20 }}>Checkout</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 24,
          alignItems: 'start',
        }}
      >
        <form onSubmit={handleSubmit} className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Delivery Details</h2>

          <div className="form-group">
            <label>Full Name</label>
            <input
              className="input"
              value={address.full_name}
              onChange={(e) => updateAddr('full_name', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone</label>
            <input
              className="input"
              value={address.phone}
              onChange={(e) => updateAddr('phone', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Street Address</label>
            <input
              className="input"
              value={address.address}
              onChange={(e) => updateAddr('address', e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>City</label>
              <input
                className="input"
                value={address.city}
                onChange={(e) => updateAddr('city', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>State</label>
              <input
                className="input"
                value={address.state}
                onChange={(e) => updateAddr('state', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Pincode</label>
            <input
              className="input"
              value={address.pincode}
              onChange={(e) => updateAddr('pincode', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Doctor&apos;s Name (optional)</label>
            <input
              className="input"
              placeholder="e.g. Dr. Kavita Rao"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <select
              className="select"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="COD">Cash on Delivery (COD)</option>
              <option value="CARD">Card</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Placing Order...' : `Place Order (₹${totalPrice.toFixed(2)})`}
          </button>
        </form>

        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Order Summary</h2>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{item.title}</div>
                <div className="med-meta">
                  {item.pack_size} × {item.quantity}
                </div>
              </div>
              <div style={{ fontWeight: 700 }}>
                ₹{(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: 16,
              fontSize: '1.2rem',
              fontWeight: 800,
            }}
          >
            <span>Total</span>
            <span>₹{totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
