import api from './axios'

// ── Auth ──────────────────────────────────────────────
export const login = (data) => api.post('/auth/login', data)
export const register = (data) => api.post('/auth/register', data)
export const getMe = () => api.get('/auth/me')
export const updateProfile = (data) => api.put('/auth/profile', data)

// ── Concerts ──────────────────────────────────────────
export const getConcerts = (genre) =>
  api.get('/concerts', { params: genre && genre !== 'all' ? { genre } : {} })
export const getConcert = (id) => api.get(`/concerts/${id}`)

// ── Seats ─────────────────────────────────────────────
export const getSeats = (concertId, zone) =>
  api.get(`/seats/${concertId}`, { params: zone ? { zone } : {} })
export const reserveSeats = (data) => api.post('/seats/reserve', data)
export const releaseSeats = (data) => api.post('/seats/release', data)

// ── Cart ──────────────────────────────────────────────
export const getCart = () => api.get('/cart')
export const addToCart = (data) => api.post('/cart', data)
export const removeFromCart = (concertId) => api.delete(`/cart/${concertId}`)
export const clearCart = () => api.delete('/cart')

// ── Orders ────────────────────────────────────────────
export const checkout = (data) => api.post('/orders/checkout', data)
export const getOrders = () => api.get('/orders')
export const getOrder = (id) => api.get(`/orders/${id}`)