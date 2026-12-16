import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiCheckCircle, FiPackage, FiTruck } from 'react-icons/fi'
import { BeatLoader } from 'react-spinners'
import { apiFetch, getErrorMessage } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function OrderDetail({ notify }) {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    setLoading(true)
    apiFetch(`/api/orders/${id}/`)
      .then(async (res) => {
        if (!res.ok) {
          setError('Order not found.')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data) setOrder(data)
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleCancel = async () => {
    setCancelling(true)
    setError('')
    try {
      const res = await apiFetch(`/api/orders/${id}/cancel/`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not cancel order.'))
        return
      }
      setOrder(data)
      if (notify) notify('Order cancelled.')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="spinner-center">
        <BeatLoader color="#0d9488" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="alert alert-error">{error || 'Order not found.'}</div>
        <Link to="/orders" className="btn btn-outline">
          <FiArrowLeft /> Back to My Orders
        </Link>
      </div>
    )
  }

  const addr = order.address_details || {}
  const stepIndex =
    order.status === 'delivered' ? 3 : order.status === 'shipped' ? 2 : order.status === 'placed' ? 1 : 0

  return (
    <div className="container" style={{ maxWidth: 920 }}>
      <Link to="/orders" className="btn btn-outline btn-sm" style={{ marginBottom: 16 }}>
        <FiArrowLeft /> Back to My Orders
      </Link>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ fontSize: '1.4rem' }}>{order.order_number}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="med-meta" style={{ margin: '4px 0 0' }}>
              Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>

          {order.can_cancel && (
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              disabled={cancelling}
              onClick={handleCancel}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>

        {order.status !== 'cancelled' && (
          <div className="order-stepper">
            <div className={`step-node ${stepIndex >= 1 ? 'done' : ''}`}>
              <FiPackage size={16} /> 1. Placed
            </div>
            <div className={`step-node ${stepIndex >= 2 ? 'done' : ''}`}>
              <FiTruck size={16} /> 2. Shipped
            </div>
            <div className={`step-node ${stepIndex >= 3 ? 'done' : ''}`}>
              <FiCheckCircle size={16} /> 3. Delivered
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div className="card">
          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Delivery Address</h3>
          <div><strong>{addr.full_name}</strong></div>
          <div className="med-meta">{addr.phone}</div>
          <div className="med-meta">
            {addr.address}, {addr.city}, {addr.state} - {addr.pincode}
          </div>
          {order.doctor_name && (
            <div style={{ marginTop: 10, fontSize: '0.88rem' }}>
              <strong>Doctor:</strong> {order.doctor_name}
            </div>
          )}
          {(order.delivery_date || order.delivery_time_slot) && (
            <div style={{ marginTop: 8, fontSize: '0.88rem' }}>
              <strong>Scheduled:</strong>{' '}
              {order.delivery_date || '—'} {order.delivery_time_slot ? `(${order.delivery_time_slot})` : ''}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Payment Details</h3>
          <div style={{ marginBottom: 6 }}>
            Method: <strong>{order.payment_method}</strong>
          </div>
          <div style={{ marginBottom: 6 }}>
            Payment Status: <strong>{order.is_paid ? 'Paid' : 'Pending (COD)'}</strong>
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 10 }}>
            Total: ₹{Number(order.total_amount).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Pack Size</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Subtotal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.medicine_title}</div>
                    <div className="med-meta">{item.medicine_manufacturer}</div>
                  </td>
                  <td>{item.medicine_pack_size}</td>
                  <td>{item.quantity}</td>
                  <td>₹{Number(item.price).toFixed(2)}</td>
                  <td style={{ fontWeight: 700 }}>₹{Number(item.subtotal).toFixed(2)}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
