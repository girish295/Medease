import { useEffect, useState } from 'react'
import { BeatLoader } from 'react-spinners'
import { apiFetch, getErrorMessage } from '../api'
import StatusBadge from '../components/StatusBadge'

const STATUS_TABS = ['all', 'placed', 'shipped', 'delivered', 'cancelled']

export default function PharmacyOrders({ notify }) {
  const [items, setItems] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrders = () => {
    setLoading(true)
    apiFetch('/api/pharmacy/orders/')
      .then(async (res) => {
        if (res.status === 403) {
          setError('Access denied. Only pharmacy accounts can view pharmacy orders.')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data) setItems(Array.isArray(data) ? data : data.results || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const handleAdvance = async (itemId) => {
    setError('')
    const res = await apiFetch(`/api/pharmacy/orders/${itemId}/`, {
      method: 'PATCH',
      body: JSON.stringify({}),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(getErrorMessage(data, 'Could not update order item.'))
      return
    }
    setItems((prev) => prev.map((row) => (row.id === itemId ? data : row)))
    if (notify) notify(`Order ${data.order_number} marked ${data.status}!`)
  }

  if (loading) {
    return (
      <div className="spinner-center">
        <BeatLoader color="#0d9488" />
      </div>
    )
  }

  const filtered =
    statusFilter === 'all'
      ? items
      : items.filter((item) => item.status === statusFilter)

  return (
    <div className="container">
      <h1 style={{ marginBottom: 16 }}>Pharmacy Orders</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {/* Status Filter Tabs */}
      <div className="pill-row">
        {STATUS_TABS.map((tab) => {
          const count =
            tab === 'all'
              ? items.length
              : items.filter((i) => i.status === tab).length
          return (
            <button
              key={tab}
              type="button"
              className={`filter-pill ${statusFilter === tab ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab)}
              style={{ textTransform: 'capitalize' }}
            >
              {tab} ({count})
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h3>No {statusFilter === 'all' ? '' : statusFilter} order items</h3>
          <p className="med-meta">Orders containing your medicines will appear here.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Medicine</th>
                  <th>Scheduled Slot</th>
                  <th>Qty</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.order_number}</strong>
                      <div className="med-meta">{item.customer_name}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.medicine_title}</div>
                      <div className="med-meta">{item.medicine_pack_size}</div>
                    </td>
                    <td>
                      {item.delivery_date || item.delivery_time_slot ? (
                        <div>
                          <div style={{ fontWeight: 600 }}>{item.delivery_date || '—'}</div>
                          <div className="med-meta">{item.delivery_time_slot}</div>
                        </div>
                      ) : (
                        <span className="med-meta">Standard</span>
                      )}
                    </td>
                    <td>{item.quantity}</td>
                    <td style={{ fontWeight: 700 }}>₹{Number(item.amount).toFixed(2)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      {item.next_status ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAdvance(item.id)}
                        >
                          Mark {item.next_status}
                        </button>
                      ) : (
                        <span className="med-meta">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
