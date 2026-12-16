import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import { BeatLoader } from 'react-spinners'
import { apiFetch } from '../api'

export default function PharmacyMedicines({ notify }) {
  const [medicines, setMedicines] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
                    <th>Availability</th>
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
                      <td>{med.availability}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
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
                            <FiTrash2 /> Delete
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
    </div>
  )
}
