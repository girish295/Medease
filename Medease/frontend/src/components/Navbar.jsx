import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  FiActivity,
  FiBarChart2,
  FiBox,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiShoppingBag,
  FiShoppingCart,
  FiX,
} from 'react-icons/fi'

const PAGE_TITLES = [
  { prefix: '/pharmacy/medicines/new', title: 'Add Medicine' },
  { prefix: '/pharmacy/medicines', title: 'My Medicines' },
  { prefix: '/pharmacy/orders', title: 'Pharmacy Orders' },
  { prefix: '/pharmacy', title: 'Pharmacy Dashboard' },
  { prefix: '/medicines', title: 'Medicine Catalogue' },
  { prefix: '/cart', title: 'Your Cart' },
  { prefix: '/checkout', title: 'Checkout' },
  { prefix: '/orders', title: 'My Orders' },
  { prefix: '/login', title: 'Sign In' },
  { prefix: '/register', title: 'Create Account' },
  { prefix: '/', title: 'Welcome to MedEase' },
]

export default function Layout({ user, cartCount, onLogout, children }) {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`)

  const currentTitle =
    PAGE_TITLES.find((p) =>
      p.prefix === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(p.prefix)
    )?.title || 'MedEase'

  const closeMobile = () => setMobileOpen(false)

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={closeMobile}
      />

      <aside className={`sidebar ${user?.user_type === 'pharmacy' ? 'pharmacy-theme' : ''} ${mobileOpen ? 'open' : ''}`}>
        <Link to="/" className="sidebar-brand" onClick={closeMobile}>
          <span className="brand-mark">
            <FiActivity size={20} />
          </span>
          <div>
            <div className="brand-title">MedEase</div>
            <div className="brand-sub">Online Pharmacy</div>
          </div>
        </Link>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Browse</div>
          <Link
            to="/medicines"
            onClick={closeMobile}
            className={`sidebar-link ${isActive('/medicines') ? 'active' : ''}`}
          >
            <FiBox size={17} />
            <span>Medicines</span>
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
                      color: 'var(--text-subtle)',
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

          <div className="topbar-title">{currentTitle}</div>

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
