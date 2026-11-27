import { Link } from 'react-router-dom'
import { ALL_PRODUCTS, CATEGORY_TILES } from '../data/products.js'

const CATEGORIES = CATEGORY_TILES.map((tile) => ({
  ...tile,
  count: ALL_PRODUCTS.filter(tile.match).length,
}))

export default function Categories() {
  return (
    <div className="page page--categories">
      <div className="container">
        <header className="page-head">
          <p className="eyebrow">Shop by style</p>
          <h1 className="page-title">
            Every <span className="gold-text">category</span>, one place
          </h1>
          <p className="muted">
            {ALL_PRODUCTS.length} handpicked styles across eight categories — from Banarasi weaves
            to everyday sneakers, all price-checked across four marketplaces. Pick one to see the
            full outfit board.
          </p>
        </header>

        <div className="cat-grid">
          {CATEGORIES.map((category) => (
            <Link className="cat-card" key={category.name} to={category.to}>
              <img src={category.image} alt="" loading="lazy" />
              <div className="cat-card__body">
                <h2>{category.name}</h2>
                <span className="cat-card__count">
                  <strong>{category.count}</strong> styles
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
