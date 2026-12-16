import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiEdit2, FiPackage, FiPlus, FiSearch, FiTrash2, FiTruck } from 'react-icons/fi'
import { BeatLoader } from 'react-spinners'
import { apiFetch, getErrorMessage } from '../api'

export default function PharmacyMedicines({ notify }) {
  const [medicines, setMedicines] = useState([])
  const [restocks, setRestocks] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadRestocks = () => {
    apiFetch('/api/pharmacy/restocks/')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setRestocks(Array.isArray(data) ? data : data.results || []))
      .catch(() => {})
  }

  const loadMedicines = () => {
    setLoading(true)
    const params = new URLSearchParams()
    params.set('page', String(page))
    if (searchQuery) params.set('search', searchQuery)

    apiFetch(`/api/pharmacy/medicines/?${params.toString()}`)
      .then(async (res) => {
        if (res.status === 403) {
          setError('Access denied. Only pharmacy accounts can manage medicines.')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data) {
          setMedicines(data.results || [])
          setTotalPages(data.total_pages || 1)
        }
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadMedicines()
    loadRestocks()
  }, [page, searchQuery])

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return
    const res = await apiFetch(`/api/pharmacy/medicines/${id}/`, {
      method: 'DELETE',
    })
    if (res.status === 204 || res.ok) {
      if (notify) notify(`Deleted "${title}".`)
      loadMedicines()
    }
  }

  const handleToggleStock = async (med) => {
    const nextAvail = med.availability === 'In Stock' ? 'Out of Stock' : 'In Stock'
    const res = await apiFetch(`/api/pharmacy/medicines/${med.id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ availability: nextAvail }),
    })
    if (res.ok) {
      if (notify) notify(`${med.title} marked ${nextAvail}.`)
      loadMedicines()
    }
  }

  const handleOrderFromCompany = async (med) => {
    const res = await apiFetch('/api/pharmacy/restocks/', {
      method: 'POST',
      body: JSON.stringify({ medicine: med.id, quantity: 50 }),
    })
    const data = await res.json()
    if (!res.ok) {
      if (notify) notify(getErrorMessage(data, 'Could not place restock order.'), 'error')
      return
    }
    if (notify) notify(`Ordered 50 packs of ${med.title} from ${med.manufacturer}!`)
    loadRestocks()
  }

  const handleAdvanceRestock = async (restockId) => {
    const res = await apiFetch(`/api/pharmacy/restocks/${restockId}/`, {
      method: 'PATCH',
      body: JSON.stringify({}),
    })
    const data = await res.json()
    if (!res.ok) {
      if (notify) notify(getErrorMessage(data, 'Could not update restock order.'), 'error')
      return
    }
    setRestocks((prev) => prev.map((r) => (r.id === restockId ? data : r)))
    if (data.status === 'received') {
      if (notify) notify(`${data.medicine_title} received & marked In Stock!`)
      loadMedicines()
    } else if (notify) {
      notify(`Restock for ${data.medicine_title} is now ${data.status.replace('_', ' ')}.`)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearchQuery(searchInput.trim())
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    )
  }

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
        <h1>My Medicines</h1>
        <Link to="/pharmacy/medicines/new" className="btn btn-primary">
          <FiPlus /> Add Medicine
        </Link>
      </div>

      <form
        onSubmit={handleSearch}
        style={{ display: 'flex', gap: 8, maxWidth: 440, marginBottom: 18 }}
      >
        <input
          className="input"
          placeholder="Search your medicines..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn btn-outline">
          <FiSearch /> Search
        </button>
      </form>

      {loading ? (
        <div className="spinner-center">
          <BeatLoader color="#0d9488" />
        </div>
      ) : (
        <>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Category</th>
                    <th>Pack Size</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med) => (
                    <tr key={med.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={med.image_url}
                            alt={med.title}
                            style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600 }}>{med.title}</div>
                            <div className="med-meta">{med.manufacturer}</div>
                          </div>
                        </div>
                      </td>
                      <td>{med.category}</td>
                      <td>{med.pack_size}</td>
                      <td>₹{Number(med.price).toFixed(2)}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggleStock(med)}
                          className="status-badge"
                          title="Click to toggle stock status"
                          style={{
                            border: 'none',
                            cursor: 'pointer',
                            background: med.availability === 'In Stock' ? '#dcfce7' : '#fee2e2',
                            color: med.availability === 'In Stock' ? '#16a34a' : '#dc2626',
                          }}
                        >
                          {med.availability}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {med.availability === 'Out of Stock' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleOrderFromCompany(med)}
                            >
                              <FiTruck size={13} /> Order from Company
                            </button>
                          )}
                          <Link
                            to={`/pharmacy/medicines/${med.id}/edit`}
                            className="btn btn-outline btn-sm"
                          >
                            <FiEdit2 /> Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => handleDelete(med.id, med.title)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 14,
              marginTop: 20,
              marginBottom: 32,
            }}
          >
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span className="med-meta">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Manufacturer Restock Orders */}
      <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiPackage color="#0d9488" />
          <h2 style={{ fontSize: '1.1rem' }}>Manufacturer Restock Orders</h2>
        </div>

        {restocks.length === 0 ? (
          <div style={{ padding: 24 }} className="med-meta">
            No company restock orders yet. Toggle any medicine to &quot;Out of Stock&quot; and click &quot;Order from Company&quot;.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Company / Manufacturer</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {restocks.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.medicine_title}</div>
                      <div className="med-meta">{r.medicine_pack_size}</div>
                    </td>
                    <td>{r.manufacturer}</td>
                    <td>{r.quantity} packs</td>
                    <td>
                      <span
                        className="status-badge"
                        style={{
                          background:
                            r.status === 'received'
                              ? '#dcfce7'
                              : r.status === 'in_transit'
                                ? '#fef3c7'
                                : '#dbeafe',
                          color:
                            r.status === 'received'
                              ? '#16a34a'
                              : r.status === 'in_transit'
                                ? '#d97706'
                                : '#2563eb',
                        }}
                      >
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      {r.next_status === 'in_transit' && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleAdvanceRestock(r.id)}
                        >
                          Mark In Transit
                        </button>
                      )}
                      {r.next_status === 'received' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAdvanceRestock(r.id)}
                        >
                          Mark Received &amp; Restock
                        </button>
                      )}
                      {!r.next_status && <span className="med-meta">In Stock</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
