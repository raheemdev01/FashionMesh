import { Link } from 'react-router-dom'
import { bestOffer } from '../data/products.js'
import { splitHighlight } from '../lib/search.js'
import { useSaved } from '../context/SavedContext.jsx'
import { useOutfitStory } from '../lib/ai.js'
import { PlatformBadge, StarRating } from './UI.jsx'

export default function ProductCard({ product, terms = [], showRemove = false, aiStory = false }) {
  const { isSaved, toggle } = useSaved()
  const saved = isSaved(product.id)
  const [bestPlatform, best] = bestOffer(product)
  const { ref: storyRef, story, loading: storyLoading } = useOutfitStory(product, {
    enabled: aiStory,
    lazy: true,
  })

  // A live product always carries its store's own product URL, so the picture
  // and the name go straight to that shop.
  const buyUrl = product.buyUrl || best?.url || ''
  const storeName = product.store || bestPlatform

  const title = (
    <>
      {splitHighlight(product.name, terms).map((part, index) =>
        part.hit ? (
          <mark className="search-hit" key={index}>
            {part.text}
          </mark>
        ) : (
          part.text
        )
      )}
    </>
  )

  return (
    <article className="product-card">
      <div className="product-card__img">
        {buyUrl ? (
          <a
            href={buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${product.name} on ${storeName}`}
            className="product-card__imglink"
          >
            <img src={product.image} alt={product.name} loading="lazy" />
          </a>
        ) : (
          <img src={product.image} alt={product.name} loading="lazy" />
        )}
        <span className="tag">{product.category}</span>
        {product.demo && <span className="tag tag--demo">Demo</span>}
        <button
          className={`heart ${saved ? 'is-on' : ''}`}
          onClick={() => toggle(product.id)}
          aria-label={saved ? 'Remove from Wishlist' : 'Add to Wishlist'}
          aria-pressed={saved}
        >
          <svg
            viewBox="0 0 24 24"
            fill={saved ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.65-7 9-7 9Z" />
          </svg>
        </button>
      </div>

      <div className="product-card__body" ref={storyRef}>
        <h3>
          {buyUrl ? (
            <a href={buyUrl} target="_blank" rel="noopener noreferrer">
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        {aiStory && storyLoading && (
          <span className="ai-story ai-story--loading" aria-hidden="true">
            <span className="shimmer" style={{ width: '88%' }} />
          </span>
        )}
        {aiStory && !storyLoading && story && <p className="ai-story">{story}</p>}

        <p className="muted small">{product.brand || product.seller}</p>

        <div className="product-card__meta">
          <PlatformBadge platform={storeName} />
          {product.rating > 0 ? (
            <StarRating value={product.rating} small />
          ) : (
            <span className="muted small">{product.live ? 'Live stock' : ''}</span>
          )}
        </div>

        <div className="product-card__foot">
          <div>
            <span className="price">₹{best.price.toLocaleString('en-IN')}</span>
            {product.compareAt > best.price && (
              <span className="muted small product-card__was">
                ₹{product.compareAt.toLocaleString('en-IN')}
              </span>
            )}
            <span className="muted small block">
              {product.demo
                ? 'sample price · demo listing'
                : product.stores?.length > 1
                  ? `best of ${product.stores.length} stores`
                  : product.live
                    ? `live on ${storeName}`
                    : 'best price'}
            </span>
          </div>
          <div className="product-card__actions">
            {buyUrl && (
              <a
                href={buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--gold btn--sm"
              >
                Buy on {storeName}
              </a>
            )}
            <Link to={`/compare/${product.id}`} className="btn btn--outline btn--sm">
              Compare Prices
            </Link>
            {showRemove && (
              <button className="link-btn product-card__remove" onClick={() => toggle(product.id)}>
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
