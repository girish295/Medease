import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiActivity,
  FiCheckCircle,
  FiChevronRight,
  FiCreditCard,
  FiHeadphones,
  FiHeart,
  FiPlus,
  FiSearch,
  FiShield,
  FiTag,
  FiTruck,
  FiZap,
} from 'react-icons/fi'
import { apiFetch, getAccessToken } from '../api'
import CustomerDashboard from './CustomerDashboard'

const CATEGORY_CARDS = [
  {
    name: 'Pain Relief',
    desc: 'Fast-acting tablets & sprays',
    bg: '#ecfdf5',
    iconBg: '#d1fae5',
    color: '#047857',
    query: '/medicines?category=Pain%20Relief',
  },
  {
    name: 'Vitamins',
    desc: 'Daily immunity & nutrition',
    bg: '#fffbeb',
    iconBg: '#fef3c7',
    color: '#b45309',
    query: '/medicines?category=Vitamins',
  },
  {
    name: 'Cold & Cough',
    desc: 'Syrups, lozenges & inhalers',
    bg: '#eff6ff',
    iconBg: '#dbeafe',
    color: '#1d4ed8',
    query: '/medicines?category=Cold%20%26%20Cough',
  },
  {
    name: 'Skin Care',
    desc: 'Dermatology & barrier care',
    bg: '#fdf2f8',
    iconBg: '#fce7f3',
    color: '#be185d',
    query: '/medicines?category=Skin%20Care',
  },
  {
    name: 'Baby Care',
    desc: 'Gentle baby essentials',
    bg: '#f5f3ff',
    iconBg: '#ede9fe',
    color: '#6d28d9',
    query: '/medicines?category=Baby%20Care',
  },
  {
    name: 'Prescription Rx',
    desc: 'Members-only Rx catalogue',
    bg: '#f0fdfa',
    iconBg: '#ccfbf1',
    color: '#0f766e',
    query: '/medicines',
  },
]

export default function Home({ user, onAddToCart }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [popular, setPopular] = useState([])

  useEffect(() => {
    if (user) return
    apiFetch('/api/medicines/?ordering=-rating&page_size=4')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.results) setPopular(data.results)
      })
      .catch(() => {})
  }, [user])

  if (user) {
    return <CustomerDashboard user={user} onAddToCart={onAddToCart} />
  }

  const handleHeroSearch = (e) => {
    e.preventDefault()
    const trimmed = query.trim()
    navigate(
      trimmed
        ? `/medicines?search=${encodeURIComponent(trimmed)}`
        : '/medicines'
    )
  }

  const handleQuickAdd = async (e, medId) => {
    e.preventDefault()
    e.stopPropagation()
    if (!getAccessToken()) {
      navigate('/login')
      return
    }
    if (onAddToCart) await onAddToCart(medId, 1)
  }

  return (
    <div className="container">
      {/* Previous Public Landing Hero Split */}
      <section className="home-hero">
        <div>
          <span className="hero-badge">
            <FiZap size={13} /> Fast · Safe · Reliable
          </span>

          <h1 className="hero-title">
            Your Pharmacy, <br />
            Now at <span className="hero-accent">Your Doorstep</span>
          </h1>

          <p className="med-meta" style={{ fontSize: '0.98rem', maxWidth: 490 }}>
            Get genuine medicines, health products and wellness essentials
            delivered to your home — quickly and hassle-free.
          </p>

          <form onSubmit={handleHeroSearch} className="hero-search-pill">
            <FiSearch size={17} color="#64827d" />
            <input
              placeholder="Search for medicines, brands or health products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ borderRadius: 999, padding: '9px 20px' }}>
              Search
            </button>
          </form>

          <div className="hero-trust-row">
            <div className="hero-trust-item">
              <span className="hero-trust-icon"><FiShield size={15} /></span>
              <span>100% Genuine Medicines</span>
            </div>
            <div className="hero-trust-item">
              <span className="hero-trust-icon"><FiTruck size={15} /></span>
              <span>Fast Delivery</span>
            </div>
            <div className="hero-trust-item">
              <span className="hero-trust-icon"><FiTag size={15} /></span>
              <span>Best Prices &amp; Offers</span>
            </div>
            <div className="hero-trust-item">
              <span className="hero-trust-icon"><FiHeadphones size={15} /></span>
              <span>24/7 Support</span>
            </div>
          </div>
        </div>

        <div className="phone-stage">
          <div className="phone-frame">
            <div className="phone-notch" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: '0.85rem', color: '#0f766e' }}>
                <FiActivity size={15} /> MedEase
              </span>
              <span className="rx-tag">90+ Meds</span>
            </div>

            <div className="phone-banner">
              <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>Good Morning, Stay Healthy!</div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', marginTop: 2 }}>
                Flat Care &amp; Fast Delivery
              </div>
              <Link
                to="/medicines"
                className="btn btn-sm"
                style={{
                  background: '#fff',
                  color: '#0f766e',
                  padding: '4px 10px',
                  fontSize: '0.72rem',
                  marginTop: 8,
                }}
              >
                Shop Now
              </Link>
            </div>

            <div style={{ fontSize: '0.74rem', fontWeight: 700, marginBottom: 6 }}>
              Popular Categories
            </div>
            <div className="phone-mini-grid">
              <Link to="/medicines?category=Pain%20Relief" className="phone-mini-btn">
                Pain Relief
              </Link>
              <Link to="/medicines?category=Vitamins" className="phone-mini-btn">
                Vitamins
              </Link>
              <Link to="/medicines?category=Cold%20%26%20Cough" className="phone-mini-btn">
                Cold &amp; Cough
              </Link>
              <Link to="/medicines?category=Baby%20Care" className="phone-mini-btn">
                Baby Care
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="how-strip">
        <div>
          <h2 style={{ fontSize: '1.35rem', marginBottom: 4 }}>How It Works</h2>
          <p className="med-meta" style={{ margin: 0 }}>
            Get your medicines in 3 simple steps.
          </p>
        </div>

        <div className="how-steps">
          <div className="how-step">
            <span className="how-num">1</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                <FiSearch size={14} color="#0f766e" /> Search &amp; Select
              </div>
              <div className="med-meta">Find medicines, compositions &amp; pack sizes.</div>
            </div>
          </div>

          <div className="how-step">
            <span className="how-num">2</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                <FiCreditCard size={14} color="#0f766e" /> Secure Payment
              </div>
              <div className="med-meta">Pay easily with Card or Cash on Delivery.</div>
            </div>
          </div>

          <div className="how-step">
            <span className="how-num">3</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                <FiTruck size={14} color="#0f766e" /> Fast Delivery
              </div>
              <div className="med-meta">Track every order row safely to your door.</div>
            </div>
          </div>
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: '1.35rem' }}>Shop by Category</h2>
          <p className="med-meta" style={{ margin: '2px 0 0' }}>
            Everything you need for a healthier you.
          </p>
        </div>
        <Link to="/medicines" className="btn btn-outline btn-sm">
          View All <FiChevronRight />
        </Link>
      </div>

      <div className="cat-showcase-grid">
        {CATEGORY_CARDS.map((cat) => (
          <Link
            key={cat.name}
            to={cat.query}
            className="cat-pastel-card"
            style={{ background: cat.bg }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: cat.iconBg,
                color: cat.color,
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                marginBottom: 10,
              }}
            >
              <FiActivity size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{cat.name}</div>
              <div className="med-meta">{cat.desc}</div>
            </div>
            <span className="cat-arrow" style={{ color: cat.color }}>
              <FiChevronRight size={15} />
            </span>
          </Link>
        ))}
      </div>

      {popular.length > 0 && (
        <section style={{ marginBottom: 26 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1.35rem' }}>Popular Products</h2>
              <p className="med-meta" style={{ margin: '2px 0 0' }}>
                Top-rated medicines trusted by customers.
              </p>
            </div>
            <Link to="/medicines?ordering=-rating" className="btn btn-outline btn-sm">
              View All <FiChevronRight />
            </Link>
          </div>
          <div className="medicine-grid">
            {popular.map((med) => (
              <Link key={med.id} to={`/medicines/${med.id}`} className="med-card">
                <div className="med-card-img-wrap">
                  <img src={med.imageUrl} alt={med.title} />
                </div>
                <div className="med-card-body">
                  <span className="med-meta">{med.category}</span>
                  <div className="med-title">{med.title}</div>
                  <div className="med-meta">{med.pack_size}</div>
                  <div className="med-price-row">
                    <span className="price">₹{Number(med.price).toFixed(2)}</span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={(e) => handleQuickAdd(e, med.id)}
                    >
                      <FiPlus size={14} /> Add
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="why-banner">
        <div>
          <span className="hero-badge" style={{ marginBottom: 8 }}>
            Why Choose MedEase?
          </span>
          <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>
            More Than Just Medicines
          </h2>
          <p className="med-meta" style={{ margin: 0 }}>
            We bring genuine products, verified pharmacies, and transparent order tracking together in one place.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 8, fontSize: '0.88rem', fontWeight: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiCheckCircle color="#0d9488" /> Licensed &amp; Verified Pharmacies
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiCheckCircle color="#0d9488" /> Genuine &amp; Branded Products
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiCheckCircle color="#0d9488" /> Easy Order Tracking &amp; Cancellation
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiCheckCircle color="#0d9488" /> Customer Support 24/7
          </div>
        </div>

        <div style={{ textAlign: 'center', color: '#0f766e', fontWeight: 800, fontSize: '1.1rem', fontFamily: 'Outfit, sans-serif' }}>
          <FiHeart size={22} style={{ display: 'block', margin: '0 auto 6px' }} />
          Your Health,
          <br />
          Our Priority
        </div>
      </section>

      <footer className="home-footer">
        <div>
          <strong style={{ fontSize: '1rem' }}>MedEase</strong> · Medicines. Delivered. Care. Always.
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link to="/medicines">Shop</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Register</Link>
        </div>
        <div style={{ opacity: 0.8 }}>© 2026 MedEase</div>
      </footer>
    </div>
  )
}
