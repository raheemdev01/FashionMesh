import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '₹0',
    period: 'forever',
    tagline: 'Up to 50 live products · 8% commission · weekly payouts',
  },
  {
    id: 'growth',
    name: 'Growth',
    price: '₹299',
    period: 'per month',
    tagline: 'Unlimited products · priority in search · 200 AI try-on renders',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹799',
    period: 'per month',
    tagline: 'Homepage features · 1,000 AI try-on renders · account manager',
  },
]

const BUSINESS_CATEGORIES = [
  'Ethnic Wear',
  'Western Wear',
  'Fusion',
  'Kids',
  'Accessories',
]

const SALES_RANGES = [
  'Under ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000 – ₹5,00,000',
  'Above ₹5,00,000',
]

const initialForm = {
  shopName: '',
  ownerName: '',
  city: '',
  phone: '',
  whatsapp: '',
  category: '',
  gst: '',
  bankAccount: '',
  ifsc: '',
  expectedSales: '',
}

const imageUrl = (file) =>
  file && file.type.startsWith('image/') ? URL.createObjectURL(file) : null

export default function SellerRegister() {
  const [params] = useSearchParams()
  const requested = (params.get('plan') || 'free').toLowerCase()
  const plan = PLANS.find((p) => p.id === requested) || PLANS[0]

  const [form, setForm] = useState(initialForm)
  const [logo, setLogo] = useState(null)
  const [samples, setSamples] = useState([])
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})
  const logoRef = useRef(null)
  const samplesRef = useRef(null)

  const update = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value })
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const addSamples = (files) => {
    const next = Array.from(files || [])
      .map((file) => ({ name: file.name, url: imageUrl(file) }))
      .filter((f) => f.url)
    if (next.length) setSamples((prev) => [...prev, ...next].slice(0, 3))
  }

  const validate = () => {
    const next = {}
    if (!form.shopName.trim()) next.shopName = 'Shop name is required'
    if (!form.ownerName.trim()) next.ownerName = 'Owner name is required'
    if (!form.city.trim()) next.city = 'City is required'
    if (!/^[+]?[\d\s-]{10,14}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number'
    if (form.whatsapp.trim() && !/^[+]?[\d\s-]{10,14}$/.test(form.whatsapp.trim()))
      next.whatsapp = 'Enter a valid WhatsApp number'
    if (!form.category) next.category = 'Pick a business category'
    if (!form.bankAccount.trim() || form.bankAccount.replace(/\s/g, '').length < 9)
      next.bankAccount = 'Enter your account number'
    if (!/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(form.ifsc.trim()))
      next.ifsc = 'IFSC looks like HDFC0001234'
    if (!form.expectedSales) next.expectedSales = 'Pick a range'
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
    setLogo(null)
    setSamples([])
  }

  return (
    <div className="page page--seller">
      <section className="seller-section">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">Registration · {plan.name} plan</p>
            <h2 className="section__title">
              Register as a <span className="gold-text">seller</span>
            </h2>
            <p className="muted seller-section__lead">
              Takes about three minutes. Our onboarding team calls you within a day.
            </p>
          </div>

          <div className="register-card">
            <div className="register-plan">
              <div>
                <strong>{plan.name} plan</strong>
                <p className="muted">
                  {plan.price} {plan.period} · {plan.tagline}
                </p>
              </div>
              <Link to="/seller#plans" className="btn btn--ghost btn--sm">
                Change plan
              </Link>
            </div>

            {submitted ? (
              <div className="success-card">
                <span className="success-card__tick">✓</span>
                <h2>Welcome to FashionMesh!</h2>
                <p className="muted">
                  Your {plan.name} plan registration is in. We&apos;ll contact you within 24 hours.
                </p>
                <div className="success-card__summary">
                  <div>
                    <span>Shop</span>
                    <strong>{form.shopName}</strong>
                  </div>
                  <div>
                    <span>City</span>
                    <strong>{form.city}</strong>
                  </div>
                  <div>
                    <span>Category</span>
                    <strong>{form.category}</strong>
                  </div>
                  <div>
                    <span>Plan</span>
                    <strong>{plan.name}</strong>
                  </div>
                </div>
                <p className="muted small">
                  Our team will call {form.phone} to verify your catalogue and bank details.
                </p>
                <div className="register-back">
                  <button className="btn btn--ghost" onClick={reset}>
                    Register another shop
                  </button>{' '}
                  <Link to="/seller" className="btn btn--ghost">
                    Back to seller page
                  </Link>
                </div>
              </div>
            ) : (
              <form className="seller-form" onSubmit={submit} noValidate>
                <div className="form-grid">
                  <label className={`field ${errors.shopName ? 'has-error' : ''}`}>
                    <span>Shop Name</span>
                    <input
                      value={form.shopName}
                      onChange={update('shopName')}
                      placeholder="e.g. Kalaa Boutique"
                    />
                    {errors.shopName && <em className="error">{errors.shopName}</em>}
                  </label>

                  <label className={`field ${errors.ownerName ? 'has-error' : ''}`}>
                    <span>Owner Name</span>
                    <input
                      value={form.ownerName}
                      onChange={update('ownerName')}
                      placeholder="Your full name"
                    />
                    {errors.ownerName && <em className="error">{errors.ownerName}</em>}
                  </label>

                  <label className={`field ${errors.city ? 'has-error' : ''}`}>
                    <span>City</span>
                    <input value={form.city} onChange={update('city')} placeholder="e.g. Mumbai" />
                    {errors.city && <em className="error">{errors.city}</em>}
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

                  <label className={`field ${errors.category ? 'has-error' : ''}`}>
                    <span>Business Category</span>
                    <select value={form.category} onChange={update('category')}>
                      <option value="">Select category</option>
                      {BUSINESS_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    {errors.category && <em className="error">{errors.category}</em>}
                  </label>

                  <label className="field">
                    <span>GST Number (optional)</span>
                    <input
                      value={form.gst}
                      onChange={update('gst')}
                      placeholder="22AAAAA0000A1Z5"
                    />
                  </label>

                  <label className={`field ${errors.bankAccount ? 'has-error' : ''}`}>
                    <span>Bank Account Number</span>
                    <input
                      value={form.bankAccount}
                      onChange={update('bankAccount')}
                      placeholder="For weekly payouts"
                      inputMode="numeric"
                    />
                    {errors.bankAccount && <em className="error">{errors.bankAccount}</em>}
                  </label>

                  <label className={`field ${errors.ifsc ? 'has-error' : ''}`}>
                    <span>IFSC Code</span>
                    <input
                      value={form.ifsc}
                      onChange={update('ifsc')}
                      placeholder="HDFC0001234"
                      style={{ textTransform: 'uppercase' }}
                    />
                    {errors.ifsc && <em className="error">{errors.ifsc}</em>}
                  </label>

                  <label className={`field ${errors.expectedSales ? 'has-error' : ''}`}>
                    <span>Expected Monthly Sales</span>
                    <select value={form.expectedSales} onChange={update('expectedSales')}>
                      <option value="">Select range</option>
                      {SALES_RANGES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    {errors.expectedSales && <em className="error">{errors.expectedSales}</em>}
                  </label>
                </div>

                <div className="upload-block">
                  <div className="upload-block__head">
                    <h3>Shop Logo</h3>
                    <p className="muted small">Square works best. PNG or JPG.</p>
                  </div>
                  <div
                    className={`upload-tile upload-tile--logo ${logo ? 'has-image' : ''}`}
                    onClick={() => logoRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && logoRef.current?.click()}
                  >
                    <input
                      ref={logoRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        const url = imageUrl(file)
                        if (url) setLogo({ name: file.name, url })
                      }}
                    />
                    {logo ? (
                      <>
                        <img src={logo.url} alt="Shop logo preview" />
                        <span className="muted small">Click to replace</span>
                      </>
                    ) : (
                      <>
                        <strong>Upload logo</strong>
                        <span className="muted small">PNG / JPG</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="upload-block">
                  <div className="upload-block__head">
                    <h3>3 Sample Product Images</h3>
                    <p className="muted small">
                      {samples.length}/3 added — your best pieces get featured.
                    </p>
                  </div>
                  <div className="upload-grid">
                    {[0, 1, 2].map((slot) => {
                      const sample = samples[slot]
                      return (
                        <div
                          key={slot}
                          className={`upload-tile ${sample ? 'has-image' : ''}`}
                          onClick={() => samplesRef.current?.click()}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => e.key === 'Enter' && samplesRef.current?.click()}
                        >
                          {sample ? (
                            <>
                              <img src={sample.url} alt={sample.name} />
                              <span className="muted small">Product {slot + 1}</span>
                            </>
                          ) : (
                            <>
                              <strong>+ Add image</strong>
                              <span className="muted small">Slot {slot + 1}</span>
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  <input
                    ref={samplesRef}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      addSamples(e.target.files)
                      e.target.value = ''
                    }}
                  />
                </div>

                <button type="submit" className="btn btn--gold btn--lg btn--block">
                  Register as Seller
                </button>
                <p className="muted small center">
                  By registering you agree to our seller terms and fair-pricing policy.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
