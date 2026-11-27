// Live catalogue.
// Products come straight from real storefronts — their own public catalogue
// endpoints, fetched by the dev server at /api/live-products. Prices, stock and
// the product URL are the shop's own data; nothing here is generated.

import { byGender } from '../data/products.js'

export const CATEGORY_CHOICES = [
  { label: 'All', category: '' },
  { label: 'Ethnic', category: 'Ethnic' },
  { label: 'Western', category: 'Western' },
  { label: 'Fusion', category: 'Fusion' },
  { label: 'Accessories', category: 'Accessories' },
  { label: 'Footwear', category: 'Footwear' },
]

// A small registry so a product opened from Discover can be shown on Compare
// (and resolved again by the wishlist) without refetching.
const registry = new Map()

export function rememberProducts(products = []) {
  products.forEach((product) => registry.set(String(product.id), product))
  return products
}

export const getKnownProduct = (id) => registry.get(String(id)) || null

export const getKnownProducts = () => [...registry.values()]

// The bundled catalogue, used as the guaranteed fallback whenever the live
// feed is unavailable (offline, blocked, or a host that has no /api route).
export function staticCatalog(gender = 'women') {
  return rememberProducts(byGender(gender))
}

const FETCH_TIMEOUT_MS = 5000

export async function fetchLiveCatalog({ gender = 'women', query = '', limit = 15 } = {}) {
  const params = new URLSearchParams({ gender, limit: String(limit) })
  if (query) params.set('q', query)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(`/api/live-products?${params.toString()}`, {
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`Live shops responded ${res.status}`)

    const data = await res.json()
    const products = Array.isArray(data.products) ? data.products : []
    if (products.length === 0) throw new Error('Live shops returned no products')
    return rememberProducts(products)
  } finally {
    clearTimeout(timer)
  }
}
