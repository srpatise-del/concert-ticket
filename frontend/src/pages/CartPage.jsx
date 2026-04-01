import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function CartPage() {
  const navigate = useNavigate()
  const { cart, removeItem, subtotal, cartLoading } = useCart()
  const fee = Math.round(subtotal * 0.05)

  if (cartLoading) return <div className="loader">loading cart...</div>

  const items = cart?.items || []

  return (
    <>
      <div className="page-title">cart</div>
      <div className="page-subtitle">review your tickets before checkout</div>

      {items.length === 0 ? (
        <div className="empty-cart">
          <p style={{ marginBottom: '0.75rem' }}>your cart is empty</p>
          <button className="book-btn" onClick={() => navigate('/')} style={{ padding: '8px 16px', fontSize: 13 }}>
            browse concerts
          </button>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) =>
              item.seats.map((seat) => (
                <div key={`${item.concert?._id}-${seat.seatId}`} className="cart-item">
                  <div className="cart-item-emoji">{item.concert?.emoji}</div>
                  <div>
                    <div className="cart-item-name">{item.concert?.name}</div>
                    <div className="cart-item-detail">{seat.label} · {item.concert?.date}</div>
                    <button className="remove-btn" onClick={() => removeItem(item.concert?._id)}>
                      remove
                    </button>
                  </div>
                  <div className="cart-item-price">฿{seat.price.toLocaleString()}</div>
                </div>
              ))
            )}
          </div>

          <div className="cart-summary">
            <div className="summary-row"><span>subtotal</span><span>฿{subtotal.toLocaleString()}</span></div>
            <div className="summary-row"><span>service fee (5%)</span><span>฿{fee.toLocaleString()}</span></div>
            <div className="summary-total"><span>total</span><span>฿{(subtotal + fee).toLocaleString()}</span></div>
            <button className="checkout-btn" onClick={() => navigate('/payment')}>
              proceed to payment
            </button>
          </div>
        </>
      )}
    </>
  )
}