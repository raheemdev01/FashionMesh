import { createContext, useContext, useEffect, useMemo, useState } from 'react'

export const GENDERS = [
  { id: 'women', label: 'Women' },
  { id: 'men', label: 'Men' },
  { id: 'kids', label: 'Kids' },
]

const DEFAULT_GENDER = 'women'
const STORAGE_KEY = 'fashionmesh:gender'

const isGender = (value) => GENDERS.some((g) => g.id === value)

const readStored = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return isGender(saved) ? saved : DEFAULT_GENDER
  } catch {
    return DEFAULT_GENDER
  }
}

const GenderContext = createContext(null)

export function GenderProvider({ children }) {
  const [gender, setGender] = useState(readStored)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, gender)
    } catch {
      // Storage blocked — the choice still holds for this session.
    }
  }, [gender])

  const value = useMemo(() => ({ gender, setGender }), [gender])

  return <GenderContext.Provider value={value}>{children}</GenderContext.Provider>
}

export function useGender() {
  const ctx = useContext(GenderContext)
  if (!ctx) throw new Error('useGender must be used inside <GenderProvider>')
  return ctx
}
