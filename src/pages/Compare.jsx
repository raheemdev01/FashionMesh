import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ALL_PRODUCTS as PRODUCTS } from '../data/products.js'
import { fetchLiveCatalog, getKnownProduct, getKnownProducts } from '../lib/products.js'
import { StarRating } from '../components/UI.jsx'
import { HangerIcon } from '../components/Navbar.jsx'
import { AiStoryLine, PriceIntelCard } from '../components/AiInsights.jsx'

export default function Compare() {
  const { id } = useParams()
  const navigate = useNavigate()

  // A live product opened from Discover is resolved from the fetched registry;
  // anything else falls back to the static catalogue.
  // A live comparison can be opened straight from a link, so the grouped
  // product is fetched back from the catalogue when it is not in memory.
  const [fetched, setFetched] = useState(null)

  useEffect(() => {
    if (!String(id).startsWith('cmp-')) return
    let alive = true
    Promise.all(
      ['women', 'men', 'kids'].map((gender) =>
        fetchLiveCatalog({ gender, limit: 30 }).catch(() => [])
      )
    ).then((lists) => {
      if (!alive) return
      setFetched(lists.flat().find((item) => String(item.id) === String(id)) || null)
    })
    return () => {
      alive = false
    }
  }, [id])

  useEffect(() => {
    if (fetched) setSelectedId(fetched.id)
  }, [fetched])

  const byId = (value) =>
    getKnownProduct(value) ||
    (fetched && String(fetched.id) === String(value) ? fetched : null) ||
    PRODUCTS.find((p) => String(p.id) === String(value)) ||
    null

  const initial = byId(id) || PRODUCTS[0]
  const [selectedId, setSelectedId] = useState(initial.id)

  useEffect(() => {
    const next = byId(id)
    if (next) setSelectedId(next.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const product = byId(selectedId) || initial

  const options = useMemo(() => {
    const dynamic = getKnownProducts()
    const seen = new Set(dynamic.map((p) => String(p.id)))
    return [...dynamic, ...PRODUCTS.filter((p) => !seen.has(String(p.id)))]
  }, [])

  // Every row is a different store's own live listing; the server only groups a
  // style when at least three stores stock it.
  const rows = useMemo(
    () =>
      Object.entries(product.offers || {})
        .map(([platform, offer]) => ({ platform, ...offer }))
        .sort((a, b) => a.price - b.price),
    [product]
  )

  const best = rows[0]
  const highest = rows[rows.length - 1]
  const savings = highest.price - best.price

  return (
    <div className="page page--compare">
      <div className="container">
        <header className="page-head">
          <p className="eyebrow">Price intelligence</p>
          <h1 className="page-title">
            Compare <span className="gold-text">every price</span>
          </h1>
          <p className="muted">
            Same style, every store&apos;s own listing — three or more shops per piece, zero
            tab-switching.
          </p>
        </header>

        <div className="compare-product">
          <div className="compare-product__img">
            <img src={product.image} alt={product.name} />
            <span className="tag">{product.category}</span>
          </div>

          <div className="compare-product__info">
            <p className="eyebrow">{product.occasion} · {product.category}</p>
            <h2>{product.name}</h2>
            {product.demo && (
              <p className="demo-banner">
                <strong>Demo listing.</strong> The price and the three stores below are sample
                data for preview — no checkout happens here. Live cards link straight to a real
                shop.
              </p>
            )}
            <AiStoryLine key={product.id} product={product} />
            <p className="muted small">
              {product.brand ? `${product.brand} · ` : ''}Sold by {product.seller}
            </p>

            <div className="compare-product__rating">
              <StarRating value={product.rating} />
              <span className="muted small">
                {product.rating > 0 ? `${product.rating} average rating` : 'Rating not published by the store'}
              </span>
            </div>

            <div className="compare-price-blob">
              <div>
                <span className="muted small block">Lowest price</span>
                <span className="price price--xl">₹{best.price.toLocaleString('en-IN')}</span>
              </div>
              <div className="compare-price-blob__save">
                {savings > 0 ? (
                  <>
                    <span className="muted small block">You save</span>
                    <strong className="gold-text">₹{savings.toLocaleString('en-IN')}</strong>
                  </>
                ) : (
                  <>
                    <span className="muted small block">Live listings</span>
                    <strong className="gold-text">Checked just now</strong>
                  </>
                )}
              </div>
            </div>

            <div className="compare-product__actions">
              <Link to="/try-on" className="btn btn--gold">
                Try On Virtually
              </Link>
              <button className="btn btn--ghost" onClick={() => navigate('/discover')}>
                Back to Discover
              </button>
            </div>

            <label className="switch-product">
              <span className="muted small">Compare a different outfit</span>
              <select
                value={selectedId}
                onChange={(e) => {
                  const next = e.target.value
                  setSelectedId(next)
                  navigate(`/compare/${next}`, { replace: true })
                }}
              >
                {options.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Platform</th>
                <th>Price</th>
                <th>Rating</th>
                <th>Delivery</th>
                <th aria-label="Action" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isBest = r.platform === best.platform
                return (
                  <tr key={r.platform} className={isBest ? 'is-best' : ''}>
                    <td>
                      <div className="platform-cell">
                        <span
                          className={`pmark pmark--${r.platform.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                        >
                          {r.platform[0]}
                        </span>
                        <span className="platform-cell__name">
                          {r.platform}
                          {r.title && (
                            <em className="muted small platform-cell__item">{r.title}</em>
                          )}
                        </span>
                        {isBest && <span className="best-badge">Best Deal</span>}
                      </div>
                    </td>
                    <td className="price-cell">₹{r.price.toLocaleString('en-IN')}</td>
                    <td>
                      <div className="rating-cell">
                        {r.rating > 0 ? (
                          <>
                            <StarRating value={r.rating} small />
                            <span className="muted small">{r.rating}</span>
                          </>
                        ) : (
                          <span className="muted small">Not published</span>
                        )}
                      </div>
                    </td>
                    <td className="muted">{r.delivery}</td>
                    <td>
                      {r.url ? (
                        <a
                          className={`btn btn--sm ${isBest ? 'btn--gold' : 'btn--outline'}`}
                          href={r.url || product.buyUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Buy on {r.platform}
                        </a>
                      ) : (
                        <span className="muted small demo-row-note">Sample only</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <PriceIntelCard key={product.id} product={product} rows={rows} />

        <div className="ai-card">
          <div className="ai-card__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v2M12 19v2M4.2 7.2l1.4 1.4M18.4 15.4l1.4 1.4M3 12h2M19 12h2M4.2 16.8l1.4-1.4M18.4 8.6l1.4-1.4" />
              <circle cx="12" cy="12" r="3.4" />
            </svg>
          </div>
          <div>
            <p className="eyebrow">AI Recommendation</p>
            <h3>
              Buy from <span className="gold-text">{best.platform}</span>
              {savings > 0
                ? ` — saves you ₹${savings.toLocaleString('en-IN')} vs ${highest.platform}`
                : ' — the only store stocking it right now'}
            </h3>
            <p className="muted">
              We checked every partner store for this piece just now.{' '}
              <strong>{best.platform}</strong> has the lowest price — ₹
              {savings.toLocaleString('en-IN')} under {highest.platform}
              {best.rating > 0 ? `, with a ${best.rating}★ buyer score` : ''}. Buying opens that
              store's own product page, so you check out with the retailer directly.
            </p>
            <div className="ai-card__facts">
              <span>💰 Lowest price</span>
              <span>⭐ {best.rating} rating</span>
              <span>🚚 {best.delivery}</span>
            </div>
          </div>
        </div>

        <div className="compare-note">
          <HangerIcon size={18} />
          <span>
            Each row is a different store's own listing of this style, read live from its
            catalogue and refreshed every few minutes. Buying opens that store's product page
            directly. FashionMesh may earn a small commission — it never changes your price.
          </span>
        </div>
      </div>
    </div>
  )
}
