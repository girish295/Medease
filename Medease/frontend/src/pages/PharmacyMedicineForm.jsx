import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import { apiFetch, getErrorMessage } from '../api'

const CATEGORIES = [
  'Pain Relief',
  'Vitamins',
  'Cold & Cough',
  'Skin Care',
  'Baby Care',
]

export default function PharmacyMedicineForm({ notify }) {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    manufacturer: '',
    pack_size: '',
    composition: '',
    category: 'Pain Relief',
    price: '',
    image_url: 'https://picsum.photos/seed/medicine-new/300/300',
    availability: 'In Stock',
    description: '',
    is_prescription: false,
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    apiFetch(`/api/pharmacy/medicines/${id}/`)
      .then(async (res) => {
        if (!res.ok) {
          setError('Could not load medicine for editing.')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data) {
          setForm({
            title: data.title || '',
            manufacturer: data.manufacturer || '',
            pack_size: data.pack_size || '',
            composition: data.composition || '',
            category: data.category || 'Pain Relief',
            price: data.price || '',
            image_url: data.image_url || '',
            availability: data.availability || 'In Stock',
            description: data.description || '',
            is_prescription: Boolean(data.is_prescription),
          })
        }
      })
  }, [id, isEdit])

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const path = isEdit
        ? `/api/pharmacy/medicines/${id}/`
        : '/api/pharmacy/medicines/'
      const method = isEdit ? 'PATCH' : 'POST'
      const res = await apiFetch(path, {
        method,
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not save medicine.'))
        return
      }
      if (notify) notify(isEdit ? 'Medicine updated!' : 'Medicine added!')
      navigate('/pharmacy/medicines')
    } catch {
      setError('Unable to reach server.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container" style={{ maxWidth: 680 }}>
      <Link to="/pharmacy/medicines" className="btn btn-outline btn-sm" style={{ marginBottom: 16 }}>
        <FiArrowLeft /> Back to My Medicines
      </Link>

      <div className="card">
        <h1 style={{ fontSize: '1.45rem', marginBottom: 18 }}>
          {isEdit ? 'Edit Medicine' : 'Add Medicine'}
        </h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Manufacturer</label>
              <input
                className="input"
                value={form.manufacturer}
                onChange={(e) => updateField('manufacturer', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Pack Size</label>
              <input
                className="input"
                placeholder="e.g. 10 tablets"
                value={form.pack_size}
                onChange={(e) => updateField('pack_size', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Composition</label>
            <input
              className="input"
              placeholder="e.g. Paracetamol 650 mg"
              value={form.composition}
              onChange={(e) => updateField('composition', e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Price (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Availability</label>
              <select
                className="select"
                value={form.availability}
                onChange={(e) => updateField('availability', e.target.value)}
              >
                <option value="In Stock">In Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
            <div className="form-group">
              <label>Prescription Required</label>
              <select
                className="select"
                value={form.is_prescription ? 'yes' : 'no'}
                onChange={(e) => updateField('is_prescription', e.target.value === 'yes')}
              >
                <option value="no">No (Public)</option>
                <option value="yes">Yes (Members Only)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Image Address</label>
            <input
              type="url"
              className="input"
              value={form.image_url}
              onChange={(e) => updateField('image_url', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={3}
              className="textarea"
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Medicine'}
          </button>
        </form>
      </div>
    </div>
  )
}
