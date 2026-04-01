import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { checkout } from '../api/services'

const METHODS = [
  { id: 'promptpay', icon: '📱', name: 'PromptPay' },
  { id: 'card', icon: '💳', name: 'Credit / Debit Card' },
  { id: 'truemoney', icon: '🟠', name: 'TrueMoney Wallet' },
]

export default function PaymentPage() {
  const navigate = useNavigate()
  const { cart, subtotal, clearItems } = useCart()
  const { user } = useAuth()

  const [paymentMethod, setPaymentMethod] = useState('promptpay')
  const [contact, setContact] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fee = Math.round(subtotal * 0.05)
  const items = cart?.items || []

  const handlePay = async () => {
    setError('')
    if (!contact.name || !contact.email) { setError('Please fill in your name and email'); return }
    setLoading(true)
    try {
      const res = await checkout({
        paymentMethod,
        contactInfo: contact,
      })
      await clearItems()
      navigate(`/order-success/${res.data.order._id}`)
    } catch (e) {
      setError(e.response?.data?.message || 'Payment failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button className="back-btn" onClick={() => navigate('/cart')}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M8 2L4 6l4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        back to cart
      </button>
      <div className="page-title">payment</div>
      <div className="page-subtitle" style={{ marginBottom: '1.5rem' }}>complete your booking</div>

      <div className="payment-grid">
        <div>
          <div className="section-label">contact info</div>
          {['name', 'email', 'phone'].map((field) => (
            <div className="form-group" key={field}>
              <label className="form-label">{field}</label>
              <input
                className="form-input"
                type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                placeholder={field === 'name' ? 'Somchai Jaidee' : field === 'email' ? 'your@email.com' : '081-234-5678'}
                value={contact[field]}
                onChange={(e) => setContact({ ...contact, [field]: e.target.value })}
              />
            </div>
          ))}

          <div className="section-label" style={{ marginTop: '1.5rem' }}>payment method</div>
          <div className="payment-methods">
            {METHODS.map((m) => (
              <div
                key={m.id}
                className={`payment-method ${paymentMethod === m.id ? 'selected' : ''}`}
                onClick={() => setPaymentMethod(m.id)}
              >
                <span className="payment-method-icon">{m.icon}</span>
                <span className="payment-method-name">{m.name}</span>
                <div className={`radio-dot ${paymentMethod === m.id ? 'checked' : ''}`} />
              </div>
            ))}
          </div>

          {paymentMethod === 'card' && (
            <>
              <div className="form-group">
                <label className="form-label">card number</label>
                <input className="form-input" type="text" placeholder="1234 5678 9012 3456" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">expiry</label>
                  <input className="form-input" type="text" placeholder="MM/YY" />
                </div>
                <div className="form-group">
                  <label className="form-label">CVV</label>
                  <input className="form-input" type="text" placeholder="123" />
                </div>
              </div>
            </>
          )}

          {error && <div className="error-msg">{error}</div>}
        </div>

        <div>
          <div className="order-summary-panel">
            <div className="section-label">order summary</div>
            {items.map((item) =>
              item.seats.map((s) => (
                <div key={`${item.concert?._id}-${s.seatId}`} className="summary-row">
                  <span>{item.concert?.emoji} {s.label}</span>
                  <span>฿{s.price.toLocaleString()}</span>
                </div>
              ))
            )}
            <div className="summary-row"><span>service fee</span><span>฿{fee.toLocaleString()}</span></div>
            <div className="summary-total"><span>total</span><span>฿{(subtotal + fee).toLocaleString()}</span></div>
            <button className="pay-btn" onClick={handlePay} disabled={loading}>
              {loading ? 'processing...' : 'confirm payment'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}