import { fetchAuthSession } from 'aws-amplify/auth'
import { API_URL } from '../config/aws'

// Common API request function
async function request(endpoint, method = 'GET', body = null, authenticated = false) {

  const headers = {
    'Content-Type': 'application/json',
  }

  // Attach Cognito ID token for protected APIs
  if (authenticated) {
    const session = await fetchAuthSession()
    const token = session.tokens?.idToken?.toString()

    if (!token) {
      throw new Error('Please login first')
    }

    headers.Authorization = token
  }

  const options = {
    method,
    headers,
  }

  if (body !== null) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_URL}${endpoint}`, options)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}


// ==============================
// Product Service
// ==============================

export const getProducts = () =>
  request('/products')

export const getProduct = (productId) =>
  request(`/products/${encodeURIComponent(productId)}`)


// ==============================
// Shopping Cart Service
// ==============================

export const getCart = () =>
  request('/cart', 'GET', null, true)

export const addToCart = (productId, quantity = 1) =>
  request('/cart', 'POST', {
    product_id: productId,
    quantity,
  }, true)

export const updateCart = (productId, quantity) =>
  request(`/cart/${encodeURIComponent(productId)}`, 'PUT', {
    quantity,
  }, true)

export const removeFromCart = (productId) =>
  request(`/cart/${encodeURIComponent(productId)}`, 'DELETE', null, true)


// ==============================
// Order Service
// ==============================

export const getOrders = () =>
  request('/orders', 'GET', null, true)

export const getOrder = (orderId) =>
  request(`/orders/${encodeURIComponent(orderId)}`, 'GET', null, true)

export const placeOrder = (items, totalAmount) =>
  request('/orders', 'POST', {
    items,
    total_amount: totalAmount,
  }, true)