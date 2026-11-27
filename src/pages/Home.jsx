import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoldRule } from '../components/UI.jsx'
import GenderToggle from '../components/GenderToggle.jsx'
import { useGender } from '../context/GenderContext.jsx'
import { lowestPrice } from '../data/products.js'
import { fetchLiveCatalog } from '../lib/products.js'
import { parseQuery } from '../lib/search.js'

const features = [
  {
    title: 'Discover',
    text: 'Search 5 lakh+ sellers, local boutiques and every major platform from one elegant bar.',
    to: '/discover',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    ),
  },
  {
    title: 'Compare',
    text: 'Same outfit, four platforms, one table. We surface the lowest price and the fastest delivery.',
    to: '/compare',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.6 13.3 13.3 20.6a2 2 0 0 1-2.8 0l-7-7A2 2 0 0 1 3 12V4h8a2 2 0 0 1 1.4.6l8.2 8.2a2 2 0 0 1 0 2.8Z" />
        <circle cx="7.5" cy="7.5" r="1.4" />
      </svg>
    ),
  },
  {
    title: 'Try On',
    text: 'Upload one photo and see how the outfit drapes on you — powered by AI, no studio needed.',
    to: '/try-on',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 3h6l-1.5 3.2L16 8l-1 4H9L8 8l2.5-1.8L9 3Z" />
        <path d="M9 11.8c0 3 .8 5.2-.4 9.2h6.8c-1.2-4-.4-6.2-.4-9.2" />
      </svg>
    ),
  },
]

const stats = [
  { value: 60, suffix: 'M+', label: 'Shoppers' },
  { value: 5, suffix: ' Lakh+', label: 'Sellers' },
  { value: 4, label: 'Platforms Compared' },
  { value: 600, prefix: '₹', label: 'Avg Savings' },
  { value: 38, suffix: '%', label: 'Fewer Returns' },
]

function StatCounter({ value, prefix = '', suffix = '', label }) {
  const ref = useRef(null)
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value)
      return
    }

    let frame
    const animate = () => {
      const start = performance.now()
      const tick = (now) => {
        const progress = Math.min((now - start) / 1400, 1)
        setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        animate()
      },
      { threshold: 0.4 }
    )
    observer.observe(node)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <div className="stat" ref={ref}>
      <strong aria-label={`${prefix}${value}${suffix} ${label}`}>
        {prefix}
        {display}
        {suffix}
      </strong>
      <span>{label}</span>
    </div>
  )
}

export default function Home() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const { setGender } = useGender()

  // Trending comes straight from the live shop catalogues.
  const [live, setLive] = useState([])
  const [liveLoading, setLiveLoading] = useState(true)

  useEffect(() => {
    let alive = true
    fetchLiveCatalog({ gender: 'women', limit: 3 })
      .then((products) => {
        if (!alive) return
        setLive(products.slice(0, 3))
        setLiveLoading(false)
      })
      .catch(() => {
        if (!alive) return
        setLive([])
        setLiveLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const trending = live

  const search = (e) => {
    e.preventDefault()
    const value = q.trim()
    if (!value) return
    const { gender: searchedGender } = parseQuery(value)
    if (searchedGender) setGender(searchedGender)
    navigate(`/discover?q=${encodeURIComponent(value)}`)
  }

  return (
    <>
      <section className="hero">
        <div className="hero__glow hero__glow--a" />
        <div className="hero__glow hero__glow--b" />
        <div className="hero__grid-overlay" />

        <div className="container hero__content">
          <span className="eyebrow">
            <span className="pulse-dot" /> India's AI Fashion Aggregator
          </span>

          <h1 className="hero__title">
            Discover Local.
            <br />
            <span className="gold-text">Compare Smart.</span>
            <br />
            Try Virtually.
          </h1>

          <p className="hero__sub">
            FashionMesh unites 5 lakh+ Indian sellers, boutiques and the big four marketplaces
            behind one AI search — so you always find the right outfit at the right price, and see
            it on yourself before you buy.
          </p>

          <form className="searchbar" onSubmit={search}>
            <span className="searchbar__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Try “Banarasi saree under ₹5000” or “wedding lehenga”"
              aria-label="Search fashion"
            />
            <button type="submit" className="btn btn--gold searchbar__btn">
              Find Fashion
            </button>
          </form>

          <GenderToggle />

          <div className="hero__chips">
            <span>Trending:</span>
            {['Banarasi saree', 'Chikankari', 'Indo-western', 'Co-ord sets'].map((t) => (
              <button
                key={t}
                className="chip"
                onClick={() => navigate(`/discover?q=${encodeURIComponent(t)}`)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--features">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">How it works</p>
            <h2 className="section__title">
              Three steps to <span className="gold-text">the perfect fit</span>
            </h2>
            <GoldRule />
          </div>

          <div className="feature-grid">
            {features.map((f, i) => (
              <Link to={f.to} key={f.title} className="feature-card">
                <span className="feature-card__num">0{i + 1}</span>
                <span className="feature-card__icon">{f.icon}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                <span className="feature-card__link">
                  Explore <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--trending">
        <div className="container">
          <div className="section__head section__head--row">
            <div>
              <p className="eyebrow">Handpicked by our AI</p>
              <h2 className="section__title">
                Trending <span className="gold-text">this week</span>
              </h2>
            </div>
            <Link to="/discover" className="btn btn--ghost">
              View all picks
            </Link>
          </div>

          <div className="trend-grid">
            {liveLoading
              ? [0, 1, 2].map((i) => (
                  <div className="trend-card trend-card--skeleton" key={i} aria-hidden="true">
                    <div className="trend-card__img skeleton-img" />
                    <div className="trend-card__body">
                      <span className="shimmer" style={{ width: '82%' }} />
                      <span className="shimmer" style={{ width: '48%' }} />
                      <span className="shimmer shimmer--price" style={{ width: '56%' }} />
                    </div>
                  </div>
                ))
              : trending.map((p) => (
                  <Link to={`/compare/${p.id}`} key={p.id} className="trend-card">
                    <div className="trend-card__img">
                      <img src={p.image} alt={p.name} loading="lazy" />
                      <span className="tag">{p.category}</span>
                    </div>
                    <div className="trend-card__body">
                      <h3>{p.name}</h3>
                      <p className="muted">{p.brand || p.seller}</p>
                      <div className="trend-card__price">
                        <span className="price">₹{lowestPrice(p).toLocaleString('en-IN')}</span>
                        <span className="muted small">
                          {p.store ? `live on ${p.store}` : 'best price'}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      <section className="stats-bar">
        <div className="container stats-bar__inner">
          {stats.map((stat) => (
            <StatCounter key={stat.label} {...stat} />
          ))}
        </div>
      </section>

      <section className="section cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>
              Own a shop? <span className="gold-text">Get discovered.</span>
            </h2>
            <p className="muted">
              List your collection on FashionMesh for free and reach 60 million shoppers across
              India.
            </p>
          </div>
          <Link to="/seller" className="btn btn--gold btn--lg">
            Start Selling
          </Link>
        </div>
      </section>
    </>
  )
}
