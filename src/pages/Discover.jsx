import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  ALL_PRODUCTS,
  bestOffer,
  byGender,
  CATEGORIES,
  OCCASIONS,
  lowestPrice,
} from '../data/products.js'
import ProductCard from '../components/ProductCard.jsx'
import GenderToggle from '../components/GenderToggle.jsx'
import { CATEGORY_CHOICES, fetchLiveCatalog, staticCatalog } from '../lib/products.js'
import { PlatformBadge } from '../components/UI.jsx'
import { useGender } from '../context/GenderContext.jsx'
import { matchesQuery, parseQuery } from '../lib/search.js'

const MAX_PRICE = 25000
const GENDER_LABEL = { women: 'Women', men: 'Men', kids: 'Kids' }
// Accessories and footwear are browsed without a gender, so a category link
// that names neither should show every gender rather than just one.
const OPEN_ALL = ['Accessories', 'Footwear']

function SkeletonCard() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <div className="product-card__img skeleton-img" />
      <div className="product-card__body">
        <span className="shimmer" style={{ width: '78%' }} />
        <span className="shimmer" style={{ width: '46%' }} />
        <span className="shimmer" style={{ width: '64%' }} />
        <span className="shimmer shimmer--price" style={{ width: '38%' }} />
      </div>
    </div>
  )
}

function LookCard({ product }) {
  const [bestPlatform, best] = bestOffer(product)
  return (
    <Link to={`/compare/${product.id}`} className="look-card">
      <div className="look-card__img">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
      <div className="look-card__body">
        <h3>{product.name}</h3>
        <span className="look-card__price">
          from ₹{best.price.toLocaleString('en-IN')}
        </span>
        <span className="look-card__platform">
          <PlatformBadge platform={bestPlatform} />
        </span>
      </div>
    </Link>
  )
}

export default function Discover() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const query = params.get('q') || ''
  const categoryParam = params.get('category') || ''
  const genderParam = params.get('gender') || ''
  const { gender, setGender } = useGender()
  const parsed = useMemo(() => parseQuery(query), [query])

  const [draft, setDraft] = useState(query)
  const [categories, setCategories] = useState(categoryParam ? [categoryParam] : [])
  const [platforms, setPlatforms] = useState([])
  const [occasion, setOccasion] = useState([])
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE)
  const [sort, setSort] = useState('popular')
  const [scope, setScope] = useState(null)
  // The grid starts on the bundled catalogue, so a first paint always has
  // products to show even if the live feed is slow or unreachable.
  const [remote, setRemote] = useState(() => ({
    women: staticCatalog('women'),
    men: staticCatalog('men'),
    kids: staticCatalog('kids'),
  }))
  const [remoteLoading, setRemoteLoading] = useState(true)

  // Thirty products per gender — live storefront listings first, then the
  // clearly-labelled demo listings that fill the rest of the grid. If the live
  // feed times out or fails, that gender quietly keeps the bundled catalogue.
  useEffect(() => {
    let alive = true
    setRemoteLoading(true)

    Promise.all(
      ['women', 'men', 'kids'].map((option) =>
        fetchLiveCatalog({ gender: option, limit: 30 })
          .then((products) => [option, products])
          .catch(() => [option, staticCatalog(option)])
      )
    ).then((pairs) => {
      if (!alive) return
      setRemote((current) => {
        const next = { ...current }
        pairs.forEach(([option, list]) => {
          if (list.length > 0) next[option] = list
        })
        return next
      })
      setRemoteLoading(false)
    })

    return () => {
      alive = false
    }
  }, [])

  // Keep the box in sync when a new query arrives (hero search, trending chips, back button).
  useEffect(() => setDraft(query), [query])

  // A category arriving in the URL (from the Categories page) applies itself.
  useEffect(() => {
    if (!categoryParam) return
    setCategories([categoryParam])
  }, [categoryParam])

  // A gender in the URL wins over the remembered one, so a "Ethnic Men" tile
  // really does open men's outfits.
  useEffect(() => {
    if (genderParam) setGender(genderParam)
  }, [genderParam, setGender])

  useEffect(() => {
    setScope(OPEN_ALL.includes(categoryParam) && !genderParam ? 'all' : null)
  }, [categoryParam, genderParam])

  // A gender named in the query wins, so "men kurta" never lands on an empty women's grid.
  useEffect(() => {
    if (genderParam) return
    if (parsed.gender && parsed.gender !== gender) setGender(parsed.gender)
  }, [parsed.gender, gender, genderParam, setGender])

  useEffect(() => {
    if (!parsed.budget) return
    setMaxPrice((current) => Math.min(current, Math.max(1000, parsed.budget)))
  }, [parsed.budget])

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

  const activeGender = scope === 'all' ? 'all' : genderParam || gender

  // Curated lookbook links (Ethnic, Fusion, kids…) stay on the static outfits.
  const lookbookTitle = categoryParam
    ? `${categoryParam}${GENDER_LABEL[genderParam] ? ` ${GENDER_LABEL[genderParam]}` : ''} — Complete Looks`
    : genderParam === 'kids'
      ? 'Kids — Complete Looks'
      : ''
  // Category links now open the live grid with that filter applied, so no
  // invented prices are ever shown.
  const isLookbook = false

  // Live products replace the static catalogue; curated lookbooks keep theirs.
  const live = !isLookbook
  const pool = useMemo(() => {
    const fallback = activeGender === 'all' ? ALL_PRODUCTS : byGender(activeGender)
    if (!live) return fallback
    const listed =
      activeGender === 'all'
        ? [...remote.women, ...remote.men, ...remote.kids]
        : remote[activeGender] || []
    return listed.length > 0 ? listed : fallback
  }, [live, remote, activeGender])

  // The platform filter lists the stores that actually appear in this grid.
  const platformOptions = useMemo(
    () => [...new Set(pool.flatMap((p) => Object.keys(p.offers || {})))],
    [pool]
  )

  const results = useMemo(() => {
    let list = pool.filter(
      (p) =>
        matchesQuery(p, parsed) &&
        (categories.length === 0 || categories.includes(p.category)) &&
        (occasion.length === 0 || occasion.includes(p.occasion)) &&
        lowestPrice(p) <= maxPrice &&
        (platforms.length === 0 || platforms.some((pl) => p.offers[pl]))
    )

    if (sort === 'price-asc') list = [...list].sort((a, b) => lowestPrice(a) - lowestPrice(b))
    if (sort === 'price-desc') list = [...list].sort((a, b) => lowestPrice(b) - lowestPrice(a))
    if (sort === 'popular') list = [...list].sort((a, b) => b.popularity - a.popularity)
    return list
  }, [pool, parsed, categories, platforms, occasion, maxPrice, sort])

  // A query that names no gender still shouldn't dead-end: if the current
  // gender has nothing, look once in the other genders before giving up.
  const autoSwitched = useRef('')
  useEffect(() => {
    if (!query.trim() || parsed.gender || results.length > 0 || autoSwitched.current === query) return
    if (categories.length || platforms.length || occasion.length) return
    const alternative = ['women', 'men', 'kids'].find(
      (option) => option !== gender && byGender(option).some((p) => matchesQuery(p, parsed))
    )
    if (!alternative) return
    autoSwitched.current = query
    setGender(alternative)
  }, [query, parsed, results.length, gender, setGender, categories, platforms, occasion])

  const clearAll = () => {
    setCategories([])
    setPlatforms([])
    setOccasion([])
    setMaxPrice(MAX_PRICE)
    setScope(null)
    navigate('/discover')
  }

  const submitSearch = (e) => {
    e.preventDefault()
    const value = draft.trim()
    navigate(value ? `/discover?q=${encodeURIComponent(value)}` : '/discover')
  }

  const activeFilters =
    categories.length + platforms.length + occasion.length + (maxPrice < MAX_PRICE ? 1 : 0)

  return (
    <div className="page page--discover">
      <div className="container">
        {isLookbook ? (
          <header className="page-head page-head--lookbook">
            <p className="eyebrow">Outfit board</p>
            <h1 className="page-title lookbook-title">{lookbookTitle}</h1>
            <p className="muted">
              Tap any outfit to compare live prices across every partner store.
            </p>
          </header>
        ) : (
          <header className="page-head">
            <p className="eyebrow">Smart search</p>
            <h1 className="page-title">
              {query ? (
                <>
                  Results for <span className="gold-text">“{query}”</span>
                </>
              ) : (
                <>
                  The <span className="gold-text">Discover</span> edit
                </>
              )}
            </h1>
            <p className="muted">
              Ask in plain English — “Banarasi saree under ₹5000”, “men kurta below ₹1000” — and we
              filter the catalogue for you.
            </p>
          </header>
        )}

        <form className="searchbar discover-search" onSubmit={submitSearch} role="search">
          <span className="searchbar__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Try “wedding lehenga under ₹5000” or “men kurta below ₹1000”"
            aria-label="Search fashion"
          />
          <button type="submit" className="btn btn--gold searchbar__btn">
            Find Fashion
          </button>
        </form>

        <div className="chips-wrap discover-cats" role="group" aria-label="Shop by category">
          {CATEGORY_CHOICES.map(({ label, category }) => {
            const on = category
              ? categories.length === 1 && categories[0] === category
              : categories.length === 0
            return (
              <button
                key={label}
                type="button"
                className={`chip ${on ? 'chip--on' : ''}`}
                aria-pressed={on}
                onClick={() => setCategories(category ? [category] : [])}
              >
                {label}
              </button>
            )
          })}
        </div>

        <GenderToggle
          showHint={false}
          activeId={activeGender === 'all' ? null : activeGender}
          onChange={() => setScope(null)}
        />

        <div className="discover-layout">
          <aside className="filters">
            <div className="filters__head">
              <h3>Filters {activeFilters > 0 && <span className="count-pill">{activeFilters}</span>}</h3>
              <button className="link-btn" onClick={clearAll}>
                Clear
              </button>
            </div>

            <div className="filter-group">
              <h4>Category</h4>
              {CATEGORIES.map((c) => (
                <label className="check" key={c}>
                  <input
                    type="checkbox"
                    checked={categories.includes(c)}
                    onChange={() => toggle(categories, setCategories, c)}
                  />
                  <span className="check__box" />
                  {c}
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h4>Platform</h4>
              {platformOptions.map((p) => (
                <label className="check" key={p}>
                  <input
                    type="checkbox"
                    checked={platforms.includes(p)}
                    onChange={() => toggle(platforms, setPlatforms, p)}
                  />
                  <span className="check__box" />
                  {p}
                </label>
              ))}
              <label className="check">
                <input type="checkbox" disabled />
                <span className="check__box" />
                Local Stores <em className="muted small">(soon)</em>
              </label>
            </div>

            <div className="filter-group">
              <h4>
                Price Range <span className="gold-text">₹{maxPrice.toLocaleString('en-IN')}</span>
              </h4>
              <input
                className="range"
                type="range"
                min="1000"
                max={MAX_PRICE}
                step="500"
                value={maxPrice}
                style={{ '--p': `${((maxPrice - 1000) / (MAX_PRICE - 1000)) * 100}%` }}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Maximum price"
              />
              <div className="range__labels">
                <span>₹1,000</span>
                <span>₹{MAX_PRICE.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="filter-group">
              <h4>Occasion</h4>
              <div className="chips-wrap">
                {OCCASIONS.map((o) => (
                  <button
                    key={o}
                    className={`chip ${occasion.includes(o) ? 'chip--on' : ''}`}
                    onClick={() => toggle(occasion, setOccasion, o)}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <section className="results">
            <div className="results__bar">
              <span className="muted">
                {remoteLoading && results.length === 0 && !isLookbook ? (
                  <>Finding fresh styles…</>
                ) : query ? (
                  <>
                    Showing <strong>{results.length}</strong> result{results.length === 1 ? '' : 's'}{' '}
                    for “{query}”
                  </>
                ) : (
                  <>
                    Showing <strong>{results.length}</strong> results
                  </>
                )}
              </span>
              <label className="sort">
                <span className="muted small">Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="popular">Most Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </label>
            </div>

            {remoteLoading && results.length === 0 && !isLookbook ? (
              <div className="product-grid" aria-busy="true" aria-label="Loading products">
                {Array.from({ length: 9 }, (_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="empty">
                {query ? (
                  <>
                    <h3>No results found — try a different budget or style</h3>
                    <p className="muted">
                      Nothing in the catalogue matches “{query}” right now.
                    </p>
                    <button className="btn btn--gold" onClick={clearAll}>
                      Clear Search
                    </button>
                  </>
                ) : (
                  <>
                    <h3>No outfits match those filters</h3>
                    <p className="muted">Try widening the price range or clearing a category.</p>
                    <button className="btn btn--gold" onClick={clearAll}>
                      Reset filters
                    </button>
                  </>
                )}
              </div>
            ) : isLookbook ? (
              <div className="look-grid">
                {results.map((p) => (
                  <LookCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div className="product-grid">
                {results.map((p) => (
                  <ProductCard key={p.id} product={p} terms={parsed.terms} aiStory />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
