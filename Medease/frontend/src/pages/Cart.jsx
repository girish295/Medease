import { Link, useNavigate } from 'react-router-dom'
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi'

export default function Cart({ cart, onUpdateQty, onRemoveItem }) {
  const navigate = useNavigate()
  const items = cart.items || []
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <h1 style={{ marginBottom: 20 }}>Your Cart</h1>

      {items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ marginBottom: 8 }}>Your cart is empty</h3>
          <p className="med-meta" style={{ marginBottom: 20 }}>
            Add medicines from the catalogue to place an order.
          </p>
          <Link to="/medicines" className="btn btn-primary">
            Browse Medicines
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--border)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 220px' }}>
                  <Link
                    to={`/medicines/${item.medicine}`}
                    className="med-title"
                    style={{ display: 'block' }}
                  >
                    {item.title}
                  </Link>
                  <div className="med-meta">
                    {item.pack_size} · ₹{item.price.toFixed(2)} each
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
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
                    className="btn btn-outline btn-sm"
                    onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    <FiPlus />
                  </button>
                </div>

                <div style={{ minWidth: 90, textAlign: 'right', fontWeight: 700 }}>
                  ₹{(item.price * item.quantity).toFixed(2)}
                </div>

                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => onRemoveItem(item.id)}
                >
                  <FiTrash2 /> Remove
                </button>
              </div>
            ))}
          </div>

          <div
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
              <div className="stat-label">Total ({cart.total_items} items)</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                ₹{totalPrice.toFixed(2)}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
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
