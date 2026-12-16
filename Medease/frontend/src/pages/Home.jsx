import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiArrowRight,
  FiCheckCircle,
  FiSearch,
  FiShield,
  FiTruck,
} from 'react-icons/fi'

const CATEGORIES = [
  { name: 'Pain Relief', desc: 'Tablets, sprays & topical gels' },
  { name: 'Vitamins', desc: 'Daily supplements & immunity' },
  { name: 'Cold & Cough', desc: 'Syrups, lozenges & relief' },
  { name: 'Skin Care', desc: 'Creams, serums & sun care' },
  { name: 'Baby Care', desc: 'Gentle care essentials' },
]

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const handleHeroSearch = (e) => {
    e.preventDefault()
    const trimmed = query.trim()
    navigate(
      trimmed
        ? `/medicines?search=${encodeURIComponent(trimmed)}`
        : '/medicines'
    )
  }

  return (
    <div className="container">
      <div
        className="card"
        style={{
          padding: '44px 34px',
          background: 'linear-gradient(135deg, #0d9488 0%, #115e59 100%)',
          color: '#fff',
          marginBottom: 28,
          border: 'none',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            background: 'rgba(255,255,255,0.16)',
            padding: '5px 12px',
            borderRadius: 999,
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: 14,
          }}
        >
          Verified Medicines · Transparent Composition
        </div>

        <h1 style={{ color: '#fff', fontSize: '2.25rem', marginBottom: 12 }}>
          Trusted Healthcare, Delivered to Your Door
        </h1>
        <p style={{ maxWidth: 620, opacity: 0.92, fontSize: '1.05rem', marginBottom: 22 }}>
          Search by medicine or manufacturer, compare active compositions and pack sizes,
          and track every order from pharmacy to doorstep.
        </p>

        <form
          onSubmit={handleHeroSearch}
          style={{
            display: 'flex',
            gap: 10,
            maxWidth: 540,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <input
            className="input"
            style={{
              flex: '1 1 240px',
              background: '#fff',
              border: 'none',
              padding: '12px 16px',
            }}
            placeholder="Search Paracetamol, Vitamin D3, Zenith Pharma..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            className="btn"
            style={{ background: '#0f2421', color: '#fff', padding: '12px 20px' }}
          >
            <FiSearch size={16} /> Search
          </button>
        </form>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link
            to="/medicines"
            className="btn"
            style={{ background: '#fff', color: '#0f766e' }}
          >
            Browse All Medicines <FiArrowRight />
          </Link>
          <Link
            to="/login"
            className="btn"
            style={{
              background: 'rgba(255,255,255,0.14)',
              color: '#fff',
              borderColor: 'rgba(255,255,255,0.35)',
            }}
          >
            Sign In
          </Link>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 30 }}>
        <div className="stat-card">
          <FiShield size={22} color="#0d9488" />
          <h3 style={{ marginTop: 10, marginBottom: 6 }}>Verified Pharmacies</h3>
          <p className="med-meta" style={{ margin: 0 }}>
            Every medicine lists its exact active composition, manufacturer, and pack size.
          </p>
        </div>
        <div className="stat-card">
          <FiCheckCircle size={22} color="#0d9488" />
          <h3 style={{ marginTop: 10, marginBottom: 6 }}>Members-Only Rx</h3>
          <p className="med-meta" style={{ margin: 0 }}>
            Prescription medicines are reserved for signed-in members.
          </p>
        </div>
        <div className="stat-card">
          <FiTruck size={22} color="#0d9488" />
          <h3 style={{ marginTop: 10, marginBottom: 6 }}>Live Order Tracking</h3>
          <p className="med-meta" style={{ margin: 0 }}>
            Follow every item from placed to shipped to delivered in real time.
          </p>
        </div>
      </div>

      <h2 style={{ marginBottom: 14 }}>Shop by Category</h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 14,
        }}
      >
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.name}
            to={`/medicines?category=${encodeURIComponent(cat.name)}`}
            className="stat-card"
            style={{ display: 'block' }}
          >
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>
              {cat.name}
            </div>
            <div className="med-meta">{cat.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
