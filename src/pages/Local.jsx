import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { StarRating } from '../components/UI.jsx'

const TAILORS = [
  {
    id: 't1',
    name: 'Iyer Tailors',
    area: 'Mylapore',
    city: 'Chennai',
    specialty: 'Blouse & lehenga fitting',
    priceFrom: 450,
    turnaround: '3 days',
    rating: 4.8,
    services: ['Blouse stitching', 'Lehenga fitting', 'Fall & pico', 'Alterations'],
  },
  {
    id: 't2',
    name: 'Kalaa Stitching Studio',
    area: 'Bandra West',
    city: 'Mumbai',
    specialty: 'Kurtas, co-ords, alterations',
    priceFrom: 600,
    turnaround: '4 days',
    rating: 4.7,
    services: ['Kurta stitching', 'Co-ord sets', 'Resizing', 'Zip replacement'],
  },
  {
    id: 't3',
    name: 'Nizam Master Tailors',
    area: 'Charminar',
    city: 'Hyderabad',
    specialty: 'Sherwani & formal suits',
    priceFrom: 1200,
    turnaround: '6 days',
    rating: 4.9,
    services: ['Sherwani', 'Three-piece suit', 'Indo-western', 'Trial fittings'],
  },
  {
    id: 't4',
    name: "Didi's Alteration Corner",
    area: 'Salt Lake',
    city: 'Kolkata',
    specialty: 'Same-day alterations',
    priceFrom: 250,
    turnaround: '1 day',
    rating: 4.5,
    services: ['Hemming', 'Taking in', 'Button work', 'Express service'],
  },
  {
    id: 't5',
    name: 'Sardar Bespoke',
    area: 'Karol Bagh',
    city: 'Delhi',
    specialty: "Men's suits & shirts",
    priceFrom: 1500,
    turnaround: '7 days',
    rating: 4.6,
    services: ['Bespoke suit', 'Formal shirts', 'Trouser taper', 'Measurements'],
  },
  {
    id: 't6',
    name: 'FitRight Studio',
    area: 'HSR Layout',
    city: 'Bengaluru',
    specialty: "Women's office & formal wear",
    priceFrom: 700,
    turnaround: '3 days',
    rating: 4.4,
    services: ['Blazer fitting', 'Trousers', 'Shirt alterations', 'Home pickup'],
  },
]

const VENDORS = [
  {
    id: 'v1',
    name: 'Shabnam Textiles',
    market: 'Chandni Chowk',
    city: 'Delhi',
    sells: 'Block-print kurtis & suits',
    range: '₹350 – ₹1,200',
    bestFor: 'Everyday ethnic wear',
    days: 'Mon – Sat',
  },
  {
    id: 'v2',
    name: 'Ravi Handloom Stall',
    market: 'Chickpet',
    city: 'Bengaluru',
    sells: 'Handloom cotton sarees',
    range: '₹600 – ₹2,500',
    bestFor: 'Office & daily sarees',
    days: 'Tue – Sun',
  },
  {
    id: 'v3',
    name: "Meena's Dupatta Corner",
    market: 'Johari Bazaar',
    city: 'Jaipur',
    sells: 'Bandhani & leheriya dupattas',
    range: '₹250 – ₹900',
    bestFor: 'Festive layering',
    days: 'Mon – Sat',
  },
  {
    id: 'v4',
    name: 'Kolkata Thread House',
    market: 'Gariahat',
    city: 'Kolkata',
    sells: "Kids' cotton sets",
    range: '₹300 – ₹800',
    bestFor: 'Summer kidswear',
    days: 'Mon – Sun',
  },
  {
    id: 'v5',
    name: 'Anna Silk Stall',
    market: 'T. Nagar',
    city: 'Chennai',
    sells: 'Silk blouse bits & borders',
    range: '₹500 – ₹1,800',
    bestFor: 'Matching blouse fabric',
    days: 'Mon – Sat',
  },
  {
    id: 'v6',
    name: 'Lucky Denim Lane',
    market: 'Linking Road',
    city: 'Mumbai',
    sells: 'Surplus denim & jackets',
    range: '₹700 – ₹1,600',
    bestFor: 'Streetwear basics',
    days: 'Wed – Sun',
  },
]

const CITIES = ['All cities', ...new Set([...TAILORS, ...VENDORS].map((item) => item.city))]
const SERVICES = ['Blouse stitching', 'Alterations', 'Lehenga fitting', 'Suit stitching', 'Kids wear']
const inr = (value) => `₹${value.toLocaleString('en-IN')}`

export default function Local() {
  const [tab, setTab] = useState('tailors')
  const [city, setCity] = useState('All cities')
  const [query, setQuery] = useState('')
  const [booking, setBooking] = useState({ tailor: TAILORS[0].id, service: SERVICES[0], name: '', phone: '', date: '', notes: '' })
  const [booked, setBooked] = useState(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState([])

  const tailors = useMemo(
    () =>
      TAILORS.filter(
        (tailor) =>
          (city === 'All cities' || tailor.city === city) &&
          `${tailor.name} ${tailor.area} ${tailor.specialty} ${tailor.services.join(' ')}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [city, query]
  )

  const vendors = useMemo(
    () =>
      VENDORS.filter(
        (vendor) =>
          (city === 'All cities' || vendor.city === city) &&
          `${vendor.name} ${vendor.market} ${vendor.sells} ${vendor.bestFor}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [city, query]
  )

  const chosenTailor = TAILORS.find((t) => t.id === booking.tailor) || TAILORS[0]

  const submitBooking = (event) => {
    event.preventDefault()
    if (!/^[+]?[\d\s-]{10,14}$/.test(booking.phone.trim())) {
      setError('Enter a valid phone number so the tailor can confirm.')
      return
    }
    if (!booking.date) {
      setError('Pick a preferred fitting date.')
      return
    }
    setError('')
    setBooked({ ...booking, tailorName: chosenTailor.name })
  }

  const toggleSaved = (id) =>
    setSaved((current) => (current.includes(id) ? current.filter((v) => v !== id) : [...current, id]))

  return (
    <div className="page page--local">
      <div className="container">
        <header className="page-head">
          <p className="eyebrow">Local network</p>
          <h1 className="page-title">
            Tailors & <span className="gold-text">street markets</span>
          </h1>
          <p className="muted">
            Get a piece stitched to your measurements, or buy direct from the stalls and markets
            the online stores can&apos;t reach.
          </p>
        </header>

        <div className="local-stats">
          <div>
            <strong>2,400+</strong>
            <span className="muted small">verified tailors</span>
          </div>
          <div>
            <strong>6,800+</strong>
            <span className="muted small">street vendors</span>
          </div>
          <div>
            <strong>₹250</strong>
            <span className="muted small">alterations from</span>
          </div>
          <div>
            <strong>0%</strong>
            <span className="muted small">commission for stalls</span>
          </div>
        </div>

        <div className="local-tabs" role="tablist" aria-label="Local network sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tailors'}
            className={`local-tab ${tab === 'tailors' ? 'is-on' : ''}`}
            onClick={() => setTab('tailors')}
          >
            ✂️ Tailors
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'vendors'}
            className={`local-tab ${tab === 'vendors' ? 'is-on' : ''}`}
            onClick={() => setTab('vendors')}
          >
            🛍️ Street vendors
          </button>
        </div>

        <div className="local-toolbar">
          <label className="local-search">
            <span aria-hidden="true">🔍</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === 'tailors' ? 'Search a skill — “lehenga”, “alterations”' : 'Search a stall or a market'}
              aria-label="Search the local network"
            />
          </label>
          <label className="local-city">
            <span className="muted small">City</span>
            <select value={city} onChange={(e) => setCity(e.target.value)}>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="local-preview">Preview listings — sample tailors and stalls while onboarding is in progress.</p>

        <p className="local-register-line small">
          Run a tailoring or stitching shop?{" "}
          <Link to="/local/register">Register as a tailor</Link> — free listing, 0% commission on
          fittings.
        </p>

        {tab === 'tailors' ? (
          <section className="local-layout">
            <div className="local-grid">
              {tailors.length === 0 && (
                <p className="muted local-empty">No tailors match that search in {city}.</p>
              )}
              {tailors.map((tailor) => (
                <article className="local-card" key={tailor.id}>
                  <div className="local-card__head">
                    <h2>{tailor.name}</h2>
                    <StarRating value={tailor.rating} small />
                  </div>
                  <p className="muted small">
                    {tailor.area}, {tailor.city}
                  </p>
                  <p className="local-card__specialty">{tailor.specialty}</p>
                  <ul className="local-card__tags">
                    {tailor.services.map((service) => (
                      <li key={service}>{service}</li>
                    ))}
                  </ul>
                  <div className="local-card__foot">
                    <div>
                      <span className="price">{inr(tailor.priceFrom)}</span>
                      <span className="muted small block">from · ready in {tailor.turnaround}</span>
                    </div>
                    <button
                      className="btn btn--gold btn--sm"
                      onClick={() => {
                        setBooking({ ...booking, tailor: tailor.id })
                        setBooked(null)
                      }}
                    >
                      Book fitting
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="local-book">
              {booked ? (
                <div className="local-book__done">
                  <span className="success-card__tick">✓</span>
                  <h3>Fitting requested</h3>
                  <p className="muted small">
                    {booked.tailorName} usually confirms on WhatsApp within a few hours.
                  </p>
                  <dl className="local-book__summary">
                    <div>
                      <dt>Service</dt>
                      <dd>{booked.service}</dd>
                    </div>
                    <div>
                      <dt>Date</dt>
                      <dd>{booked.date}</dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>{booked.phone}</dd>
                    </div>
                  </dl>
                  <button className="btn btn--ghost btn--block" onClick={() => setBooked(null)}>
                    Book another fitting
                  </button>
                </div>
              ) : (
                <form className="local-form" onSubmit={submitBooking} noValidate>
                  <h3>Book a fitting</h3>
                  <p className="muted small">Home pickup available in {chosenTailor.city}.</p>

                  <label className="field">
                    <span>Tailor</span>
                    <select
                      value={booking.tailor}
                      onChange={(e) => setBooking({ ...booking, tailor: e.target.value })}
                    >
                      {TAILORS.map((tailor) => (
                        <option key={tailor.id} value={tailor.id}>
                          {tailor.name} — {tailor.area}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Service</span>
                    <select
                      value={booking.service}
                      onChange={(e) => setBooking({ ...booking, service: e.target.value })}
                    >
                      {SERVICES.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Your name</span>
                    <input
                      value={booking.name}
                      onChange={(e) => setBooking({ ...booking, name: e.target.value })}
                      placeholder="Full name"
                    />
                  </label>

                  <label className={`field ${error && !booking.phone.trim() ? 'has-error' : ''}`}>
                    <span>Phone</span>
                    <input
                      value={booking.phone}
                      onChange={(e) => setBooking({ ...booking, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      inputMode="tel"
                    />
                  </label>

                  <label className="field">
                    <span>Preferred date</span>
                    <input
                      type="date"
                      value={booking.date}
                      onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                    />
                  </label>

                  <label className="field">
                    <span>Notes (optional)</span>
                    <input
                      value={booking.notes}
                      onChange={(e) => setBooking({ ...booking, notes: e.target.value })}
                      placeholder="Fabric, fit, deadline…"
                    />
                  </label>

                  {error && <em className="error">{error}</em>}

                  <button type="submit" className="btn btn--gold btn--block">
                    Request fitting
                  </button>
                  <p className="muted small">
                    Tailor keeps 100% — FashionMesh takes no commission on fittings.
                  </p>
                </form>
              )}
            </aside>
          </section>
        ) : (
          <section className="local-grid local-grid--wide">
            {vendors.length === 0 && (
              <p className="muted local-empty">No stalls match that search in {city}.</p>
            )}
            {vendors.map((vendor) => (
              <article className="local-card" key={vendor.id}>
                <div className="local-card__head">
                  <h2>{vendor.name}</h2>
                  <button
                    className={`heart ${saved.includes(vendor.id) ? 'is-on' : ''}`}
                    onClick={() => toggleSaved(vendor.id)}
                    aria-pressed={saved.includes(vendor.id)}
                    aria-label={saved.includes(vendor.id) ? 'Remove stall' : 'Save stall'}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={saved.includes(vendor.id) ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.65-7 9-7 9Z" />
                    </svg>
                  </button>
                </div>
                <p className="muted small">
                  {vendor.market}, {vendor.city} · {vendor.days}
                </p>
                <p className="local-card__specialty">{vendor.sells}</p>
                <ul className="local-card__tags">
                  <li>{vendor.bestFor}</li>
                  <li>Cash & UPI</li>
                  <li>Bargain friendly</li>
                </ul>
                <div className="local-card__foot">
                  <div>
                    <span className="price">{vendor.range}</span>
                    <span className="muted small block">typical stall price</span>
                  </div>
                  <Link to="/discover" className="btn btn--outline btn--sm">
                    Find similar
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}

        <div className="local-cta">
          <div>
            <h2>
              Run a tailoring shop or a market stall? <span className="gold-text">List it free.</span>
            </h2>
            <p className="muted">
              No commission on fittings, weekly payouts on product orders, and shoppers nearby find
              you by skill and market.
            </p>
          </div>
          <div className="local-cta__actions">
            <Link to="/local/register" className="btn btn--gold btn--lg">
              Register as tailor
            </Link>
            <Link to="/seller/register?plan=free" className="btn btn--ghost btn--lg">
              Sell products
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
