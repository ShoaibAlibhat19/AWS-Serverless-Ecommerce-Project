import {
  createContext,
  useEffect,
  useState,
  useCallback,
} from 'react'

import { useAuth } from '../hooks/useAuth'

import {
  getCart,
  addToCart,
  updateCart,
  removeFromCart,
} from '../services/api'

export const CartContext = createContext(null)

export function CartProvider({ children }) {

  const { isAuthenticated, user } = useAuth()

  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Retrieve customer cart
  const loadCart = useCallback(async () => {

    if (!isAuthenticated) {
      setCartItems([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const items = await getCart()
      setCartItems(items)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }

  }, [isAuthenticated])

  // Load cart when customer authentication changes
  useEffect(() => {
    loadCart()
  }, [loadCart, user])

  // Add product
  const addItem = async (productId, quantity = 1) => {

    if (!isAuthenticated) {
      throw new Error('Please login first')
    }

    await addToCart(productId, quantity)
    await loadCart()
  }

  // Update quantity
  const updateItem = async (productId, quantity) => {

    if (quantity < 1) {
      return
    }

    await updateCart(productId, quantity)
    await loadCart()
  }

  // Remove product
  const removeItem = async (productId) => {

    await removeFromCart(productId)
    await loadCart()
  }

  // Calculate total number of items
  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity),
    0
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        loading,
        error,
        loadCart,
        addItem,
        updateItem,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}