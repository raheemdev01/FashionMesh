import { useCallback, useEffect, useRef, useState } from 'react'
import { bestOffer } from '../data/products.js'

// Everything here talks to the local Vite server routes — the API key stays in
// .env on the server and never reaches this bundle. Meera's chat is rule-based
// and lives in src/lib/meera.js, so it needs no route at all.

const post = async (path, body, signal) => {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`)
    error.status = res.status
    throw error
  }
  return data
}

// Only a couple of Gemini calls at a time, so a grid of cards cannot flood
// the free-tier rate limit in one burst.
const MAX_PARALLEL = 2
const cache = new Map()
let active = 0
const queue = []

const startTask = (task) => {
  active += 1
  task().finally(() => {
    active -= 1
    const next = queue.shift()
    if (next) next()
  })
}

const cached = (key, task) => {
  if (cache.has(key)) return cache.get(key)
  const promise = new Promise((resolve, reject) => {
    const run = () => startTask(() => task().then(resolve, reject))
    if (active < MAX_PARALLEL) run()
    else queue.push(run)
  })
  cache.set(key, promise)
  // A failure is not cached — the next view can try again.
  promise.catch(() => cache.delete(key))
  return promise
}

export const fetchOutfitStory = (product) => {
  const [, offer] = bestOffer(product)
  return cached(`story:${product.id}`, async () => {
    const data = await post('/api/outfit-story', {
      productName: product.name,
      category: product.category,
      occasion: product.occasion,
      price: offer.price,
    })
    if (!data.story) throw new Error('No story returned.')
    return data.story
  })
}

export const fetchPriceIntel = (product, rows) =>
  cached(`intel:${product.id}`, async () => {
    const data = await post('/api/price-intel', {
      productName: product.name,
      prices: rows.map(({ platform, price, rating, delivery }) => ({
        platform,
        price,
        rating,
        delivery,
      })),
    })
    if (!Array.isArray(data.points) || data.points.length === 0) {
      throw new Error('No analysis returned.')
    }
    return data.points
  })

// Generates a story once per product, and only when the card is near the
// viewport (lazy) so a whole grid does not fire at once.
export function useOutfitStory(product, { enabled = true, lazy = false } = {}) {
  const [story, setStory] = useState('')
  const [loading, setLoading] = useState(enabled)
  const ref = useRef(null)
  const started = useRef(false)

  const start = useCallback(() => {
    if (!enabled || started.current) return
    started.current = true
    fetchOutfitStory(product)
      .then((text) => {
        setStory(text)
        setLoading(false)
      })
      .catch(() => {
        setStory('')
        setLoading(false)
      })
  }, [enabled, product])

  useEffect(() => {
    if (!enabled) return undefined
    if (!lazy) {
      start()
      return undefined
    }
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      start()
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start()
          observer.disconnect()
        }
      },
      { rootMargin: '200px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled, lazy, start])

  return { ref, story, loading }
}
