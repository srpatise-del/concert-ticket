import { useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { totalCount } = useCart()

  return (
    <nav className="nav">
      <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        ENCORE
      </div>
      <div className="nav-links">
        <button
          className={`nav-link ${pathname === '/' ? 'active' : ''}`}
          onClick={() => navigate('/')}
        >
          concerts
        </button>
        <button
          className={`nav-link ${pathname === '/account' ? 'active' : ''}`}
          onClick={() => navigate('/account')}
        >
          account
        </button>
        <button className="cart-btn" onClick={() => navigate('/cart')}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M1 1h2l2.5 8h7l1.5-5H4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="7" cy="13" r="1" fill="currentColor" />
            <circle cx="12" cy="13" r="1" fill="currentColor" />
          </svg>
          cart
          <span className="cart-badge">{totalCount}</span>
        </button>
      </div>
    </nav>
  )
}