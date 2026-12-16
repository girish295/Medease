import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiActivity,
  FiArrowRight,
  FiCheckCircle,
  FiChevronRight,
  FiFileText,
  FiHeart,
  FiPackage,
  FiPlus,
  FiRefreshCw,
  FiShield,
  FiShoppingCart,
  FiStar,
  FiTag,
  FiTruck,
} from 'react-icons/fi'
import { apiFetch, getAccessToken } from '../api'
import StatusBadge from '../components/StatusBadge'

const CATEGORY_CARDS = [
  { name: 'Pain Relief', bg: '#ecfdf5', iconBg: '#d1fae5', color: '#047857', query: '/medicines?category=Pain%20Relief' },
  { name: 'Vitamins', bg: '#fffbeb', iconBg: '#fef3c7', color: '#b45309', query: '/medicines?category=Vitamins' },
  { name: 'Cold & Cough', bg: '#eff6ff', iconBg: '#dbeafe', color: '#1d4ed8', query: '/medicines?category=Cold%20%26%20Cough' },
  { name: 'Skin Care', bg: '#fdf2f8', iconBg: '#fce7f3', color: '#be185d', query: '/medicines?category=Skin%20Care' },
  { name: 'Baby Care', bg: '#f5f3ff', iconBg: '#ede9fe', color: '#6d28d9', query: '/medicines?category=Baby%20Care' },
  { name: 'Prescription', bg: '#f0fdfa', iconBg: '#ccfbf1', color: '#0f766e', query: '/medicines' },
]

export default function Home({ user, onAddToCart }) {
  const navigate = useNavigate()
  const [popular, setPopular] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [wishlist, setWishlist] = useState({})

  useEffect(() => {
    apiFetch('/api/medicines/?ordering=-rating&page_size=5')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.results) setPopular(data.results)
      })
      .catch(() => {})
  }, [user])

  useEffect(() => {
    if (!user) {
      setRecentOrders([])
      return
    }
    apiFetch('/api/orders/')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : data.results || []
        setRecentOrders(list.slice(0, 3))
      })
      .catch(() => {})
  }, [user])

  const handleQuickAdd = async (e, medId) => {
    e.preventDefault()
    e.stopPropagation()
    if (!getAccessToken()) {
      navigate('/login')
      return
    }
    if (onAddToCart) await onAddToCart(medId, 1)
  }

  const toggleWish = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const latestOrder = recentOrders[0]

  return (
    <div className="container">
      <div className="customer-dash-grid">
        {/* Left Main Column */}
        <div>
          {/* Hero Banner */}
          <section className="cust-hero-card">
            <div>
              <h1 style={{ fontSize: '2rem', lineHeight: 1.15, marginBottom: 10 }}>
                Your Health <br />
                <span className="hero-accent">Our Priority</span>
              </h1>
              <p className="med-meta" style={{ fontSize: '0.92rem', marginBottom: 16 }}>
                Get genuine medicines, health products and wellness essentials
                delivered to your home — quickly and hassle-free.
              </p>
              <Link to="/medicines" className="btn btn-primary btn-sm" style={{ borderRadius: 999, padding: '10px 20px' }}>
                Shop Now <FiArrowRight />
              </Link>
            </div>

            <div className="cust-trust-stack">
              <div className="cust-trust-pill">
                <span className="hero-trust-icon"><FiShield size={15} /></span>
                <span>100% Genuine Medicines</span>
              </div>
              <div className="cust-trust-pill">
                <span className="hero-trust-icon"><FiTruck size={15} /></span>
                <span>Fast Delivery (Within Hours)</span>
              </div>
              <div className="cust-trust-pill">
                <span className="hero-trust-icon"><FiTag size={15} /></span>
                <span>Best Prices &amp; Offers</span>
              </div>
            </div>
          </section>

          {/* Shop by Category */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Shop by Category</h2>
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
                style={{ background: cat.bg, minHeight: 112, padding: '14px 12px' }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: cat.iconBg,
                    color: cat.color,
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <FiActivity size={16} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{cat.name}</div>
              </Link>
            ))}
          </div>

          {/* Popular Products */}
          {popular.length > 0 && (
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ fontSize: '1.2rem' }}>Popular Products</h2>
                <Link to="/medicines?ordering=-rating" className="btn btn-outline btn-sm">
                  View All <FiChevronRight />
                </Link>
              </div>
              <div className="popular-row">
                {popular.map((med) => (
                  <Link key={med.id} to={`/medicines/${med.id}`} className="pop-card">
                    <button
                      type="button"
                      className={`wish-btn ${wishlist[med.id] ? 'liked' : ''}`}
                      onClick={(e) => toggleWish(e, med.id)}
                      aria-label="Toggle wishlist"
                    >
                      <FiHeart size={14} />
                    </button>
                    <img src={med.imageUrl} alt={med.title} />
                    <div className="med-title" style={{ fontSize: '0.88rem' }}>{med.title}</div>
                    <div className="med-meta" style={{ fontSize: '0.76rem' }}>{med.pack_size}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                      <span className="price" style={{ fontSize: '0.96rem' }}>₹{Number(med.price).toFixed(0)}</span>
                      <span className="med-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.76rem' }}>
                        <FiStar size={12} color="#d97706" /> {med.rating}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%', marginTop: 4 }}
                      onClick={(e) => handleQuickAdd(e, med.id)}
                    >
                      <FiPlus size={13} /> Add to Cart
                    </button>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Prescription Refill Banner */}
          <section className="refill-banner">
            <div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 4 }}>Need a Prescription Refill?</h3>
              <p className="med-meta" style={{ margin: '0 0 12px' }}>
                Sign in to access Prescription Medicines and get them delivered safely.
              </p>
              <Link to="/medicines" className="btn btn-primary btn-sm" style={{ borderRadius: 999 }}>
                Browse Rx Medicines <FiArrowRight />
              </Link>
            </div>
            <div style={{ display: 'grid', gap: 6, fontSize: '0.82rem', fontWeight: 600 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiCheckCircle color="#0d9488" /> Secure &amp; Private
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiCheckCircle color="#0d9488" /> Verified Pharmacists
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <FiCheckCircle color="#0d9488" /> 100% Genuine Medicines
              </div>
            </div>
          </section>
        </div>

        {/* Right Customer Summary Column */}
        <aside style={{ display: 'grid', gap: 18 }}>
          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span className="user-avatar" style={{ width: 38, height: 38, fontSize: '0.95rem' }}>
                {user ? user.username.charAt(0).toUpperCase() : 'M'}
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                  {user ? `Hello, ${user.username} 👋` : 'Welcome to MedEase 👋'}
                </div>
                <div className="med-meta" style={{ fontSize: '0.78rem' }}>
                  Take care of your health today!
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'linear-gradient(135deg, #e8f8f2 0%, #d1fae5 100%)',
                borderRadius: 12,
                padding: 14,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                {latestOrder ? 'Your Latest Order' : 'Your Next Order'}
              </div>
              <div className="med-meta" style={{ fontSize: '0.78rem', marginBottom: 10 }}>
                {latestOrder
                  ? `${latestOrder.order_number} · ${latestOrder.status}`
                  : 'Track your order in real-time'}
              </div>
              <Link
                to={latestOrder ? `/orders/${latestOrder.id}` : user ? '/orders' : '/login'}
                className="btn btn-primary btn-sm"
                style={{ borderRadius: 999 }}
              >
                {user ? 'Track Order' : 'Sign In'} <FiArrowRight />
              </Link>
            </div>
          </div>

          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1rem' }}>Recent Orders</h3>
              {user && (
                <Link to="/orders" className="med-meta" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  View All →
                </Link>
              )}
            </div>

            {!user ? (
              <p className="med-meta" style={{ margin: 0 }}>
                Sign in to view your recent orders and track deliveries.
              </p>
            ) : recentOrders.length === 0 ? (
              <p className="med-meta" style={{ margin: 0 }}>
                No orders yet. Start shopping!
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {recentOrders.map((ord) => (
                  <Link
                    key={ord.id}
                    to={`/orders/${ord.id}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{ord.order_number}</div>
                      <div className="med-meta" style={{ fontSize: '0.75rem' }}>
                        ₹{Number(ord.total_amount).toFixed(0)} · {ord.item_count} item(s)
                      </div>
                    </div>
                    <StatusBadge status={ord.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: 18 }}>
            <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Quick Actions</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              <Link to="/medicines" className="quick-action-btn">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FiFileText color="#0d9488" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>Browse Prescriptions</div>
                    <div className="med-meta" style={{ fontSize: '0.74rem' }}>Members-only Rx meds</div>
                  </div>
                </div>
                <FiChevronRight />
              </Link>

              <Link to={user ? '/orders' : '/login'} className="quick-action-btn">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FiRefreshCw color="#0d9488" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>Refill Medicines</div>
                    <div className="med-meta" style={{ fontSize: '0.74rem' }}>View past orders</div>
                  </div>
                </div>
                <FiChevronRight />
              </Link>

              <Link to={user ? '/cart' : '/login'} className="quick-action-btn">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FiShoppingCart color="#0d9488" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>Open My Cart</div>
                    <div className="med-meta" style={{ fontSize: '0.74rem' }}>Review &amp; checkout</div>
                  </div>
                </div>
                <FiChevronRight />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
