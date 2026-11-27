import { useState } from 'react'
import { Link } from 'react-router-dom'

const SPECIALTIES = [
  'Blouse & lehenga fitting',
  'Kurtas, co-ords, alterations',
  'Sherwani & formal suits',
  'Same-day alterations',
  "Men's suits & shirts",
  "Women's office & formal wear",
]

const SERVICES = [
  'Blouse stitching',
  'Lehenga fitting',
  'Suit stitching',
  'Alterations',
  'Fall & pico',
  'Home pickup',
]

const WORKING_DAYS = ['Mon – Sat', 'Tue – Sun', 'All seven days', 'By appointment']

const initialForm = {
  shopName: '',
  ownerName: '',
  city: '',
  area: '',
  phone: '',
  whatsapp: '',
  specialty: '',
  priceFrom: '',
  turnaround: '',
  days: '',
  notes: '',
}

export default function TailorRegister() {
  const [form, setForm] = useState(initialForm)
  const [services, setServices] = useState([])
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})

  const update = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value })
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const toggleService = (service) => {
    setServices((current) =>
      current.includes(service) ? current.filter((s) => s !== service) : [...current, service]
    )
    setErrors((prev) => ({ ...prev, services: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.shopName.trim()) next.shopName = 'Workshop name is required'
    if (!form.ownerName.trim()) next.ownerName = 'Your name is required'
    if (!form.city.trim()) next.city = 'City is required'
    if (!form.area.trim()) next.area = 'Area or locality is required'
    if (!/^[+]?[\d\s-]{10,14}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number'
    if (form.whatsapp.trim() && !/^[+]?[\d\s-]{10,14}$/.test(form.whatsapp.trim()))
      next.whatsapp = 'Enter a valid WhatsApp number'
    if (!form.specialty) next.specialty = 'Pick your main specialty'
    if (services.length === 0) next.services = 'Select at least one service'
    if (!form.priceFrom.trim() || Number(form.priceFrom) <= 0)
      next.priceFrom = 'Enter a starting price'
    if (!form.turnaround.trim()) next.turnaround = 'Enter a typical turnaround'
    if (!form.days) next.days = 'Pick your working days'
    return next
  }

  const submit = (e) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length === 0) setSubmitted(true)
  }

  const reset = () => {
    setSubmitted(false)
    setForm(initialForm)
    setServices([])
  }

  return (
    <div className="page page--local">
      <div className="container">
        <header className="page-head">
          <p className="eyebrow">Registration · Tailoring</p>
          <h1 className="page-title">
            Register as a <span className="gold-text">tailor</span>
          </h1>
          <p className="muted">
            Get discovered by shoppers nearby, take fitting requests and keep 100% of what you
            charge — FashionMesh takes no commission on tailoring.
          </p>
        </header>

        <div className="register-card">
          <div className="register-plan">
            <div>
              <strong>Tailor &amp; stitching partners</strong>
              <p className="muted">
                Free listing · 0% commission on fittings · WhatsApp fitting requests
              </p>
            </div>
            <Link to="/local" className="btn btn--ghost btn--sm">
              Back to local
            </Link>
          </div>

          {submitted ? (
            <div className="success-card">
              <span className="success-card__tick">✓</span>
              <h2>You&apos;re on the list!</h2>
              <p className="muted">
                We&apos;ll verify your details and call you within 24 hours to publish your
                workshop.
              </p>
              <div className="success-card__summary">
                <div>
                  <span>Workshop</span>
                  <strong>{form.shopName}</strong>
                </div>
                <div>
                  <span>Area</span>
                  <strong>
                    {form.area}, {form.city}
                  </strong>
                </div>
                <div>
                  <span>Specialty</span>
                  <strong>{form.specialty}</strong>
                </div>
                <div>
                  <span>Starting at</span>
                  <strong>₹{Number(form.priceFrom).toLocaleString('en-IN')}</strong>
                </div>
              </div>
              <div className="register-back">
                <button className="btn btn--ghost" onClick={reset}>
                  Register another workshop
                </button>{' '}
                <Link to="/local" className="btn btn--ghost">
                  See local network
                </Link>
              </div>
            </div>
          ) : (
            <form className="seller-form" onSubmit={submit} noValidate>
              <div className="form-grid">
                <label className={`field ${errors.shopName ? 'has-error' : ''}`}>
                  <span>Workshop / Shop Name</span>
                  <input
                    value={form.shopName}
                    onChange={update('shopName')}
                    placeholder="e.g. Iyer Tailors"
                  />
                  {errors.shopName && <em className="error">{errors.shopName}</em>}
                </label>

                <label className={`field ${errors.ownerName ? 'has-error' : ''}`}>
                  <span>Your Name</span>
                  <input
                    value={form.ownerName}
                    onChange={update('ownerName')}
                    placeholder="Master / owner name"
                  />
                  {errors.ownerName && <em className="error">{errors.ownerName}</em>}
                </label>

                <label className={`field ${errors.city ? 'has-error' : ''}`}>
                  <span>City</span>
                  <input value={form.city} onChange={update('city')} placeholder="e.g. Chennai" />
                  {errors.city && <em className="error">{errors.city}</em>}
                </label>

                <label className={`field ${errors.area ? 'has-error' : ''}`}>
                  <span>Area / Locality</span>
                  <input
                    value={form.area}
                    onChange={update('area')}
                    placeholder="e.g. Mylapore"
                  />
                  {errors.area && <em className="error">{errors.area}</em>}
                </label>

                <label className={`field ${errors.phone ? 'has-error' : ''}`}>
                  <span>Phone</span>
                  <input
                    value={form.phone}
                    onChange={update('phone')}
                    placeholder="+91 98765 43210"
                    inputMode="tel"
                  />
                  {errors.phone && <em className="error">{errors.phone}</em>}
                </label>

                <label className={`field ${errors.whatsapp ? 'has-error' : ''}`}>
                  <span>WhatsApp (optional)</span>
                  <input
                    value={form.whatsapp}
                    onChange={update('whatsapp')}
                    placeholder="Same as phone if blank"
                    inputMode="tel"
                  />
                  {errors.whatsapp && <em className="error">{errors.whatsapp}</em>}
                </label>

                <label className={`field ${errors.specialty ? 'has-error' : ''}`}>
                  <span>Main Specialty</span>
                  <select value={form.specialty} onChange={update('specialty')}>
                    <option value="">Select specialty</option>
                    {SPECIALTIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.specialty && <em className="error">{errors.specialty}</em>}
                </label>

                <label className={`field ${errors.priceFrom ? 'has-error' : ''}`}>
                  <span>Starting Price (₹)</span>
                  <input
                    value={form.priceFrom}
                    onChange={update('priceFrom')}
                    placeholder="e.g. 450"
                    inputMode="numeric"
                  />
                  {errors.priceFrom && <em className="error">{errors.priceFrom}</em>}
                </label>

                <label className={`field ${errors.turnaround ? 'has-error' : ''}`}>
                  <span>Typical Turnaround</span>
                  <input
                    value={form.turnaround}
                    onChange={update('turnaround')}
                    placeholder="e.g. 3 days"
                  />
                  {errors.turnaround && <em className="error">{errors.turnaround}</em>}
                </label>

                <label className={`field ${errors.days ? 'has-error' : ''}`}>
                  <span>Working Days</span>
                  <select value={form.days} onChange={update('days')}>
                    <option value="">Select days</option>
                    {WORKING_DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  {errors.days && <em className="error">{errors.days}</em>}
                </label>
              </div>

              <div className="upload-block">
                <div className="upload-block__head">
                  <h3>Services you offer</h3>
                  <p className="muted small">Shoppers search by these, so pick everything you do.</p>
                </div>
                <div className="choice-grid">
                  {SERVICES.map((service) => (
                    <label
                      key={service}
                      className={`choice ${services.includes(service) ? 'is-on' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={services.includes(service)}
                        onChange={() => toggleService(service)}
                      />
                      {service}
                    </label>
                  ))}
                </div>
                {errors.services && <em className="error">{errors.services}</em>}
              </div>

              <label className="field">
                <span>Anything else (optional)</span>
                <input
                  value={form.notes}
                  onChange={update('notes')}
                  placeholder="Home pickup, express delivery, embroidered work…"
                />
              </label>

              <button type="submit" className="btn btn--gold btn--lg btn--block">
                Register as Tailor
              </button>
              <p className="muted small center">
                By registering you agree to our partner terms. No commission is charged on
                tailoring or alterations.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
