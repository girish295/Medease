import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiCheck,
  FiMinus,
  FiPlus,
  FiShoppingCart,
  FiStar,
} from 'react-icons/fi'
import { BeatLoader } from 'react-spinners'
import { apiFetch, getAccessToken } from '../api'

export default function MedicineDetail({ onAddToCart }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [medicine, setMedicine] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError('')
    setJustAdded(false)
    setQty(1)
    apiFetch(`/api/medicines/${id}/`)
      .then(async (res) => {
        if (res.status === 401) {
          setError('Please log in to view this Prescription Medicine.')
          return null
        }
        if (!res.ok) {
          setError('Medicine not found.')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data) setMedicine(data)
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleAdd = async () => {
    if (!getAccessToken()) {
      navigate('/login')
      return
    }
    const ok = await onAddToCart(medicine.id, qty)
    if (ok) {
      setJustAdded(true)
      setTimeout(() => setJustAdded(false), 1800)
    }
  }

  if (loading) {
    return (
      <div className="spinner-center">
        <BeatLoader color="#0d9488" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container" style={{ maxWidth: 600 }}>
        <div className="alert alert-error">{error}</div>
        <Link to="/medicines" className="btn btn-outline">
          <FiArrowLeft /> Back to Medicines
        </Link>
      </div>
    )
  }

  return (
    <div className="container">
      <Link to="/medicines" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
        <FiArrowLeft /> Back to Medicines
      </Link>

      <div
        className="card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 28,
          marginBottom: 32,
        }}
      >
        <img
          src={medicine.imageUrl}
          alt={medicine.title}
          style={{
            width: '100%',
            maxHeight: 350,
            objectFit: 'cover',
            borderRadius: 12,
            background: 'var(--surface-muted)',
          }}
        />

        <div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
            <span className="med-meta">{medicine.category}</span>
            {medicine.is_prescription && <span className="rx-tag">Prescription</span>}
            <span
              className="status-badge"
              style={{
                background: medicine.availability === 'In Stock' ? '#dcfce7' : '#fee2e2',
                color: medicine.availability === 'In Stock' ? '#16a34a' : '#dc2626',
              }}
            >
              {medicine.availability}
            </span>
          </div>

          <h1 style={{ fontSize: '1.75rem', marginBottom: 6 }}>{medicine.title}</h1>
          <p className="med-meta" style={{ marginTop: 0, marginBottom: 16 }}>
            By <strong>{medicine.manufacturer}</strong> · {medicine.pack_size}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>
              ₹{Number(medicine.price).toFixed(2)}
            </span>
            <span className="med-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <FiStar color="#d97706" /> {medicine.rating} ({medicine.total_reviews} reviews)
            </span>
          </div>

          <div className="card" style={{ background: 'var(--surface-muted)', padding: 14, marginBottom: 16 }}>
            <div className="stat-label">Active Composition</div>
            <div style={{ fontWeight: 700, marginTop: 3 }}>{medicine.composition}</div>
          </div>

          <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
            {medicine.description}
          </p>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid var(--border)',
                borderRadius: 10,
                background: 'var(--surface)',
              }}
            >
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: 'transparent' }}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <FiMinus />
              </button>
              <span style={{ minWidth: 34, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: 'transparent' }}
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                aria-label="Increase quantity"
              >
                <FiPlus />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={medicine.availability !== 'In Stock'}
              onClick={handleAdd}
            >
              {justAdded ? (
                <>
                  <FiCheck /> ADDED TO CART
                </>
              ) : (
                <>
                  <FiShoppingCart /> ADD TO CART
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {medicine.similar_medicines?.length > 0 && (
        <section>
          <h2 style={{ marginBottom: 14 }}>Similar Medicines</h2>
          <div className="medicine-grid">
            {medicine.similar_medicines.map((sim) => (
              <Link key={sim.id} to={`/medicines/${sim.id}`} className="med-card">
                <div className="med-card-img-wrap">
                  <img src={sim.imageUrl} alt={sim.title} />
                </div>
                <div className="med-card-body">
                  <div className="med-title">{sim.title}</div>
                  <div className="med-meta">{sim.pack_size}</div>
                  <div className="med-price-row">
                    <span className="price">₹{Number(sim.price).toFixed(2)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
