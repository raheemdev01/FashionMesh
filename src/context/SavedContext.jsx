import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ALL_PRODUCTS } from '../data/products.js'
import { getKnownProduct } from '../lib/products.js'

const STORAGE_KEY = 'fashionmesh:saved'

const readSaved = () => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter((id) => typeof id === 'string' || typeof id === 'number')
  } catch {
    return []
  }
}

const SavedContext = createContext(null)

export function SavedProvider({ children }) {
  const [ids, setIds] = useState(readSaved)
  const [toast, setToast] = useState(null)
  const idsRef = useRef(ids)
  const timerRef = useRef(null)

  idsRef.current = ids

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  }, [ids])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const announce = useCallback((message) => {
    setToast(message)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setToast(null), 2000)
  }, [])

  const toggle = useCallback(
    (id) => {
      const has = idsRef.current.includes(id)
      setIds(has ? idsRef.current.filter((saved) => saved !== id) : [...idsRef.current, id])
      announce(has ? 'Removed from Wishlist' : 'Added to Wishlist ♥')
    },
    [announce]
  )

  const clear = useCallback(() => {
    setIds([])
    announce('Wishlist cleared')
  }, [announce])

  const products = useMemo(
    () =>
      ids
        .map(
          (id) =>
            getKnownProduct(id) || ALL_PRODUCTS.find((product) => String(product.id) === String(id))
        )
        .filter(Boolean),
    [ids]
  )

  const value = useMemo(
    () => ({
      ids,
      products,
      count: ids.length,
      toggle,
      clear,
      isSaved: (id) => ids.includes(id),
    }),
    [ids, products, toggle, clear]
  )

  return (
    <SavedContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toast && <div className="toast">{toast}</div>}
      </div>
    </SavedContext.Provider>
  )
}

export function useSaved() {
  const context = useContext(SavedContext)
  if (!context) throw new Error('useSaved must be used inside a SavedProvider')
  return context
}
