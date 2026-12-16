import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BeatLoader } from 'react-spinners'
import { apiFetch } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/api/orders/')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setOrders(Array.isArray(data) ? data : data.results || []))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="spinner-center">
        <BeatLoader color="#0d9488" />
      </div>
    )
  }

  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <h1 style={{ marginBottom: 20 }}>My Orders</h1>

      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h3>No orders yet</h3>
          <p className="med-meta">Your placed orders will appear here.</p>
          <Link to="/medicines" className="btn btn-primary" style={{ marginTop: 10 }}>
            Shop Medicines
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {orders.map((order) => (
            <div
              key={order.id}
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <strong style={{ fontSize: '1.05rem' }}>{order.order_number}</strong>
                  <StatusBadge status={order.status} />
                </div>
                <div className="med-meta">
                  {new Date(order.created_at).toLocaleDateString()} · {order.item_count} items ·{' '}
                  {order.payment_method}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                  ₹{Number(order.total_amount).toFixed(2)}
                </span>
                <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
