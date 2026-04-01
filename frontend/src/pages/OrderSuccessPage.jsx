import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getOrder } from '../api/services'

export default function OrderSuccessPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    getOrder(orderId).then((r) => setOrder(r.data.order)).catch(console.error)
  }, [orderId])

  return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      <div className="success-banner" style={{ display: 'block' }}>
        <div className="success-icon">✓</div>
        <div className="success-title">booking confirmed!</div>
        <div className="success-sub">
          your tickets have been booked. check your account for details.
        </div>
      </div>

      {order && (
        <div className="cart-summary">
          <div className="section-label" style={{ marginBottom: '0.75rem' }}>order summary</div>
          {order.items.map((item, i) =>
            item.seats.map((s) => (
              <div key={`${i}-${s.seatId}`} className="summary-row">
                <span>{item.concert?.emoji} {s.label}</span>
                <span>฿{s.price.toLocaleString()}</span>
              </div>
            ))
          )}
          <div className="summary-row"><span>service fee</span><span>฿{order.serviceFee.toLocaleString()}</span></div>
          <div className="summary-total"><span>total paid</span><span>฿{order.total.toLocaleString()}</span></div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: '1rem' }}>
        <button className="book-btn" onClick={() => navigate('/account')} style={{ flex: 1, padding: '10px' }}>
          view my tickets
        </button>
        <button className="checkout-btn" onClick={() => navigate('/')} style={{ flex: 1, marginTop: 0 }}>
          browse more concerts
        </button>
      </div>
    </div>
  )
}