import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  FiActivity,
  FiBarChart2,
  FiBox,
  FiFileText,
  FiHome,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiSearch,
  FiShoppingBag,
  FiShoppingCart,
  FiX,
} from 'react-icons/fi'

export default function Layout({ user, cartCount, onLogout, children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [topSearch, setTopSearch] = useState('')

  const isActive = (path) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname === path || location.pathname.startsWith(`${path}/`)

  const closeMobile = () => setMobileOpen(false)

  const handleTopSearch = (e) => {
    e.preventDefault()
    const q = topSearch.trim()
    navigate(q ? `/medicines?search=${encodeURIComponent(q)}` : '/medicines')
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={closeMobile}
      />

      <aside className={`sidebar pharmacy-theme ${mobileOpen ? 'open' : ''}`}>
        <Link to="/" className="sidebar-brand" onClick={closeMobile}>
          <span className="brand-mark">
            <FiActivity size={20} />
          </span>
          <div>
            <div className="brand-title">MedEase</div>
            <div className="brand-sub">Medicines. Health. Delivered.</div>
          </div>
        </Link>

        <nav className="sidebar-nav">
          <Link
            to="/"
            onClick={closeMobile}
            className={`sidebar-link ${isActive('/') ? 'active' : ''}`}
          >
            <FiHome size={17} />
            <span>Home</span>
          </Link>

          <Link
            to="/medicines"
            onClick={closeMobile}
            className={`sidebar-link ${isActive('/medicines') ? 'active' : ''}`}
          >
            <FiBox size={17} />
            <span>Shop</span>
          </Link>

          {user && (
            <>
              <Link
                to="/orders"
                onClick={closeMobile}
                className={`sidebar-link ${isActive('/orders') ? 'active' : ''}`}
              >
                <FiPackage size={17} />
                <span>My Orders</span>
              </Link>

              <Link
                to="/medicines"
                onClick={closeMobile}
                className="sidebar-link"
              >
                <FiFileText size={17} />
                <span>Prescriptions</span>
              </Link>

              {user.user_type === 'pharmacy' && (
                <>
                  <div className="sidebar-section-label">Pharmacy</div>
                  <Link
                    to="/pharmacy"
                    onClick={closeMobile}
                    className={`sidebar-link ${location.pathname === '/pharmacy' ? 'active' : ''}`}
                  >
                    <FiBarChart2 size={17} />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/pharmacy/medicines"
                    onClick={closeMobile}
                    className={`sidebar-link ${isActive('/pharmacy/medicines') ? 'active' : ''}`}
                  >
                    <FiActivity size={17} />
                    <span>My Medicines</span>
                  </Link>
                  <Link
                    to="/pharmacy/orders"
                    onClick={closeMobile}
                    className={`sidebar-link ${isActive('/pharmacy/orders') ? 'active' : ''}`}
                  >
                    <FiShoppingBag size={17} />
                    <span>Pharmacy Orders</span>
                  </Link>
                </>
              )}
            </>
          )}
        </nav>

        {/* Profile & Logout pinned at bottom of sidebar */}
        <div className="sidebar-footer">
          {user ? (
            <>
              <div className="user-pill">
                <span className="user-avatar">
                  {user.username?.charAt(0).toUpperCase()}
                </span>
                <div>
                  <div style={{ lineHeight: 1.2 }}>{user.username}</div>
                  <div
                    style={{
                      fontSize: '0.74rem',
                      opacity: 0.8,
                      textTransform: 'capitalize',
                    }}
                  >
                    {user.user_type}
                    {user.preferred_category ? ` · ${user.preferred_category}` : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ width: '100%', justifyContent: 'flex-start' }}
                onClick={() => {
                  closeMobile()
                  onLogout()
                }}
              >
                <FiLogOut size={15} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link to="/login" onClick={closeMobile} className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" onClick={closeMobile} className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <FiX size={18} /> : <FiMenu size={18} />}
            <span>Menu</span>
          </button>

          <form onSubmit={handleTopSearch} className="topbar-search">
            <FiSearch size={15} color="#64827d" />
            <input
              placeholder="Search medicines, brands, health products..."
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
            />
          </form>

          <div className="topbar-right">
            {user && (
              <Link
                to="/cart"
                className={`cart-pill-btn ${isActive('/cart') ? 'active' : ''}`}
              >
                <FiShoppingCart size={17} />
                <span>Cart</span>
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
            )}
          </div>
        </header>

        <main style={{ flex: 1 }}>{children}</main>
      </div>
    </div>
  )
}
