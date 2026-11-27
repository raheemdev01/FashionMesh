import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useSaved } from '../context/SavedContext.jsx'

export function HangerIcon({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 6.5a2.2 2.2 0 1 1 2.2 2.2c-.9 0-1.4.6-1.4 1.4v.6" />
      <path d="M12 10.7 3.4 16.1a1.8 1.8 0 0 0 .9 3.4h15.4a1.8 1.8 0 0 0 .9-3.4L12 10.7Z" />
    </svg>
  )
}

const links = [
  { to: '/', label: 'Home' },
  { to: '/discover', label: 'Discover' },
  { to: '/categories', label: 'Categories' },
  { to: '/compare', label: 'Compare' },
  { to: '/try-on', label: 'Try On' },
  { to: '/local', label: 'Local' },
  { to: '/saved', label: 'Saved' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const { count } = useSaved()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav__inner container">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand__mark">
            <HangerIcon size={24} />
          </span>
          <span className="brand__text">
            Fashion<em>Mesh</em>
          </span>
        </Link>

        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
              {l.to === '/saved' && count > 0 && <span className="nav__badge">{count}</span>}
            </NavLink>
          ))}
          <Link
            to="/seller"
            className="btn btn--gold nav__cta-mobile"
            onClick={() => setOpen(false)}
          >
            Get Started
          </Link>
        </nav>

        <div className="nav__actions">
          <button
            className="btn btn--gold nav__cta"
            onClick={() => navigate('/seller')}
          >
            Get Started
          </button>
          <button
            className={`nav__burger ${open ? 'is-open' : ''}`}
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
