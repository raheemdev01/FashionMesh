import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { bestOffer } from '../data/products.js'
import { meeraReply } from '../lib/meera.js'

const QUICK_CHIPS = ['Wedding outfit', 'Under ₹2000', "Men's fashion", 'Festive wear', 'Best deals today']

const GREETING =
  "Namaste! 🙏 I'm Meera, your stylist. Tell me the occasion and your budget, or tap a prompt below — I'll suggest the right looks and where they're cheapest. ✨"

const inr = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`

function ProductPicks({ products }) {
  if (!products?.length) return null
  return (
    <div className="meera-cards">
      {products.map((product) => {
        const [platform, offer] = bestOffer(product)
        return (
          <Link key={product.id} to={`/compare/${product.id}`} className="meera-card">
            <img src={product.image} alt="" loading="lazy" />
            <span className="meera-card__info">
              <span className="meera-card__name">{product.name}</span>
              <span className="meera-card__price">
                {inr(offer.price)} <em>on {platform}</em>
              </span>
              <span className="meera-card__seller">{product.seller}</span>
            </span>
            <span className="meera-card__go" aria-hidden="true">
              →
            </span>
          </Link>
        )
      })}
    </div>
  )
}

export default function MeeraChat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState([{ id: 1, role: 'bot', text: GREETING }])

  const idRef = useRef(1)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const timersRef = useRef([])

  useEffect(() => {
    if (!listRef.current) return
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, typing, open])

  useEffect(() => {
    if (!open) return undefined
    inputRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => clearTimeout(timer))
    },
    []
  )

  const pushMessage = (message) => {
    idRef.current += 1
    setMessages((current) => [...current, { id: idRef.current, ...message }])
  }

  // Meera answers from the local catalogue, so there is nothing to fetch. The
  // short delay only exists so the typing dots read as a reply, not a flash.
  const send = (raw) => {
    const text = (raw ?? '').trim()
    if (!text || typing) return

    pushMessage({ role: 'user', text })
    setInput('')
    setTyping(true)

    const timer = setTimeout(
      () => {
        const reply = meeraReply(text)
        pushMessage({ role: 'bot', ...reply })
        setTyping(false)
      },
      380 + Math.random() * 420
    )
    timersRef.current.push(timer)
  }

  return (
    <>
      {!open && (
        <button type="button" className="meera-launch" onClick={() => setOpen(true)}>
          <span className="meera-launch__spark" aria-hidden="true">
            ✦
          </span>
          <span className="meera-launch__text">
            Ask Meera
            <em>AI Stylist</em>
          </span>
        </button>
      )}

      {open && (
        <section
          className="meera-panel"
          id="meera-panel"
          role="dialog"
          aria-label="Meera, your AI stylist"
        >
          <header className="meera-head">
            <span className="meera-head__avatar" aria-hidden="true">
              ✦
            </span>
            <div className="meera-head__id">
              <strong>✨ Meera — AI Stylist</strong>
              <span className="meera-status">
                <i aria-hidden="true" /> Online · replies instantly
              </span>
            </div>
            <button
              type="button"
              className="meera-close"
              onClick={() => setOpen(false)}
              aria-label="Close Meera chat"
            >
              ×
            </button>
          </header>

          <div className="meera-body" ref={listRef} aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`meera-msg meera-msg--${message.role}`}>
                <div className="meera-bubble">
                  {message.text.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  <ProductPicks products={message.products} />
                  {message.cta && (
                    <Link to={message.cta.to} className="meera-cta" onClick={() => setOpen(false)}>
                      {message.cta.label}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="meera-msg meera-msg--bot">
                <div className="meera-bubble meera-bubble--typing" aria-label="Meera is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          <div className="meera-quick" aria-label="Quick prompts">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className="meera-chip"
                onClick={() => send(chip)}
                disabled={typing}
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            className="meera-input"
            onSubmit={(event) => {
              event.preventDefault()
              send(input)
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask Meera anything…"
              aria-label="Message Meera"
            />
            <button
              type="submit"
              className="meera-send"
              disabled={!input.trim() || typing}
              aria-label="Send message"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12 20 4l-4 16-4-6-8-2Z" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </>
  )
}
