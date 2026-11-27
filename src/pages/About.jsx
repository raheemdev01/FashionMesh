import { Link } from 'react-router-dom'
import { GoldRule } from '../components/UI.jsx'

const JOURNEY = [
  {
    num: '01',
    title: 'Discover',
    text: 'Search every marketplace, boutique and local shop from one bar — no tabs, no guesswork.',
    to: '/discover',
  },
  {
    num: '02',
    title: 'Compare',
    text: 'The same outfit on Myntra, Ajio, Nykaa and Amazon, with live prices and delivery times side by side.',
    to: '/compare',
  },
  {
    num: '03',
    title: 'Try On',
    text: 'Upload one photo and see how the piece drapes on you before you spend a rupee.',
    to: '/try-on',
  },
  {
    num: '04',
    title: 'Buy',
    text: 'Check out on the platform you already trust, at the fairest price we could find.',
  },
]

export default function About() {
  return (
    <div className="page page--about">
      <div className="container">
        <header className="page-head">
          <p className="eyebrow">Our story</p>
          <h1 className="page-title">
            Fashion that finds <span className="gold-text">you</span>
          </h1>
          <p className="muted">
            FashionMesh is an AI-powered aggregator for Indian fashion — one search across five
            lakh sellers, local boutiques and the big four marketplaces.
          </p>
        </header>

        <div className="about-grid">
          <section className="about-story">
            <h2>A wedding, forty tabs, four prices</h2>
            <p>
              FashionMesh started with one frustrating afternoon: a wedding three weeks away, forty
              browser tabs, and the same lehenga priced <strong>₹2,400 apart</strong> on four
              different platforms. The outfit existed. The fair price was impossible to find.
            </p>
            <p>
              Local boutiques were worse off — beautiful work, no way to be discovered beyond their
              own pin code. So we built the search we wanted: one bar that reads marketplace
              catalogues, small-shop listings and local inventory together, then compares every
              listing of the same outfit in one table.
            </p>
            <p>
              Then we added the part online shopping always lacked — a virtual trial room — so you
              can see the drape on your own body before you buy. Fewer returns for sellers, fewer
              disappointments for shoppers.
            </p>
          </section>

          <aside className="founder-card">
            <div className="founder-card__avatar" aria-hidden="true">
              AR
            </div>
            <div>
              <p className="eyebrow">Founder</p>
              <h3>Shaik Abdul Raheem</h3>
              <p className="founder-card__role">Founder &amp; Full Stack Developer</p>
            </div>
            <blockquote>
              “I'm a full-stack developer, not a fashion insider. That's exactly why FashionMesh
              works — it was built for the shopper who just wants the right outfit at the right
              price.”
            </blockquote>
          </aside>
        </div>
      </div>

      <section className="section about-mission">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">Our mission</p>
            <h2 className="section__title">
              Make every outfit <span className="gold-text">fairly priced</span>
            </h2>
            <GoldRule />
          </div>

          <div className="mission">
            <p className="mission__lede">
              Indian fashion is fragmented across marketplaces, boutiques, tailors and Instagram
              sellers. We put all of it behind one elegant search — then hand you the price, the
              delivery date and a preview on your own body, so the decision takes minutes instead of
              evenings.
            </p>
            <div className="mission__facts">
              <div className="mission__fact">
                <strong>5 Lakh+</strong>
                <span>sellers and boutiques indexed</span>
              </div>
              <div className="mission__fact">
                <strong>4 + Local</strong>
                <span>marketplaces compared per outfit</span>
              </div>
              <div className="mission__fact">
                <strong>38%</strong>
                <span>fewer returns after a virtual try-on</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section about-journey">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow">How the journey works</p>
            <h2 className="section__title">
              Discover → Compare → Try On → <span className="gold-text">Buy</span>
            </h2>
            <GoldRule />
          </div>

          <ol className="journey">
            {JOURNEY.map((step) => (
              <li className="journey__step" key={step.num}>
                <span className="journey__num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {step.to && <Link to={step.to}>Explore {step.title}</Link>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="container">
        <div className="cta-band__inner about-cta">
          <div>
            <h2>
              Your next outfit is <span className="gold-text">already listed.</span>
            </h2>
            <p className="muted">Search once, compare every price, try it on before you buy.</p>
          </div>
          <div className="about-cta__actions">
            <Link to="/discover" className="btn btn--gold btn--lg">
              Start Discovering
            </Link>
            <Link to="/seller" className="btn btn--ghost btn--lg">
              Sell on FashionMesh
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
