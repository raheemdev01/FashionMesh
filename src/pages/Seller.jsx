import { Link } from 'react-router-dom'
import { StarRating } from '../components/UI.jsx'

const STEPS = [
  {
    n: '01',
    title: 'List your products free',
    text: 'Add your designs, set your prices and go live in minutes. No listing fee, no photographer needed.',
  },
  {
    n: '02',
    title: 'Shoppers find you',
    text: 'Your shop appears in AI search, gender feeds and local-store results beside the big marketplaces.',
  },
  {
    n: '03',
    title: 'They buy with confidence',
    text: 'Price comparison, virtual try-on and verified reviews turn browsers into paying customers.',
  },
  {
    n: '04',
    title: 'You get paid every week',
    text: 'Orders settle straight to your bank account every 7 days. No chasing, no waiting for month-end.',
  },
]

const COMMISSION_ROWS = [
  { label: 'FashionMesh commission', rate: '8%', note: 'Only on completed sales' },
  { label: 'You keep', rate: '92%', note: 'Credited to your bank' },
  { label: 'Payout cycle', rate: 'Every 7 days', note: 'Automatic, no request needed' },
  { label: 'Listing fee', rate: '₹0', note: 'Unlimited catalogue edits' },
  { label: 'Platform / hidden fees', rate: '₹0', note: 'No onboarding or renewal charges' },
]

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '₹0',
    period: 'forever',
    tagline: 'For boutiques testing the waters',
    cta: 'Start Free',
    features: [
      'Up to 50 live products',
      '8% commission per sale',
      'Weekly bank payouts',
      'Basic shop analytics',
      'WhatsApp order alerts',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: '₹299',
    period: 'per month',
    tagline: 'For shops ready to scale',
    cta: 'Choose Growth',
    featured: true,
    features: [
      'Unlimited live products',
      '8% commission per sale',
      'Priority in search & Discover',
      '200 AI try-on renders / month',
      'Festive campaign slots',
      'Dedicated WhatsApp support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹799',
    period: 'per month',
    tagline: 'For labels with real volume',
    cta: 'Choose Pro',
    features: [
      'Everything in Growth',
      'Homepage & category features',
      '1,000 AI try-on renders / month',
      'Custom storefront banner',
      'Bulk catalogue upload (CSV)',
      'Account manager on call',
    ],
  },
]

const PERKS = [
  {
    icon: '🛍️',
    title: '60 million shoppers',
    text: 'Get discovered by buyers already searching for your craft across 19,000+ pin codes.',
  },
  {
    icon: '💸',
    title: 'Only 8% commission',
    text: 'You keep 92% of every order. No listing fees, no monthly minimum, no surprises.',
  },
  {
    icon: '📅',
    title: 'Weekly payouts',
    text: 'Money lands in your bank every 7 days — not 30 or 45 days after the sale.',
  },
  {
    icon: '🤖',
    title: 'AI try-on for your pieces',
    text: 'Shoppers see your outfit on themselves before buying, which cuts returns sharply.',
  },
  {
    icon: '🚚',
    title: 'Pickup & logistics',
    text: 'Doorstep pickup with tracked shipping and managed returns across India.',
  },
  {
    icon: '📊',
    title: 'Seller dashboard',
    text: 'Live sales, best-selling designs, price benchmarks and payout history in one place.',
  },
]

const TESTIMONIALS = [
  {
    quote:
      'I was selling to walk-in customers only. Within two months FashionMesh brought me 300 orders from cities I had never shipped to — and the money reaches my account every Friday.',
    name: 'Anjali Deshmukh',
    shop: 'Kalaa Boutique',
    city: 'Mumbai',
    stars: 5,
  },
  {
    quote:
      'The 8% commission is genuinely all I pay. My block-print kurtas get compared with Ajio and Myntra listings and I still win on price because there is no middleman.',
    name: 'Ravi Sharma',
    shop: 'Rangrez Ethnic',
    city: 'Jaipur',
    stars: 4.5,
  },
  {
    quote:
      'My tailoring shop now has a catalogue, try-on previews and weekly payouts. Customers order blouses from Bengaluru without ever stepping into my studio.',
    name: 'Karthik Iyer',
    shop: 'Iyer Tailors',
    city: 'Chennai',
    stars: 5,
  },
]

export default function Seller() {
  return (
    <div className="page page--seller">
      <section className="seller-hero">
        <div className="seller-hero__glow seller-hero__glow--a" />
        <div className="seller-hero__glow seller-hero__glow--b" />
        <div className="container seller-hero__inner">
          <p className="eyebrow">
            <span className="pulse-dot" /> Seller portal
          </p>
          <h1 className="seller-hero__title">
            Grow Your Fashion Business with <span className="gold-text">FashionMesh</span>
          </h1>
          <p className="seller-hero__sub">
            List your products for free and reach 60 million shoppers across India.
          </p>
          <div className="seller-hero__actions">
            <Link to="/seller/register?plan=free" className="btn btn--gold btn--lg">
              Start Selling Free
            </Link>
            <a href="#how-it-works" className="btn btn--ghost btn--lg">
              See How It Works
            </a>
          </div>
          <div className="seller-hero__facts">
            <span><strong>8%</strong> commission</span>
            <span><strong>92%</strong> stays with you</span>
            <span><strong>7-day</strong> payouts</span>
            <span><strong>₹0</strong> listing fees</span>
          </div>
        </div>
      </section>

      <section className="seller-section" id="how-it-works">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">How commissions work</p>
            <h2 className="section__title">
              How You Earn with <span className="gold-text">FashionMesh</span>
            </h2>
            <p className="muted seller-section__lead">
              One flat rate, no fine print. Here is exactly what happens from listing to payout.
            </p>
          </div>

          <div className="pay-steps">
            {STEPS.map((step) => (
              <article className="pay-step" key={step.n}>
                <span className="pay-step__num">{step.n}</span>
                <h3>{step.title}</h3>
                <p className="muted">{step.text}</p>
              </article>
            ))}
          </div>

          <div className="commission-wrap">
            <div className="table-wrap commission-card">
              <table className="commission-table">
                <caption className="commission-caption">
                  The FashionMesh commission, in full
                </caption>
                <thead>
                  <tr>
                    <th>What you pay</th>
                    <th>Rate</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {COMMISSION_ROWS.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td className="commission-rate">{row.rate}</td>
                      <td className="muted">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="commission-note">
              A ₹2,000 kurta sold on FashionMesh pays you <strong>₹1,840</strong> — the 8% is the
              only amount we deduct.
            </p>
          </div>
        </div>
      </section>

      <section className="seller-section seller-section--alt" id="plans">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">Plans</p>
            <h2 className="section__title">
              Pick the plan that fits <span className="gold-text">your shop</span>
            </h2>
            <p className="muted seller-section__lead">
              Every plan keeps the same 8% commission and weekly payouts. Start free, upgrade when
              the orders start coming.
            </p>
          </div>

          <div className="plans-grid">
            {PLANS.map((plan) => (
              <article
                className={`plan ${plan.featured ? 'plan--featured' : ''}`}
                key={plan.name}
              >
                {plan.featured && <span className="plan__badge">Most popular</span>}
                <h3 className="plan__name">{plan.name}</h3>
                <p className="muted small">{plan.tagline}</p>
                <p className="plan__price">
                  {plan.price} <span>{plan.period}</span>
                </p>
                <ul className="plan__features">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <span className="plan__tick" aria-hidden="true">
                        ✓
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/seller/register?plan=${plan.id}`}
                  className={`btn ${plan.featured ? 'btn--gold' : 'btn--ghost'} btn--block`}
                >
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="seller-section">
        <div className="container">
          <div className="seller-cta">
            <div>
              <h2>
                Ready to <span className="gold-text">register your shop?</span>
              </h2>
              <p className="muted">
                Registration has its own page — three minutes, and our onboarding team calls you
                within a day.
              </p>
            </div>
            <Link to="/seller/register?plan=free" className="btn btn--gold btn--lg">
              Register as Seller
            </Link>
          </div>
        </div>
      </section>

      <section className="seller-section seller-section--alt">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">Why sellers stay</p>
            <h2 className="section__title">
              Built for <span className="gold-text">Indian shopkeepers</span>
            </h2>
          </div>

          <div className="perks-grid">
            {PERKS.map((perk) => (
              <article className="perk-card" key={perk.title}>
                <span className="perk-card__icon" aria-hidden="true">
                  {perk.icon}
                </span>
                <h3>{perk.title}</h3>
                <p className="muted small">{perk.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="seller-section">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">Seller stories</p>
            <h2 className="section__title">
              Real shops, <span className="gold-text">real growth</span>
            </h2>
          </div>

          <div className="testimonial-grid">
            {TESTIMONIALS.map((t) => (
              <figure className="testimonial" key={t.name}>
                <StarRating value={t.stars} small />
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  <span className="muted small">
                    {t.shop} · {t.city}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="seller-cta">
            <div>
              <h2>
                Your next customer is already <span className="gold-text">searching.</span>
              </h2>
              <p className="muted">List your first collection free — it takes three minutes.</p>
            </div>
            <Link to="/seller/register?plan=free" className="btn btn--gold btn--lg">
              Register as Seller
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
