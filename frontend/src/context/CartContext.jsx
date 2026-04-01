import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getCart, addToCart as apiAdd, removeFromCart as apiRemove, clearCart as apiClear } from '../api/services'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState({ items: [] })
  const [cartLoading, setCartLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!user) { setCart({ items: [] }); return }
    try {
      setCartLoading(true)
      const res = await getCart()
      setCart(res.data.cart || { items: [] })
    } catch {
      setCart({ items: [] })
    } finally {
      setCartLoading(false)
    }
  }, [user])

  useEffect(() => { fetchCart() }, [fetchCart])

  const addItem = async (concertId, seats) => {
    const res = await apiAdd({ concertId, seats })
    setCart(res.data.cart)
  }

  const removeItem = async (concertId) => {
    const res = await apiRemove(concertId)
    setCart(res.data.cart)
  }

  const clearItems = async () => {
    await apiClear()
    setCart({ items: [] })
  }

  const totalCount = cart.items?.reduce((sum, i) => sum + (i.seats?.length || 0), 0) || 0
  const subtotal = cart.items?.reduce((sum, i) => sum + i.seats?.reduce((s, seat) => s + seat.price, 0), 0) || 0

  return (
    <CartContext.Provider value={{ cart, cartLoading, addItem, removeItem, clearItems, fetchCart, totalCount, subtotal }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)