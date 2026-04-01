import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getConcert, getSeats } from '../api/services'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const ZONE_CONFIG = {
  vip:      { rows: 3, cols: 8 },
  standard: { rows: 5, cols: 10 },
  standing: { rows: 4, cols: 12 },
}

export default function SeatsPage() {
  const { concertId } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { user } = useAuth()

  const [concert, setConcert] = useState(null)
  const [zone, setZone] = useState('standard')
  const [takenSeats, setTakenSeats] = useState([])
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    getConcert(concertId).then((r) => setConcert(r.data.concert)).catch(console.error)
  }, [concertId])

  useEffect(() => {
    setLoading(true)
    setSelected([])
    getSeats(concertId, zone)
      .then((r) => setTakenSeats(r.data.seats.filter((s) => s.status !== 'available').map((s) => s.seatId)))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [concertId, zone])

  const getPrice = (z) => {
    if (!concert) return 0
    if (z === 'vip') return concert.price.vip
    if (z === 'standing') return Math.round(concert.price.standard * 0.6)
    return concert.price.standard
  }

  const toggleSeat = (seatId) => {
    setSelected((prev) => {
      const exists = prev.find((s) => s.seatId === seatId)
      if (exists) return prev.filter((s) => s.seatId !== seatId)
      if (prev.length >= 6) return prev
      return [...prev, {
        seatId,
        zone,
        price: getPrice(zone),
        label: `${zone.toUpperCase()} ${seatId}`,
      }]
    })
  }

  const handleAddToCart = async () => {
    if (!user) { navigate('/account'); return }
    if (selected.length === 0) return
    setAdding(true)
    try {
      await addItem(concertId, selected)
      navigate('/cart')
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  const total = selected.reduce((sum, s) => sum + s.price, 0)
  const { rows, cols } = ZONE_CONFIG[zone]

  const zones = concert
    ? [
        { id: 'vip', label: `VIP ฿${concert.price.vip.toLocaleString()}` },
        { id: 'standard', label: `Standard ฿${concert.price.standard.toLocaleString()}` },
        { id: 'standing', label: `Standing ฿${Math.round(concert.price.standard * 0.6).toLocaleString()}` },
      ]
    : []

  return (
    <>
      <button className="back-btn" onClick={() => navigate('/')}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M8 2L4 6l4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        back to concerts
      </button>

      {concert && (
        <>
          <div className="page-title">{concert.name}</div>
          <div className="page-subtitle">{concert.artist} · {concert.date} · {concert.venue}</div>
        </>
      )}

      <div className="seat-layout">
        <div>
          <div className="stage-area">— STAGE —</div>
          <div className="zone-tabs">
            {zones.map((z) => (
              <div
                key={z.id}
                className={`zone-tab ${zone === z.id ? 'active' : ''}`}
                onClick={() => setZone(z.id)}
              >
                {z.label}
              </div>
            ))}
          </div>

          {loading ? (
            <div className="loader">loading seats...</div>
          ) : (
            <div className="seats-grid">
              {Array.from({ length: rows }, (_, r) => {
                const rowLabel = String.fromCharCode(65 + r)
                return (
                  <div key={rowLabel} className="seat-row">
                    <span className="row-label">{rowLabel}</span>
                    {Array.from({ length: cols }, (_, c) => {
                      const seatId = `${rowLabel}${c + 1}`
                      const taken = takenSeats.includes(seatId)
                      const isSelected = selected.some((s) => s.seatId === seatId)
                      return (
                        <div
                          key={seatId}
                          className={`seat ${taken ? 'taken' : ''} ${isSelected ? 'selected' : ''} ${zone === 'vip' ? 'vip' : ''}`}
                          onClick={() => !taken && toggleSeat(seatId)}
                        >
                          {c + 1}
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          )}

          <div className="seat-legend">
            <div className="legend-item"><div className="legend-dot" style={{ background: 'var(--color-bg)' }} /> available</div>
            <div className="legend-item"><div className="legend-dot" style={{ background: 'var(--color-bg-secondary)' }} /> taken</div>
            <div className="legend-item"><div className="legend-dot" style={{ background: 'var(--color-text)' }} /> selected</div>
            <div className="legend-item"><div className="legend-dot" style={{ background: '#c9a227', borderColor: '#c9a227' }} /> VIP</div>
          </div>
        </div>

        <div className="order-panel">
          <div className="order-title">your order</div>
          {concert && (
            <>
              <div className="order-concert">{concert.name}</div>
              <div className="order-date">{concert.date} · {concert.time}</div>
            </>
          )}
          <div className="selected-seats">
            {selected.length === 0 ? (
              <div className="no-seat">no seats selected</div>
            ) : (
              selected.map((s) => (
                <div key={s.seatId} className="seat-item">
                  <span className="seat-item-name">{s.label}</span>
                  <span className="seat-item-price">฿{s.price.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
          <div className="order-total">
            <span className="total-label">total</span>
            <span className="total-amount">฿{total.toLocaleString()}</span>
          </div>
          <button
            className="proceed-btn"
            onClick={handleAddToCart}
            disabled={selected.length === 0 || adding}
          >
            {adding ? 'adding...' : user ? 'add to cart' : 'login to book'}
          </button>
        </div>
      </div>
    </>
  )
}