import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { login as apiLogin, register as apiRegister, getOrders } from '../api/services'

export default function AccountPage() {
  const navigate = useNavigate()
  const { user, login, logout } = useAuth()
  const { fetchCart } = useCart()
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState([])

  useEffect(() => {
    if (user) {
      getOrders().then((r) => setOrders(r.data.orders)).catch(console.error)
    }
  }, [user])

  const handleSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      const fn = tab === 'login' ? apiLogin : apiRegister
      const payload = tab === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password }
      const res = await fn(payload)
      login(res.data.token, res.data.user)
      await fetchCart()
      navigate('/account')
    } catch (e) {
      setError(e.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => { logout(); setOrders([]) }

  if (user) {
    return (
      <div className="profile-card">
        <div className="profile-header">
          <div className="avatar">{user.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className="profile-name">{user.name}</div>
            <div className="profile-email">{user.email}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>logout</button>
        </div>

        <div className="section-label">my tickets</div>
        {orders.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--color-text-tertiary)', padding: '1rem 0' }}>
            no tickets yet
          </div>
        ) : (
          <div className="tickets-list">
            {orders.map((order) =>
              order.items.map((item, idx) =>
                item.seats.map((seat) => (
                  <div key={`${order._id}-${idx}-${seat.seatId}`} className="ticket-item">
                    <div>
                      <div className="ticket-name">{item.concert?.emoji} {item.concert?.name}</div>
                      <div className="ticket-detail">{seat.label} · {item.concert?.date}</div>
                    </div>
                    <span className="ticket-status">{order.status}</span>
                  </div>
                ))
              )
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-tabs">
        {['login', 'register'].map((t) => (
          <button
            key={t}
            className={`auth-tab ${tab === t ? 'active' : ''}`}
            onClick={() => { setTab(t); setError('') }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'register' && (
        <div className="form-group">
          <label className="form-label">full name</label>
          <input
            className="form-input"
            type="text"
            placeholder="Somchai Jaidee"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
      )}

      <div className="form-group">
        <label className="form-label">email</label>
        <input
          className="form-input"
          type="email"
          placeholder="your@email.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label className="form-label">password</label>
        <input
          className="form-input"
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />
      </div>

      {error && <div className="error-msg">{error}</div>}

      <button className="auth-submit" onClick={handleSubmit} disabled={loading}>
        {loading ? 'please wait...' : tab === 'login' ? 'login' : 'create account'}
      </button>
    </div>
  )
}