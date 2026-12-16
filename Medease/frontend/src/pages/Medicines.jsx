import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiLock, FiPlus, FiSearch, FiStar } from 'react-icons/fi'
import { BeatLoader } from 'react-spinners'
import { apiFetch, getAccessToken } from '../api'

const CATEGORIES = [
  'Pain Relief',
  'Vitamins',
  'Cold & Cough',
  'Skin Care',
  'Baby Care',
]

export default function Medicines({ user, onAddToCart }) {
  const navigate = useNavigate()
  const [urlParams] = useSearchParams()
  const initialCategory = urlParams.get('category') || ''
  const initialSearch = urlParams.get('search') || ''

  const [medicines, setMedicines] = useState([])
  const [count, setCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const [category, setCategory] = useState(initialCategory)
  const [manufacturer, setManufacturer] = useState('')
  const [rating, setRating] = useState('')
  const [ordering, setOrdering] = useState('')
  const [searchInput, setSearchInput] = useState(initialSearch)
  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [manufacturers, setManufacturers] = useState([])

  const [rxMedicines, setRxMedicines] = useState([])
  const [rxLocked, setRxLocked] = useState(false)

  useEffect(() => {
    apiFetch('/api/medicines/filters/')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.manufacturers) setManufacturers(data.manufacturers)
      })
      .catch(() => {})
  }, [user])

  useEffect(() => {
    setRxLocked(false)
    apiFetch('/api/medicines/?is_prescription=true&page_size=6')
      .then(async (res) => {
        if (res.status === 401) {
          setRxMedicines([])
          setRxLocked(true)
          return
        }
        if (res.ok) {
          const data = await res.json()
          setRxMedicines(data.results || [])
        }
      })
      .catch(() => {})
  }, [user])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    params.set('page', String(page))
    if (category) params.set('category', category)
    if (manufacturer) params.set('manufacturer', manufacturer)
    if (rating) params.set('rating', rating)
    if (ordering) params.set('ordering', ordering)
    if (searchQuery) params.set('search', searchQuery)

    apiFetch(`/api/medicines/?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setMedicines(data.results || [])
        setCount(data.count || 0)
        setTotalPages(data.total_pages || 1)
      })
      .finally(() => setLoading(false))
  }, [page, category, manufacturer, rating, ordering, searchQuery, user])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    setSearchQuery(searchInput.trim())
  }

  const clearFilters = () => {
    setCategory('')
    setManufacturer('')
    setRating('')
    setOrdering('')
    setSearchInput('')
    setSearchQuery('')
    setPage(1)
  }

  const handleQuickAdd = async (e, medId) => {
    e.preventDefault()
    e.stopPropagation()
    if (!getAccessToken()) {
      navigate('/login')
      return
    }
    if (onAddToCart) {
      await onAddToCart(medId, 1)
    }
  }

  return (
    <div className="container">
      {/* Prescription Medicines Strip */}
      <section className="rx-strip">
        <div className="rx-strip-header">
          <div>
            <h2 style={{ fontSize: '1.15rem' }}>Prescription Medicines</h2>
            <p className="med-meta" style={{ margin: '2px 0 0' }}>
              Members-only prescription catalogue
            </p>
          </div>
          {rxLocked && (
            <Link to="/login" className="btn btn-primary btn-sm">
              <FiLock size={14} /> Log in to view
            </Link>
          )}
        </div>

        {rxLocked ? (
          <div className="alert alert-info" style={{ marginBottom: 0 }}>
            Log in to view Prescription Medicines (6 medicines available for signed-in members).
          </div>
        ) : (
          <div className="rx-grid">
            {rxMedicines.map((med) => (
              <Link key={med.id} to={`/medicines/${med.id}`} className="rx-card">
                <span className="rx-tag" style={{ marginBottom: 6 }}>Rx</span>
                <div className="med-title" style={{ fontSize: '0.88rem' }}>{med.title}</div>
                <div className="med-meta">{med.pack_size}</div>
                <div className="price" style={{ marginTop: 6, fontSize: '0.95rem' }}>
                  ₹{Number(med.price).toFixed(2)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Category Pills */}
      <div className="pill-row">
        <button
          type="button"
          className={`filter-pill ${category === '' ? 'active' : ''}`}
          onClick={() => {
            setCategory('')
            setPage(1)
          }}
        >
          All Medicines
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={`filter-pill ${category === c ? 'active' : ''}`}
            onClick={() => {
              setCategory(category === c ? '' : c)
              setPage(1)
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="catalog-layout">
        {/* Filter Sidebar */}
        <aside className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1rem' }}>Filters</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
              Reset
            </button>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              className="select"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                setPage(1)
              }}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Manufacturer</label>
            <select
              className="select"
              value={manufacturer}
              onChange={(e) => {
                setManufacturer(e.target.value)
                setPage(1)
              }}
            >
              <option value="">All Manufacturers</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Minimum Rating</label>
            <select
              className="select"
              value={rating}
              onChange={(e) => {
                setRating(e.target.value)
                setPage(1)
              }}
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5 ★ & above</option>
              <option value="4">4.0 ★ & above</option>
              <option value="3">3.0 ★ & above</option>
            </select>
          </div>
        </aside>

        {/* Main Catalogue */}
        <div>
          <div
            style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <form
              onSubmit={handleSearchSubmit}
              style={{ display: 'flex', gap: 8, flex: '1 1 280px' }}
            >
              <input
                className="input"
                placeholder="Search medicine or manufacturer (press Enter)..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                <FiSearch size={16} /> Search
              </button>
            </form>

            <select
              className="select"
              style={{ width: 'auto', minWidth: 190 }}
              value={ordering}
              onChange={(e) => {
                setOrdering(e.target.value)
                setPage(1)
              }}
            >
              <option value="">Sort: Default</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-rating">Rating: High to Low</option>
            </select>
          </div>

          <p className="med-meta" style={{ marginBottom: 14 }}>
            Showing {medicines.length} of {count} medicines
          </p>

          {loading ? (
            <div className="spinner-center">
              <BeatLoader color="#0d9488" />
            </div>
          ) : medicines.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 44 }}>
              <h3 style={{ marginBottom: 6 }}>No medicines found</h3>
              <p className="med-meta" style={{ marginBottom: 16 }}>
                Try adjusting your filters or search query.
              </p>
              <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="medicine-grid">
                {medicines.map((med) => (
                  <Link key={med.id} to={`/medicines/${med.id}`} className="med-card">
                    <div className="med-card-img-wrap">
                      <img src={med.imageUrl} alt={med.title} />
                    </div>
                    <div className="med-card-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="med-meta">{med.category}</span>
                        {med.is_prescription && <span className="rx-tag">Rx</span>}
                      </div>
                      <div className="med-title">{med.title}</div>
                      <div className="med-meta">{med.manufacturer}</div>
                      <div className="med-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{med.pack_size}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <FiStar size={13} color="#d97706" /> {med.rating}
                        </span>
                      </div>
                      <div className="med-price-row">
                        <span className="price">₹{Number(med.price).toFixed(2)}</span>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={med.availability !== 'In Stock'}
                          onClick={(e) => handleQuickAdd(e, med.id)}
                        >
                          <FiPlus size={14} /> Add
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 14,
                  marginTop: 26,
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
      </div>
    </div>
  )
}
