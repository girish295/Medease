import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import {
  apiFetch,
  clearTokens,
  getAccessToken,
  getRefreshToken,
} from './api'
import Layout from './components/Navbar'
import LiveWallpaper from './components/LiveWallpaper'
import ProtectedRoute from './components/ProtectedRoute'
import ToastContainer from './components/Toast'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import Login from './pages/Login'
import MedicineDetail from './pages/MedicineDetail'
import Medicines from './pages/Medicines'
import NotFound from './pages/NotFound'
import OrderDetail from './pages/OrderDetail'
import Orders from './pages/Orders'
import PharmacyDashboard from './pages/PharmacyDashboard'
import PharmacyMedicineForm from './pages/PharmacyMedicineForm'
import PharmacyMedicines from './pages/PharmacyMedicines'
import PharmacyOrders from './pages/PharmacyOrders'
import RegisterForm from './pages/RegisterForm'

const formatCartItem = (item) => ({
  id: item.id,
  medicine: item.medicine,
  title: item.medicine_title,
  pack_size: item.medicine_pack_size,
  price: Number(item.medicine_price),
  imageUrl: item.medicine_imageUrl,
  quantity: item.quantity,
})

const EMPTY_CART = { items: [], total_items: 0, total_price: 0 }

export default function App() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState(EMPTY_CART)
  const [toasts, setToasts] = useState([])

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const getCart = useCallback(async () => {
    if (!getAccessToken()) {
      setCart(EMPTY_CART)
      return
    }
    const res = await apiFetch('/api/cart/')
    if (res.ok) {
      const data = await res.json()
      setCart({
        id: data.id,
        items: (data.items || []).map(formatCartItem),
        total_items: data.total_items || 0,
        total_price: Number(data.total_price || 0),
      })
    } else if (res.status === 401) {
      setCart(EMPTY_CART)
    }
  }, [])

  const loadSession = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null)
      setCart(EMPTY_CART)
      return
    }
    try {
      const res = await apiFetch('/api/users/me/')
      if (res.ok) {
        const userData = await res.json()
        setUser(userData)
        await getCart()
        return userData
      } else {
        clearTokens()
        setUser(null)
        setCart(EMPTY_CART)
        return null
      }
    } catch {
      setUser(null)
      return null
    }
  }, [getCart])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  const handleLogout = async () => {
    const refresh = getRefreshToken()
    try {
      if (refresh) {
        await apiFetch('/api/users/logout/', {
          method: 'POST',
          body: JSON.stringify({ refresh }),
        })
      }
    } finally {
      clearTokens()
      setUser(null)
      setCart(EMPTY_CART)
      notify('Logged out safely.')
      navigate('/login')
    }
  }

  const handleAddToCart = async (medicineId, quantity = 1) => {
    const res = await apiFetch('/api/cart/add/', {
      method: 'POST',
      body: JSON.stringify({ medicine: medicineId, quantity }),
    })
    if (res.ok) {
      await getCart()
      notify('Added to your cart!')
      return true
    }
    const errData = await res.json().catch(() => null)
    notify(errData?.detail || 'Could not add item to cart.', 'error')
    return false
  }

  const handleUpdateCartQty = async (itemId, quantity) => {
    const res = await apiFetch(`/api/cart/items/${itemId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    })
    if (res.ok || res.status === 204) {
      await getCart()
    }
  }

  const handleRemoveCartItem = async (itemId) => {
    const res = await apiFetch(`/api/cart/items/${itemId}/`, {
      method: 'DELETE',
    })
    if (res.status === 204 || res.ok) {
      await getCart()
      notify('Item removed from cart.')
    }
  }

  return (
    <>
      <LiveWallpaper />
      <Layout user={user} cartCount={cart.total_items} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Home user={user} onAddToCart={handleAddToCart} />} />
        <Route path="/login" element={<Login onLoginSuccess={loadSession} />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route
          path="/medicines"
          element={<Medicines user={user} onAddToCart={handleAddToCart} />}
        />
        <Route
          path="/medicines/:id"
          element={<MedicineDetail onAddToCart={handleAddToCart} />}
        />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart
                cart={cart}
                onUpdateQty={handleUpdateCartQty}
                onRemoveItem={handleRemoveCartItem}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout cart={cart} onOrderPlaced={getCart} notify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetail notify={notify} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/pharmacy"
          element={
            <ProtectedRoute>
              <PharmacyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/medicines"
          element={
            <ProtectedRoute>
              <PharmacyMedicines notify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/medicines/new"
          element={
            <ProtectedRoute>
              <PharmacyMedicineForm notify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/medicines/:id/edit"
          element={
            <ProtectedRoute>
              <PharmacyMedicineForm notify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/orders"
          element={
            <ProtectedRoute>
              <PharmacyOrders notify={notify} />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </Layout>
    </>
  )
}
