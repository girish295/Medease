import { Link, useNavigate } from 'react-router-dom'
import { FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from 'react-icons/fi'

export default function Cart({ cart, onUpdateQty, onRemoveItem }) {
  const navigate = useNavigate()
  const items = cart.items || []
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="container" style={{ maxWidth: 1020 }}>
      <h1 style={{ marginBottom: 20 }}>My Cart</h1>

      {items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <FiShoppingBag size={34} color="#0d9488" style={{ marginBottom: 10 }} />
          <h3 style={{ marginBottom: 8 }}>Your cart is empty</h3>
          <p className="med-meta" style={{ marginBottom: 20 }}>
            Add medicines from the catalogue to place an order.
          </p>
          <Link to="/medicines" className="btn btn-primary">
            Browse Medicines
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.5fr) minmax(260px, 1fr)',
            gap: 20,
            alignItems: 'start',
          }}
        >
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--border)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 210px' }}>
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', background: 'var(--surface-muted)' }}
                    />
                  )}
                  <div>
                    <Link
                      to={`/medicines/${item.medicine}`}
                      className="med-title"
                      style={{ display: 'block' }}
                    >
                      {item.title}
                    </Link>
                    <div className="med-meta">
                      {item.pack_size} · ₹{item.price.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    background: 'var(--surface-muted)',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ background: 'transparent' }}
                    onClick={() =>
                      item.quantity > 1
                        ? onUpdateQty(item.id, item.quantity - 1)
                        : onRemoveItem(item.id)
                    }
                    aria-label="Decrease quantity"
                  >
                    <FiMinus />
                  </button>
                  <span style={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}>
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ background: 'transparent' }}
                    onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    <FiPlus />
                  </button>
                </div>

                <div style={{ minWidth: 82, textAlign: 'right', fontWeight: 700 }}>
                  ₹{(item.price * item.quantity).toFixed(2)}
                </div>

                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label="Remove item"
                >
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Price Details</h2>
            <div style={{ display: 'grid', gap: 10, fontSize: '0.92rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="med-meta">Sub Total ({cart.total_items} items)</span>
                <strong>₹{totalPrice.toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="med-meta">Delivery Fee</span>
                <strong style={{ color: 'var(--success)' }}>FREE</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  borderTop: '1px solid var(--border)',
                  fontSize: '1.2rem',
                  fontWeight: 800,
                }}
              >
                <span>Total Amount</span>
                <span>₹{totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 18 }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
