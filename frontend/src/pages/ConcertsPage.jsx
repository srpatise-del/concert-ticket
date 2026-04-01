import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getConcerts } from '../api/services'

const GENRES = ['all', 'pop', 'rock', 'electronic', 'hiphop']

export default function ConcertsPage() {
  const navigate = useNavigate()
  const [concerts, setConcerts] = useState([])
  const [genre, setGenre] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getConcerts(genre)
      .then((res) => setConcerts(res.data.concerts))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [genre])

  return (
    <>
      <div className="page-title">upcoming concerts</div>
      <div className="page-subtitle">find and book tickets for your favorite artists</div>

      <div className="filter-row">
        {GENRES.map((g) => (
          <button
            key={g}
            className={`filter-btn ${genre === g ? 'active' : ''}`}
            onClick={() => setGenre(g)}
          >
            {g}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loader">loading concerts...</div>
      ) : (
        <div className="concerts-grid">
          {concerts.map((c) => (
            <div key={c._id} className="concert-card" onClick={() => navigate(`/seats/${c._id}`)}>
              <div className="concert-img">
                {c.emoji}
                <span className="concert-genre">{c.genre}</span>
              </div>
              <div className="concert-info">
                <div className="concert-name">{c.name}</div>
                <div className="concert-artist">{c.artist}</div>
                <div className="concert-date">
                  {c.date} · {c.time}
                </div>
                <div className="concert-date" style={{ marginBottom: 10, fontSize: 11 }}>
                  {c.venue}
                </div>
                <div className="concert-price-row">
                  <span className="concert-price">
                    from ฿{c.price.standard.toLocaleString()}
                  </span>
                  <button className="book-btn" onClick={(e) => { e.stopPropagation(); navigate(`/seats/${c._id}`) }}>
                    book now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}