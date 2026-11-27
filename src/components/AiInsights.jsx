import { useEffect, useState } from 'react'
import { fetchPriceIntel, useOutfitStory } from '../lib/ai.js'

export function AiStoryLine({ product }) {
  const { story, loading } = useOutfitStory(product)

  if (loading) {
    return (
      <div className="ai-story ai-story--loading" aria-hidden="true">
        <span className="shimmer" style={{ width: '96%' }} />
        <span className="shimmer" style={{ width: '62%' }} />
      </div>
    )
  }

  if (!story) return null

  return (
    <p className="ai-story">
      <span className="ai-badge">✨ AI Styled</span> {story}
    </p>
  )
}

export function PriceIntelCard({ product, rows }) {
  const [points, setPoints] = useState([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setFailed(false)
    setPoints([])

    fetchPriceIntel(product, rows)
      .then((result) => {
        if (!alive) return
        setPoints(result)
        setLoading(false)
      })
      .catch(() => {
        if (!alive) return
        setFailed(true)
        setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [product, rows])

  return (
    <section className="price-intel" aria-live="polite">
      <header className="price-intel__head">
        <h2>
          <span aria-hidden="true">🧠</span> AI Price Intelligence
        </h2>
        <span className="ai-badge">✨ AI Styled</span>
      </header>

      {loading && (
        <div className="price-intel__skeleton" aria-hidden="true">
          {[0, 1, 2].map((row) => (
            <span key={row} className="shimmer" style={{ width: row === 1 ? '76%' : '92%' }} />
          ))}
        </div>
      )}

      {!loading && points.length > 0 && (
        <ul className="price-intel__list">
          {points.map((point) => (
            <li key={point.icon + point.text}>
              <span className="price-intel__icon" aria-hidden="true">
                {point.icon}
              </span>
              <p>{point.text}</p>
            </li>
          ))}
        </ul>
      )}

      {!loading && failed && (
        <p className="muted small">Price intelligence is resting right now — the table above still has every number.</p>
      )}
    </section>
  )
}
