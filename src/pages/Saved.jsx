import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { useSaved } from '../context/SavedContext.jsx'

export default function Saved() {
  const { products, count, clear } = useSaved()

  return (
    <div className="page page--saved">
      <div className="container">
        <header className="page-head">
          <p className="eyebrow">Your shortlist</p>
          <h1 className="page-title">
            Saved <span className="gold-text">favourites</span>
          </h1>
          <p className="muted">
            Everything you hearted, kept in one place — compare the prices whenever you're ready.
          </p>
        </header>

        {count === 0 ? (
          <div className="empty">
            <h3>No saved items yet — heart an outfit to save it here</h3>
            <p className="muted">Tap the heart on any outfit to build your shortlist.</p>
            <Link to="/discover" className="btn btn--gold">
              Browse Fashion
            </Link>
          </div>
        ) : (
          <>
            <div className="saved-bar">
              <span className="muted">
                <strong>{count}</strong> {count === 1 ? 'item' : 'items'} saved
              </span>
              <div className="saved-bar__actions">
                <Link to={`/compare/${products[0].id}`} className="btn btn--gold btn--sm">
                  Compare Shortlist
                </Link>
                <button className="btn btn--ghost btn--sm" onClick={clear}>
                  Clear All
                </button>
              </div>
            </div>

            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} showRemove />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
