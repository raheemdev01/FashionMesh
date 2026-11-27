import { useEffect, useRef, useState } from 'react'
import { fetchLiveCatalog, staticCatalog } from '../lib/products.js'

const MAX_BYTES = 10 * 1024 * 1024
const TRYON_ATTEMPTS = 3
const TRYON_ATTEMPT_MS = 150 * 1000
// The server retries the try-on three times at 150s each, so the browser has to
// outlast all three attempts (plus their backoff) instead of cutting them off.
const GENERATE_TIMEOUT_MS = TRYON_ATTEMPTS * TRYON_ATTEMPT_MS + 30 * 1000
const BUSY_TEXT = 'AI studio is busy right now — try again in a moment'

const TIPS = [
  { icon: '📸', title: 'Full length photo', text: 'Stand straight and face the camera, head to toe in frame' },
  { icon: '💡', title: 'Good lighting', text: 'Bright, even light with no harsh shadows on your clothes' },
  { icon: '🎨', title: 'Plain background', text: 'A simple wall helps the AI focus only on you' },
  { icon: '⚡', title: 'Be patient', text: 'The first run can take up to 60 seconds to warm up' },
]

const inr = (value) => `₹${value.toLocaleString('en-IN')}`

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read that photo. Try another one.'))
    reader.readAsDataURL(file)
  })

const extensionOf = (dataUrl) => {
  const mime = /^data:image\/([a-z0-9.+-]+);/i.exec(dataUrl || '')?.[1] || 'png'
  return mime === 'jpeg' ? 'jpg' : mime
}

export default function TryOn() {
  const [gender, setGender] = useState('women')
  const [outfits, setOutfits] = useState([])
  const [outfit, setOutfit] = useState(null)
  const [outfitsLoading, setOutfitsLoading] = useState(true)
  const visibleOutfits = outfits
  const [photo, setPhoto] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [genError, setGenError] = useState('')
  const [result, setResult] = useState('')
  const inputRef = useRef(null)
  const stepOneRef = useRef(null)

  const acceptFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('That file is not an image. Please choose a JPG or PNG.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('That photo is over 10MB. Please choose a smaller one.')
      return
    }
    setError('')
    setResult('')
    setPhoto((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url)
      return { url: URL.createObjectURL(file), name: file.name, file }
    })
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    acceptFile(e.dataTransfer.files?.[0])
  }

  // Every product in the live catalogue is available to try on, not a short
  // hand-picked list.
  useEffect(() => {
    let alive = true
    setOutfitsLoading(true)
    fetchLiveCatalog({ gender, limit: 30 })
      .then((products) => {
        if (!alive) return
        const picks = products.map((product) => ({
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.basePrice,
          category: product.category,
          gender: product.gender,
        }))
        setOutfits(picks)
        setOutfitsLoading(false)
        setOutfit((current) => picks.find((pick) => pick.id === current?.id) || picks[0] || null)
        setResult('')
      })
      .catch(() => {
        if (!alive) return
        // Live feed unavailable: quietly use the bundled catalogue instead.
        const picks = staticCatalog(gender).map((product) => ({
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.basePrice,
          category: product.category,
          gender: product.gender,
        }))
        setOutfits(picks)
        setOutfitsLoading(false)
        setOutfit((current) => picks.find((pick) => pick.id === current?.id) || picks[0] || null)
        setResult('')
      })
    return () => {
      alive = false
    }
  }, [gender])

  useEffect(() => {
    return () => {
      if (photo?.url) URL.revokeObjectURL(photo.url)
    }
  }, [photo?.url])

  const saveLink = (href, filename) => {
    const a = document.createElement('a')
    a.href = href
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const downloadOutfit = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    const filename = `${outfit.name.replace(/[^\w]+/g, '-').toLowerCase()}.jpg`
    try {
      const res = await fetch(outfit.image, { mode: 'cors' })
      if (!res.ok) throw new Error('fetch failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      saveLink(url, filename)
      setTimeout(() => URL.revokeObjectURL(url), 4000)
    } catch {
      // Cross-origin block — open the image so it can be saved manually.
      window.open(outfit.image, '_blank', 'noopener')
    } finally {
      setBusy(false)
    }
  }

  const downloadPhoto = () => {
    if (!photo) return
    saveLink(photo.url, photo.name || 'my-photo.jpg')
  }

  const downloadResult = () => {
    if (!result) return
    saveLink(result, `fashionmesh-${outfit.id}-tryon.${extensionOf(result)}`)
  }

  const generate = async () => {
    if (!photo?.file || generating) return
    setGenerating(true)
    setGenError('')
    setResult('')
    setProgress(6)

    const startedAt = Date.now()
    const tick = setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000
      const target = Math.min(92, 6 + (elapsed / 40) * 86)
      setProgress((prev) => Math.max(prev, target))
    }, 500)

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), GENERATE_TIMEOUT_MS)

    try {
      const person = await readAsDataUrl(photo.file)
      const res = await fetch('/api/tryon-gradio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ person, garment: outfit.image }),
        signal: controller.signal,
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.image) throw new Error(data?.error || BUSY_TEXT)
      setProgress(100)
      setResult(data.image)
    } catch (err) {
      setGenError(
        err?.name === 'AbortError'
          ? `This is taking longer than ${Math.floor(GENERATE_TIMEOUT_MS / 60000)} minutes — ${BUSY_TEXT.toLowerCase()}`
          : err?.message || BUSY_TEXT
      )
    } finally {
      clearInterval(tick)
      clearTimeout(timer)
      setGenerating(false)
    }
  }

  const tryAnother = () => {
    setResult('')
    setGenError('')
    setProgress(0)
    stepOneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (!outfit) {
    return (
      <div className="page page--tryon">
        <div className="container">
          {outfitsLoading && <p className="muted try-outfits-empty">Loading outfits…</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="page page--tryon">
      <div className="container">
        {/* ===== Hero ===== */}
        <header className="page-head page-head--center">
          <p className="eyebrow">AI Virtual Trial Room</p>
          <h1 className="page-title">
            Virtual Try-On Studio <span className="beta-badge">Beta</span>
          </h1>
          <p className="muted">See yourself in any outfit before you buy</p>
          <span className="gold-rule" />
        </header>

        {/* ===== Step 1 — Choose an outfit ===== */}
        <section className="try-step" ref={stepOneRef}>
          <h2 className="try-step__title">
            <span className="try-step__num" aria-hidden="true">①</span> Choose an Outfit
          </h2>
          <p className="try-step__note muted small">Tap any piece to select it</p>

          <div className="try-gender-toggle">
            <button
              type="button"
              className={`try-gender-btn ${gender === 'women' ? 'is-on' : ''}`}
              onClick={() => setGender('women')}
            >
              👩 Women
            </button>
            <button
              type="button"
              className={`try-gender-btn ${gender === 'men' ? 'is-on' : ''}`}
              onClick={() => setGender('men')}
            >
              👨 Men
            </button>
            <button
              type="button"
              className={`try-gender-btn ${gender === 'kids' ? 'is-on' : ''}`}
              onClick={() => setGender('kids')}
            >
              🧒 Kids
            </button>
          </div>

          <div className="try-outfits">
            {visibleOutfits.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`try-outfit ${outfit.id === o.id ? 'is-on' : ''}`}
                onClick={() => {
                  setOutfit(o)
                  setResult('')
                }}
                aria-pressed={outfit.id === o.id}
              >
                <img src={o.image} alt={o.name} loading="lazy" />
                <span className="try-outfit__name">{o.name}</span>
                <span className="try-outfit__price">{inr(o.price)}</span>
                <span className="try-outfit__tag">{o.category}</span>
              </button>
            ))}
          </div>

          <div className="try-picked">
            <div className="try-picked__img">
              <img src={outfit.image} alt={outfit.name} />
            </div>
            <div className="try-picked__meta">
              <p className="try-picked__ok">
                ✅ Selected: <strong className="gold-text">{outfit.name}</strong>
              </p>
              <p className="try-picked__price">{inr(outfit.price)}</p>
              <p className="try-picked__hint muted small">
                This outfit is what the AI will put on you in step 3.
              </p>
            </div>
          </div>
        </section>

        {/* ===== Step 2 — Upload photo ===== */}
        <section className="try-step">
          <h2 className="try-step__title">
            <span className="try-step__num" aria-hidden="true">②</span> Upload Your Photo
          </h2>
          <p className="try-step__note muted small">Sent only for this try-on — we never store it</p>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              acceptFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          <div
            className={`try-upload ${dragging ? 'is-drag' : ''} ${photo ? 'has-photo' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            {photo ? (
              <>
                <div className="try-upload__preview">
                  <img src={photo.url} alt="Your uploaded photo" />
                </div>
                <div className="try-upload__actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => inputRef.current?.click()}
                  >
                    Replace photo
                  </button>
                  <button
                    type="button"
                    className="try-upload__remove"
                    onClick={() => {
                      URL.revokeObjectURL(photo.url)
                      setPhoto(null)
                      setResult('')
                    }}
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="try-upload__inner"
                onClick={() => inputRef.current?.click()}
              >
                <span className="try-upload__icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 16V4m0 0L8 8m4-4 4 4" />
                    <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                  </svg>
                </span>
                <strong>Drag &amp; drop your photo here</strong>
                <span className="muted small">or click to browse · JPG or PNG · max 10MB</span>
              </button>
            )}
          </div>

          <p className="try-upload__tip">📷 Full length front facing photo works best</p>
          {error && (
            <p className="try-error" role="alert">
              {error}
            </p>
          )}
        </section>

        {/* ===== Step 3 — Generate on this page ===== */}
        <section className="try-step">
          <h2 className="try-step__title">
            <span className="try-step__num" aria-hidden="true">③</span> Try It On with AI
          </h2>
          <p className="try-step__note muted small">
            Everything happens right here — no new tabs, no uploads anywhere else
          </p>

          <div className="try-pair">
            <figure className="try-pair__card">
              <div className="try-pair__img">
                <img src={outfit.image} alt={outfit.name} />
              </div>
              <figcaption>
                <span className="try-pair__label">Selected outfit</span>
                <span className="try-pair__name">{outfit.name}</span>
              </figcaption>
            </figure>

            <figure className="try-pair__card">
              <div className="try-pair__img">
                {photo ? (
                  <img src={photo.url} alt="Your uploaded photo" />
                ) : (
                  <span className="try-pair__empty muted small">
                    No photo yet — add one in step 2
                  </span>
                )}
              </div>
              <figcaption>
                <span className="try-pair__label try-pair__label--gold">Your photo</span>
                <span className="try-pair__name">{photo ? photo.name : 'Waiting for upload'}</span>
              </figcaption>
            </figure>
          </div>

          {/* Generate */}
          {!result && !generating && (
            <div className="try-generate">
              <button
                type="button"
                className="btn btn--gold btn--lg try-launch"
                onClick={generate}
                disabled={!photo}
              >
                ✨ Generate My Try-On
              </button>
              {!photo && (
                <p className="try-downloads__note muted small center">
                  Add your photo in step 2 to enable AI try-on.
                </p>
              )}
              {genError && (
                <div className="try-error-box" role="alert">
                  <p>{genError}</p>
                  <button type="button" className="btn btn--gold btn--sm" onClick={generate}>
                    🔄 Retry
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Loading */}
          {generating && (
            <div className="try-loading" role="status" aria-live="polite">
              <span className="try-loading__spark" aria-hidden="true">✦</span>
              <p className="try-loading__text">
                🤖 AI is generating your look… usually under a minute, up to two when the queue is busy
              </p>
              <div
                className="try-progress"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={Math.round(progress)}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
              <p className="muted small">Keep this page open — the result appears right below</p>
            </div>
          )}

          {/* Result */}
          {result && !generating && (
            <div className="try-result-box">
              <div className="try-result__grid">
                <figure className="try-result__card">
                  <div className="try-result__img">
                    <img src={photo?.url} alt="Your original photo" />
                  </div>
                  <figcaption className="try-result__label">Your Photo</figcaption>
                </figure>

                <div className="try-result__arrow" aria-hidden="true">
                  <span>➜</span>
                  <em>✨ AI Generated</em>
                </div>

                <figure className="try-result__card is-ai">
                  <div className="try-result__img">
                    <img src={result} alt={`You wearing the ${outfit.name}`} />
                  </div>
                  <figcaption className="try-result__label">AI Try-On Result</figcaption>
                </figure>
              </div>

              <p className="try-result__caption">
                I tried on {outfit.name} using FashionMesh AI! 🛍️
              </p>

              <div className="try-downloads try-downloads--center">
                <button type="button" className="btn btn--gold" onClick={downloadResult}>
                  ⬇️ Download Result
                </button>
                <button type="button" className="btn btn--purple" onClick={tryAnother}>
                  🔁 Try Another Outfit
                </button>
              </div>
            </div>
          )}

          <div className="try-downloads">
            <button
              type="button"
              className="btn btn--purple btn--sm"
              onClick={downloadPhoto}
              disabled={!photo}
            >
              📸 Download My Photo
            </button>
            <button
              type="button"
              className="btn btn--purple btn--sm"
              onClick={downloadOutfit}
              disabled={busy}
            >
              👗 Download Outfit Image
            </button>
          </div>
        </section>

        {/* ===== Step 4 — Tips ===== */}
        <section className="try-step try-step--last">
          <h2 className="try-step__title">
            <span className="try-step__num" aria-hidden="true">④</span> Tips for Best Results
          </h2>

          <div className="try-tips__grid">
            {TIPS.map((tip) => (
              <article className="try-tip" key={tip.title}>
                <span className="try-tip__icon" aria-hidden="true">
                  {tip.icon}
                </span>
                <h3>{tip.title}</h3>
                <p className="muted small">{tip.text}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
