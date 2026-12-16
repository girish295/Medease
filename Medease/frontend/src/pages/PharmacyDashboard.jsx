import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BeatLoader } from 'react-spinners'
import { apiFetch } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function PharmacyDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiFetch('/api/pharmacy/dashboard/')
      .then(async (res) => {
        if (res.status === 403) {
          setError('Access denied. Only pharmacy accounts can view the dashboard.')
          return null
        }
        if (!res.ok) {
          setError('Could not load dashboard.')
          return null
        }
        return res.json()
      })
      .then((json) => {
        if (json) setData(json)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="spinner-center">
        <BeatLoader color="#0d9488" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    )
  }

  const { summary, still_to_ship, daily_sales, top_medicines, items_by_status, out_of_stock } = data
  const maxRev = Math.max(...daily_sales.map((d) => d.revenue), 1)

  return (
    <div className="container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <h1>Pharmacy Dashboard</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/pharmacy/medicines" className="btn btn-outline btn-sm">
            My Medicines
          </Link>
          <Link to="/pharmacy/orders" className="btn btn-primary btn-sm">
            Pharmacy Orders
          </Link>
        </div>
      </div>

      {/* Four Pastel Number Cards */}
      <div className="stats-grid">
        <div className="stat-card" style={{ background: '#ecfdf5', borderColor: '#a7f3d0' }}>
          <div className="stat-label" style={{ color: '#047857' }}>Total Revenue</div>
          <div className="stat-value">₹{Number(summary.total_revenue).toFixed(2)}</div>
        </div>
        <div className="stat-card" style={{ background: '#eff6ff', borderColor: '#bfdbfe' }}>
          <div className="stat-label" style={{ color: '#1d4ed8' }}>Total Orders</div>
          <div className="stat-value">{summary.total_orders}</div>
        </div>
        <div className="stat-card" style={{ background: '#fffbeb', borderColor: '#fde68a' }}>
          <div className="stat-label" style={{ color: '#b45309' }}>My Medicines</div>
          <div className="stat-value">{summary.total_medicines}</div>
        </div>
        <div className="stat-card" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
          <div className="stat-label" style={{ color: '#be123c' }}>Pending to Ship</div>
          <div className="stat-value">{summary.pending_to_ship}</div>
        </div>
      </div>

      {/* Still to Ship Strip */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <h2 style={{ fontSize: '1.1rem' }}>Still to Ship</h2>
          <Link to="/pharmacy/orders" className="btn btn-outline btn-sm">
            Manage Orders
          </Link>
        </div>

        {still_to_ship.length === 0 ? (
          <p className="med-meta" style={{ margin: 0 }}>
            All caught up — no items waiting to ship.
          </p>
        ) : (
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {still_to_ship.map((item) => (
              <div
                key={item.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '10px 14px',
                  background: '#f8fafc',
                  minWidth: 200,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.order_number}</div>
                <div className="med-meta">{item.medicine_title} × {item.quantity}</div>
                <div style={{ fontWeight: 700, marginTop: 4 }}>₹{Number(item.amount).toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7-Bar Chart */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Sales — Last 7 Days</h2>
        <div className="bar-chart">
          {daily_sales.map((day) => {
            const pct = Math.round((day.revenue / maxRev) * 100)
            return (
              <div key={day.date} className="bar-col">
                <span className="bar-amount">₹{Math.round(day.revenue)}</span>
                <div
                  className="bar-fill"
                  style={{ height: `${Math.max(pct, 6)}%` }}
                  title={`${day.date}: ₹${day.revenue.toFixed(2)} (${day.orders} orders)`}
                />
                <span className="bar-label">{day.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Bottom Panels */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
        }}
      >
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 14 }}>Top Medicines</h2>
          {top_medicines.length === 0 ? (
            <p className="med-meta">No sales recorded yet.</p>
          ) : (
            top_medicines.map((med) => (
              <div
                key={med.medicine_title}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{med.medicine_title}</div>
                  <div className="med-meta">{med.units_sold} units sold</div>
                </div>
                <div style={{ fontWeight: 700 }}>₹{Number(med.revenue).toFixed(2)}</div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 14 }}>Items by Status</h2>
          {['placed', 'shipped', 'delivered', 'cancelled'].map((statusKey) => (
            <div
              key={statusKey}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <StatusBadge status={statusKey} />
              <strong>{items_by_status[statusKey] || 0}</strong>
            </div>
          ))}
        </div>
      </div>

      {out_of_stock?.length > 0 && (
        <div className="card" style={{ marginTop: 20, borderColor: '#fecdd3', background: '#fff1f2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.1rem', color: '#be123c' }}>
              Out of Stock Alerts ({out_of_stock.length})
            </h2>
            <Link to="/pharmacy/medicines" className="btn btn-primary btn-sm">
              Order from Company
            </Link>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {out_of_stock.map((med) => (
              <div
                key={med.id}
                style={{
                  background: '#fff',
                  border: '1px solid #fecdd3',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: '0.86rem',
                }}
              >
                <strong>{med.title}</strong> · <span className="med-meta">{med.manufacturer}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
