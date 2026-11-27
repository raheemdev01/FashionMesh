import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const MAX_BODY_BYTES = 16 * 1024 * 1024

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('That photo is too large — use an image under 10MB.'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })

// api-inference.huggingface.co no longer resolves (Hugging Face moved the
// Inference API to the router host in 2025), so the working equivalent is used.
const HF_URL = 'https://router.huggingface.co/hf-inference/models/yisol/IDM-VTON'
const HF_PROMPT =
  'A person wearing the outfit naturally, realistic, high quality fashion photography'
const HF_LOADING = { status: 'loading', message: 'AI model is warming up, try again in 20 seconds' }

const hfKey = (env) => env.HF_API_KEY || process.env.HF_API_KEY

// Accepts a data URL or raw base64 and returns plain base64.
const base64FromDataUrl = (value) => {
  if (typeof value !== 'string' || !value) return null
  const match = /^data:image\/[a-z0-9.+-]+;base64,(.+)$/i.exec(value)
  if (match) return match[1].replace(/\s/g, '')
  return /^[A-Za-z0-9+/=\s]+$/.test(value) && value.length > 100 ? value.replace(/\s/g, '') : null
}

// The garment is a catalogue URL on the client, so it is fetched and encoded here.
const fetchImageBase64 = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Could not load the outfit image (${res.status}).`)
  const mimeType = (res.headers.get('content-type') || 'image/jpeg').split(';')[0]
  if (!mimeType.startsWith('image/')) throw new Error('That outfit image is not an image file.')
  const buffer = Buffer.from(await res.arrayBuffer())
  return buffer.toString('base64')
}

// The API key stays here, on the dev server — it is never sent to the browser.
function tryOnApi(env) {
  return {
    name: 'fashionmesh-try-on-api',
    configureServer(server) {
      server.middlewares.use('/api/try-on', async (req, res) => {
        const send = (status, payload) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(payload))
        }

        if (req.method !== 'POST') return send(405, { error: 'Use POST.' })
        if (!hfKey(env)) {
          return send(503, {
            error:
              'Add HF_API_KEY to .env in the project root (free token from huggingface.co/settings/tokens), then restart the dev server.',
          })
        }

        try {
          const { person, garment } = JSON.parse((await readBody(req)) || '{}')
          const userPhoto = base64FromDataUrl(person)
          if (!userPhoto) return send(400, { error: 'Upload a JPG or PNG photo first.' })
          if (!garment) return send(400, { error: 'Pick an outfit first.' })

          const apiRes = await fetch(HF_URL, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${hfKey(env)}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              inputs: {
                person_image: `data:image/jpeg;base64,${userPhoto}`,
                cloth_image: `data:image/jpeg;base64,${await fetchImageBase64(garment)}`,
                prompt: HF_PROMPT,
              },
            }),
          })

          // Hugging Face answers 503 while the Space/endpoint is cold-starting.
          if (apiRes.status === 503) return send(200, HF_LOADING)

          const contentType = (apiRes.headers.get('content-type') || '').split(';')[0]
          if (apiRes.ok && contentType.startsWith('image/')) {
            const buffer = Buffer.from(await apiRes.arrayBuffer())
            return send(200, {
              status: 'done',
              image: `data:${contentType};base64,${buffer.toString('base64')}`,
            })
          }

          const data = await apiRes.json().catch(() => null)
          const detail = data?.error?.message || data?.error || ''
          if (typeof detail === 'string' && /loading|estimated_time/i.test(detail)) {
            return send(200, HF_LOADING)
          }
          send(502, {
            error:
              typeof detail === 'string' && detail
                ? detail
                : `The try-on model returned ${apiRes.status}.`,
          })
        } catch (err) {
          send(502, { error: err?.message || 'Try-on failed. Please try again.' })
        }
      })
    },
  }
}

/* ------------------------------------------------------------------ *
 * On-page try-on — runs on public Gradio Spaces and returns the result
 * as a data URL. Two engines are tried in order:
 *   1. Kwai-Kolors Virtual Try-On — CPU hardware, so it needs no GPU
 *      quota and no API key at all. This is the default engine.
 *   2. yisol/IDM-VTON — better quality but ZeroGPU, which needs a
 *      Hugging Face token (HF_API_KEY) for usable quota.
 * ------------------------------------------------------------------ */
const KOLORS_SPACE = 'https://kwai-kolors-kolors-virtual-try-on.hf.space'
const IDM_SPACE = 'https://yisol-idm-vton.hf.space'
const SPACE_API = 'tryon'
const GARMENT_DESCRIPTION = 'Short Sleeve Round Neck T-shirt'
const TRYON_TIMEOUT_MS = 150 * 1000 // 150s per attempt — Kolors takes ~2 min when queued
const TRYON_ATTEMPTS = 3
const TRYON_RETRY_DELAY_MS = 2000
const TRYON_BUSY = 'AI studio is busy right now — try again in a moment'

const hfToken = (env) => env.HF_API_KEY || process.env.HF_API_KEY || ''

const mimeFromUrl = (url) => {
  const ext = (url.split('?')[0].split('.').pop() || '').toLowerCase()
  if (ext === 'png') return ['png', 'image/png']
  if (ext === 'webp') return ['webp', 'image/webp']
  return ['jpg', 'image/jpeg']
}

// IDM-VTON publishes no OpenAPI doc, so this mirrors its `tryon` signature:
// imageeditor, garment image, garment text, auto-mask, auto-crop, steps, seed.
const buildIdmPayload = (personFile, garmentFile) => [
  // The image editor takes a file object here, not a bare URL string.
  { background: personFile, layers: [], composite: null },
  garmentFile,
  GARMENT_DESCRIPTION,
  true,
  false,
  30,
  42,
]

// Kolors takes the person image, the garment image, a seed and a
// use-random-seed flag.
const buildKolorsPayload = (personFile, garmentFile) => [personFile, garmentFile, 0, true]

const fileData = (space, path, name, mime) => ({
  path,
  url: `${space}/file=${path}`,
  orig_name: name,
  mime_type: mime,
  meta: { _type: 'gradio.FileData' },
})

async function uploadToSpace(space, buffer, name, mime, token) {
  const form = new FormData()
  form.append('files', new Blob([buffer], { type: mime }), name)
  const res = await fetch(`${space}/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  })
  if (!res.ok) throw new Error(TRYON_BUSY)
  const uploaded = await res.json()
  const path = Array.isArray(uploaded) ? uploaded[0] : null
  if (typeof path !== 'string' || !path) throw new Error(TRYON_BUSY)
  return fileData(space, path, name, mime)
}

// Endpoint positions move when a Space is rebuilt, so a named endpoint is
// looked up in /config once and cached per Space.
const spaceFnCache = new Map()

async function tryOnFnIndex(space, apiName, fallback, token) {
  if (spaceFnCache.has(space)) return spaceFnCache.get(space)
  try {
    const res = await fetch(`${space}/config`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal: AbortSignal.timeout(15000),
    })
    if (res.ok) {
      const config = await res.json()
      const deps = Array.isArray(config?.dependencies) ? config.dependencies : []
      const index = apiName ? deps.findIndex((dep) => dep?.api_name === apiName) : -1
      if (index >= 0) {
        spaceFnCache.set(space, index)
        return index
      }
    }
  } catch {
    // Fall through to the known position.
  }
  return fallback
}

const newSessionHash = () =>
  `fm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

// Turns the Space's error text into something a shopper can act on.
const tryOnErrorMessage = (raw) => {
  const text = String(raw || '')
  if (/quota/i.test(text)) {
    const reset = /in (\d+):(\d{2}):(\d{2})/.exec(text)
    const wait = reset ? ` Try again in about ${Number(reset[1])}h ${Number(reset[2])}m.` : ''
    return `The free AI GPU quota for this computer is used up.${wait} Add a free Hugging Face token as HF_API_KEY in .env to get your own quota.`
  }
  if (/authenticat|token|401|403/i.test(text)) {
    return 'The AI model needs a Hugging Face token — add HF_API_KEY to .env and retry.'
  }
  return TRYON_BUSY
}

const fatalTryOnError = (message, text) => {
  const error = new Error(message)
  error.fatal = /quota|authenticat/i.test(String(text || ''))
  return error
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// A cold or briefly overloaded Space fails fast (5xx, empty event, dropped
// stream) and usually succeeds on a second try, so each request gets
// TRYON_ATTEMPTS tries with a growing pause between them before giving up.
async function withRetry(task, attempts = TRYON_ATTEMPTS) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await task(attempt)
    } catch (err) {
      lastError = err
      console.warn(
        `[tryon-gradio] attempt ${attempt}/${attempts} failed: ${err?.message || err}`
      )
      // A used-up quota will not recover in two seconds, so stop retrying.
      if (err?.fatal) throw err
      if (attempt < attempts) await sleep(TRYON_RETRY_DELAY_MS * attempt)
    }
  }
  throw lastError
}

// The Space answers "Session not found" on its /call SSE endpoints, so the
// queue API is used instead: /queue/join opens the job and /queue/data streams
// its progress until process_completed carries the generated image.
async function queuePredict(space, fnIndex, payload, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {}
  const session = newSessionHash()

  const join = await fetch(`${space}/queue/join`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: payload,
      fn_index: fnIndex,
      session_hash: session,
      event_data: null,
      trigger_id: null,
    }),
    signal: AbortSignal.timeout(TRYON_TIMEOUT_MS),
  })
  if (!join.ok) throw fatalTryOnError(tryOnErrorMessage(await join.text()), 'busy')

  const stream = await fetch(`${space}/queue/data?session_hash=${session}`, {
    headers,
    signal: AbortSignal.timeout(TRYON_TIMEOUT_MS),
  })
  if (!stream.ok || !stream.body) throw fatalTryOnError(TRYON_BUSY, 'busy')

  const reader = stream.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let outputs = null
  let failure = null

  while (!outputs && !failure) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const blocks = buffer.split('\n\n')
    buffer = blocks.pop()

    for (const block of blocks) {
      const raw = /^data:\s*([\s\S]*)$/m.exec(block)?.[1]
      if (!raw) continue
      let message
      try {
        message = JSON.parse(raw)
      } catch {
        continue
      }

      if (message.msg === 'process_completed') {
        const output = message.output || {}
        if (output.error) failure = output.error
        else if (Array.isArray(output.data)) outputs = output.data
        else if (Array.isArray(message.data)) outputs = message.data
      } else if (message.msg === 'unexpected_error' || message.msg === 'close_stream') {
        if (!message.success) failure = message.message || TRYON_BUSY
      }
    }
  }

  if (failure) {
    console.warn(`[tryon] engine error: ${String(failure).slice(0, 300)}`)
    throw fatalTryOnError(tryOnErrorMessage(failure), String(failure))
  }
  if (!outputs) {
    console.warn('[tryon] stream ended without a result')
    throw new Error(TRYON_BUSY)
  }
  return outputs
}

const outputUrl = (space, file) => {
  if (typeof file === 'string') {
    if (file.startsWith('http')) return file
    return `${space}${file.startsWith('/') ? '' : '/'}${file}`
  }
  if (file?.url) return file.url
  if (file?.path) return `${space}/file=${file.path}`
  return null
}

async function fetchAsDataUrl(space, file) {
  const url = outputUrl(space, file)
  if (!url) return null
  const res = await fetch(url)
  if (!res.ok) return null
  const type = (res.headers.get('content-type') || 'image/webp').split(';')[0]
  const buffer = Buffer.from(await res.arrayBuffer())
  return `data:${type.startsWith('image/') ? type : 'image/webp'};base64,${buffer.toString('base64')}`
}

function gradioTryOn(env) {
  return {
    name: 'fashionmesh-gradio-tryon',
    configureServer(server) {
      server.middlewares.use('/api/tryon-gradio', async (req, res) => {
        if (req.method !== 'POST') { sendJson(res, 405, { error: 'POST only' }); return }

        try {
          const { person, garment } = await parseBody(req)
          const personBase64 = base64FromDataUrl(person)
          if (!personBase64) return sendJson(res, 400, { error: 'Upload a JPG or PNG photo first.' })
          if (!garment) return sendJson(res, 400, { error: 'Pick an outfit first.' })

          const token = hfToken(env)
          const [ext, garmentMime] = mimeFromUrl(garment)
          // The photo keeps its real type: sending a WebP or PNG as JPEG makes
          // the Spaces reject the image instead of running the try-on.
          const personMime =
            /^data:(image\/[a-z0-9.+-]+);base64,/i.exec(String(person || ''))?.[1] || 'image/jpeg'
          const personExt =
            personMime === 'image/png' ? 'png' : personMime === 'image/webp' ? 'webp' : 'jpg'
          const garmentBytes = await fetchImageBase64(garment)

          // Both images are decoded once, then uploaded once per engine. A
          // retry only re-runs the prediction instead of re-encoding the photo.
          const personBuffer = Buffer.from(personBase64, 'base64')
          const garmentBuffer = Buffer.from(garmentBytes, 'base64')

          // Kolors needs no key or GPU quota, so it goes first; IDM-VTON is the
          // better-looking fallback for anyone who added an HF token.
          const engines = [
            {
              id: 'kolors',
              space: KOLORS_SPACE,
              apiName: null,
              fnIndex: 2,
              attempts: 3,
              build: buildKolorsPayload,
            },
            {
              id: 'idm-vton',
              space: IDM_SPACE,
              apiName: SPACE_API,
              fnIndex: 2,
              attempts: 1,
              build: buildIdmPayload,
            },
          ]

          // Without a token IDM-VTON can only answer with a quota error, so it
          // is skipped instead of burning an attempt on a guaranteed failure.
          const usable = token ? engines : engines.filter((engine) => engine.id !== 'idm-vton')

          let lastError = null
          for (const engine of usable) {
            try {
              const [personFile, garmentFile] = await withRetry(
                () =>
                  Promise.all([
                    uploadToSpace(
                      engine.space,
                      personBuffer,
                      `person.${personExt}`,
                      personMime,
                      token
                    ),
                    uploadToSpace(
                      engine.space,
                      garmentBuffer,
                      `garment.${ext}`,
                      garmentMime,
                      token
                    ),
                  ]),
                engine.attempts
              )

              const fnIndex = await tryOnFnIndex(
                engine.space,
                engine.apiName,
                engine.fnIndex,
                token
              )
              const outputs = await withRetry(
                () => queuePredict(engine.space, fnIndex, engine.build(personFile, garmentFile), token),
                engine.attempts
              )
              const image = await withRetry(async () => {
                const result = await fetchAsDataUrl(engine.space, outputs[0])
                if (!result) throw new Error(TRYON_BUSY)
                return result
              }, engine.attempts)

              return sendJson(res, 200, { status: 'done', image, engine: engine.id })
            } catch (err) {
              lastError = err
              console.warn(`[tryon] ${engine.id} failed: ${err?.message || err}`)
            }
          }

          throw lastError
        } catch (err) {
          if (err?.name === 'TimeoutError') return sendJson(res, 504, { error: TRYON_BUSY })
          sendJson(res, 502, { error: err?.message || TRYON_BUSY })
        }
      })
    },
  }
}

/* ------------------------------------------------------------------ *
 * Text AI routes — Meera chat, outfit stories and price intelligence.
 * These call Groq (OpenAI-compatible) and read GROQ_API_KEY from .env on
 * the server; the key is never shipped to the browser bundle.
 * ------------------------------------------------------------------ */
const TEXT_MODEL = 'llama-3.3-70b-versatile'
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MISSING_KEY = 'Add GROQ_API_KEY to .env (in the project root), then restart the dev server.'

const groqKey = (env) => env.GROQ_API_KEY || process.env.GROQ_API_KEY

const sendJson = (res, status, payload) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

const parseBody = async (req) => JSON.parse((await readBody(req)) || '{}')

const asText = (value, fallback = '') =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback

const inr = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`

// Gemini-style turns ({role, parts:[{text}]}) are flattened into OpenAI-style
// {role, content} messages so the route handlers stay unchanged.
const toGroqMessages = (contents) =>
  contents.map((turn) => ({
    role: turn.role === 'model' ? 'assistant' : turn.role,
    content: (turn.parts || []).map((part) => part?.text || '').join(''),
  }))

async function callGroq(env, { system, contents, temperature = 0.7, json = false }) {
  const messages = toGroqMessages(contents)
  if (system) messages.unshift({ role: 'system', content: system })

  const body = { model: TEXT_MODEL, messages, max_tokens: 1024, temperature }
  if (json) body.response_format = { type: 'json_object' }

  const apiRes = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${groqKey(env)}`,
    },
    body: JSON.stringify(body),
  })

  const data = await apiRes.json().catch(() => null)
  if (!apiRes.ok) {
    throw new Error(data?.error?.message || `Groq returned ${apiRes.status}.`)
  }

  const text = (data?.choices?.[0]?.message?.content || '').trim()
  if (!text) throw new Error('Groq returned an empty reply.')
  return text
}

function aiApi(env) {
  return {
    name: 'fashionmesh-ai-api',
    configureServer(server) {
      const route = (path, handler) => {
        server.middlewares.use(path, async (req, res) => {
          if (req.method !== 'POST') return sendJson(res, 405, { error: 'Use POST.' })
          if (!groqKey(env)) return sendJson(res, 503, { error: MISSING_KEY })
          try {
            await handler(req, res)
          } catch (err) {
            sendJson(res, 502, { error: err?.message || 'The AI service is unavailable right now.' })
          }
        })
      }

      // Meera's chat is rule-based in the browser (src/lib/meera.js) — no route.

      // 1 — a two-sentence, Indian-context outfit story per product.
      route('/api/outfit-story', async (req, res) => {
        const { productName, category, occasion, price } = await parseBody(req)
        const name = asText(productName)
        if (!name) return sendJson(res, 400, { error: 'productName is required.' })

        const prompt = `You are a fashion copywriter for FashionMesh, India's premium fashion aggregator. Write a 2-sentence outfit story for: ${name}. Category: ${asText(category, 'Fashion')}. Occasion: ${asText(occasion, 'Everyday')}. Price: ${inr(price)}. Make it aspirational, vivid and Indian-context aware. Mention one styling tip. Maximum 40 words total.`

        const story = await callGroq(env, {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
        })
        sendJson(res, 200, { story })
      })

      // 3 — three-point buying analysis of the platform price table.
      route('/api/price-intel', async (req, res) => {
        const { productName, prices } = await parseBody(req)
        const name = asText(productName)
        const rows = Array.isArray(prices) ? prices.filter((p) => p && p.platform) : []
        if (!name || rows.length === 0) {
          return sendJson(res, 400, { error: 'productName and prices are required.' })
        }

        const priceLines = rows
          .map(
            (p) =>
              `- ${p.platform}: ${inr(p.price)}, ${p.rating ? `${p.rating}★ rating` : 'rating not published'}, delivery ${p.delivery || 'unknown'}`
          )
          .join('\n')

        const prompt = `You are a smart shopping assistant for FashionMesh. Analyze these prices for ${name}:\n${priceLines}\n\nGive a 3-point analysis: 1) Is the current lowest price a good deal or should the user wait for a sale? 2) Which platform offers the best overall value considering price, rating AND delivery speed? 3) One insider shopping tip for this type of product in India. Keep each point to one sentence. Use ₹ symbol. Be confident and direct.\n\nReply as JSON only, in this exact shape: {"deal": "...", "value": "...", "tip": "..."}`

        const raw = await callGroq(env, {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          json: true,
        })

        let parsed = null
        try {
          parsed = JSON.parse(raw)
        } catch {
          parsed = null
        }

        const sentences = raw
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter(Boolean)

        const points = [
          { icon: '💰', text: asText(parsed?.deal, sentences[0]) },
          { icon: '⭐', text: asText(parsed?.value, sentences[1]) },
          { icon: '💡', text: asText(parsed?.tip, sentences[2]) },
        ].filter((point) => point.text)

        if (points.length === 0) {
          return sendJson(res, 502, { error: 'The AI did not return an analysis. Try again.' })
        }
        sendJson(res, 200, { points })
      })
    },
  }
}

// ---------------------------------------------------------------------------
// Live storefront catalogue
// Every shop below publishes its own catalogue over Shopify's public JSON
// endpoints, so titles, prices, images and product URLs are the stores' own
// data. Items are grouped by garment type ("Shirt", "Saree", "Dress"…), and a
// group is only shown when at least three real stores stock that kind of piece,
// so every card compares 3+ live listings. Nothing is generated.
const LIVE_SHOPS = [
  { name: 'Suta', origin: 'https://www.suta.in', genders: ['women'] },
  { name: 'Okhai', origin: 'https://www.okhai.org', genders: ['women'] },
  { name: 'Libas', origin: 'https://www.libas.in', genders: ['women'] },
  { name: 'Rustorange', origin: 'https://www.rustorange.com', genders: ['women'] },
  { name: 'The Label Life', origin: 'https://www.thelabellife.com', genders: ['women'] },
  { name: 'FabIndia', origin: 'https://www.fabindia.com', genders: ['women', 'men', 'kids'] },
  { name: 'W', origin: 'https://www.wforwoman.com', genders: ['women'] },
  { name: 'Only', origin: 'https://www.only.in', genders: ['women'] },
  { name: 'Peachmode', origin: 'https://www.peachmode.com', genders: ['women'] },
  { name: 'Aachho', origin: 'https://www.aachho.com', genders: ['women', 'men'] },
  { name: 'Nicobar', origin: 'https://www.nicobar.com', genders: ['women', 'men'] },
  { name: 'The Indian Ethnic Co', origin: 'https://www.theindianethnicco.com', genders: ['women', 'men'] },
  { name: 'Turm', origin: 'https://www.turmswear.com', genders: ['men'] },
  { name: 'Veirdo', origin: 'https://www.veirdo.in', genders: ['men'] },
  { name: 'Rare Rabbit', origin: 'https://www.thehouseofrare.com', genders: ['men'] },
  { name: 'Andamen', origin: 'https://www.andamen.com', genders: ['men'] },
  { name: 'Blackberrys', origin: 'https://www.blackberrys.com', genders: ['men'] },
  { name: 'Jack & Jones', origin: 'https://www.jackjones.in', genders: ['men'] },
  { name: 'The Bear House', origin: 'https://www.thebearhouse.com', genders: ['men'] },
  { name: 'Wrogn', origin: 'https://www.wrogn.com', genders: ['men'] },
  { name: 'Tistabene', origin: 'https://www.tistabene.com', genders: ['men'] },
  { name: 'Off Duty', origin: 'https://www.offduty.in', genders: ['men'] },
  { name: 'Killer Jeans', origin: 'https://www.killerjeans.com', genders: ['men', 'women'] },
  { name: 'Urban Monkey', origin: 'https://www.urbanmonkey.com', genders: ['men', 'women'] },
  { name: 'The Beach Company', origin: 'https://www.thebeachcompany.in', genders: ['men', 'women'] },
  { name: 'Levi\u2019s', origin: 'https://www.levi.in', genders: ['men', 'women'] },
  { name: 'Nobero', origin: 'https://www.nobero.com', genders: ['men', 'women'] },
  { name: 'Mini Klub', origin: 'https://www.miniklub.in', genders: ['kids'] },
  { name: 'SuperBottoms', origin: 'https://www.superbottoms.com', genders: ['kids'] },
  { name: 'Babyhug', origin: 'https://www.babyhug.in', genders: ['kids'] },
  { name: 'Fayon Kids', origin: 'https://www.fayonkids.com', genders: ['kids'] },
  { name: 'Tinytales', origin: 'https://www.tinytales.in', genders: ['kids'] },
]

const MIN_STORES = 3
// Each garment type stocked by three or more shops produces this many cards:
// the cheapest option per shop, then the second cheapest, then the third.
const MAX_VARIANTS = 3
// Every section is filled to this many cards (live first, demo listings after).
const TARGET_PER_GENDER = 30

const KIDS_WORDS = /\b(kids?|kidswear|children|child|baby|infant|toddler|boys?|girls?)\b/i
const MEN_WORDS = /\b(men|men's|mens|male|gents)\b/i
const WOMEN_WORDS = /\b(women|women's|womens|female|ladies|lady)\b/i

const TYPE_RULES = [
  ['Saree', /\b(sarees?|saris?)\b/i],
  ['Lehenga', /\b(lehengas?|lehngas?)\b/i],
  ['Kurta', /\b(kurtas?|kurtis?)\b/i],
  ['Co-ord', /\b(co-?ords?|co ord sets?)\b/i],
  ['Dress', /\b(dresses|dress|gowns?)\b/i],
  ['T-shirt', /\b(t-?shirts?|tees?)\b/i],
  ['Shirt', /\b(shirts?)\b/i],
  ['Top', /\b(tops?|blouses?)\b/i],
  ['Jeans', /\b(jeans|denim)\b/i],
  ['Trousers', /\b(trousers?|pants|chinos?|palazzo)\b/i],
  ['Joggers', /\b(joggers?|track ?pants|sweatpants)\b/i],
  ['Shorts', /\bshorts\b/i],
  ['Jacket', /\b(jackets?|blazers?|coats?)\b/i],
  ['Skirt', /\b(skirts?)\b/i],
  ['Frock', /\b(frocks?)\b/i],
  ['Hoodie', /\b(hoodies?|sweatshirts?)\b/i],
]

const ETHNIC_TYPES = new Set(['Saree', 'Lehenga', 'Kurta'])

// Stores sell more than clothes: nappies, bottles, gadgets and plants would
// otherwise match a garment word in their title (a pack of "Top Sheets" is not
// a top). Anything matching this list is never a fashion listing.
const NON_APPAREL =
  /\b(diapers?|nappy|nappies|liners?|inserts?|wipes?|sheets?|pillows?|blankets?|towels?|bibs?|bottles?|toys?|books?|socks?|shoes?|sandals?|slippers?|flip ?flops?|bags?|wallets?|belts?|caps?|hats?|mats?|curtains?|bedding|mattress|strollers?|prams?|swaddle|napkins?|creams?|lotions?|shampoos?|soaps?|perfumes?|speakers?|cameras?|phones?|chargers?|plants?|seeds?|food|malt|powders?|mugs?|kitchen|lamps?)\b/i

// A silk set at ₹89 is a store quoting US dollars, so prices outside this band
// are dropped rather than shown as an Indian rupee bargain.
const MIN_PRICE = 199
const MAX_PRICE = 60000
const GENDER_LABEL = { women: 'Women', men: 'Men', kids: 'Kids' }
const LIVE_OCCASION = { Ethnic: 'Festive', Western: 'Casual' }

const itemText = (item) =>
  [item.title, item.product_type, Array.isArray(item.tags) ? item.tags.join(' ') : item.tags]
    .filter(Boolean)
    .join(' ')

// Gender is decided per item, never per store, so a men's shirt can't leak into
// the women's grid. When the copy names no gender, only single-gender shops are
// trusted to say what they sell.
const detectGender = (item, shop) => {
  const text = itemText(item)
  if (KIDS_WORDS.test(text)) return 'kids'
  if (MEN_WORDS.test(text)) return 'men'
  if (WOMEN_WORDS.test(text)) return 'women'
  return shop.genders.length === 1 ? shop.genders[0] : null
}

// The title decides the type: a store's own "Shirts" tag is often broad enough
// to cover camisoles and tunics, which would put the wrong pieces in a row.
const detectType = (item) => {
  const text = item.title || ''
  for (const [label, pattern] of TYPE_RULES) {
    if (pattern.test(text)) return label
  }
  return null
}

const shopProductUrl = (shop, raw) => {
  const path =
    typeof raw.url === 'string' && raw.url.startsWith('/products')
      ? raw.url
      : `/products/${raw.handle || ''}`
  return `${shop.origin}${path.split('?')[0]}`
}

const shopImage = (raw) => {
  const candidates = [raw.image, raw.featured_image, raw.images?.[0], raw.variants?.[0]?.featured_image]
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.startsWith('http')) return candidate
    if (typeof candidate === 'string' && candidate.startsWith('//')) return `https:${candidate}`
    if (candidate && typeof candidate === 'object') {
      if (typeof candidate.src === 'string') return candidate.src
      if (typeof candidate.url === 'string') return candidate.url
    }
  }
  return ''
}

const toLiveItem = (shop, raw) => {
  const title = raw?.title
  const price = Math.round(Number(raw?.variants?.[0]?.price ?? 0))
  const image = shopImage(raw)
  const type = detectType(raw)
  const gender = detectGender(raw, shop)

  if (!title || !image || !price || !type || !gender) return null
  if (price < MIN_PRICE || price > MAX_PRICE) return null
  if (NON_APPAREL.test(title)) return null
  if (Array.isArray(raw.variants) && raw.variants.every((variant) => variant.available === false)) return null

  const compareAt = Math.round(Number(raw.compare_at_price_max || 0))
  const category = ETHNIC_TYPES.has(type) ? 'Ethnic' : 'Western'

  return {
    shop: shop.name,
    title,
    price,
    image,
    url: shopProductUrl(shop, raw),
    gender,
    type,
    category,
    compareAt: compareAt > price ? compareAt : null,
  }
}

/* ------------------------------------------------------------------ *
 * Demo listings
 * A shopper should never see a half-empty section, so when the live shops
 * do not stock 30 comparable styles the rest of the grid is filled with
 * clearly-labelled demo listings. They carry sample prices, never pretend
 * to be a real store and never link out — tapping one opens the in-app
 * comparison instead.
 * ------------------------------------------------------------------ */
const DEMO_STORES = ['Demo Bazaar', 'Demo Atelier', 'Demo Weaves']
const DEMO_PRICE_STEPS = [1, 1.14, 1.31]
const DEMO_DELIVERY = ['Ships in 3\u20135 days', 'Ships in 4\u20136 days', 'Ships in 2\u20134 days']
const DEMO_FALLBACK_IMAGE = 'https://picsum.photos/seed/fashionmesh-demo/600/800'

// [garment type, listing title, base sample price, category]
const DEMO_LOOKS = {
  women: [
    ['Kurta', 'Handloom Cotton Straight Kurta', 1499, 'Ethnic'],
    ['Kurta', 'Chikankari Angrakha Kurta', 2199, 'Ethnic'],
    ['Saree', 'Kanjivaram Soft Silk Saree', 4899, 'Ethnic'],
    ['Saree', 'Handwoven Linen Saree', 2799, 'Ethnic'],
    ['Lehenga', 'Georgette Sequin Lehenga Set', 7499, 'Ethnic'],
    ['Dress', 'Floral Midi Wrap Dress', 1899, 'Western'],
    ['Dress', 'Linen Shirt Dress', 2299, 'Western'],
    ['Top', 'Puff-Sleeve Cotton Blouse', 999, 'Western'],
    ['Co-ord', 'Printed Cotton Co-ord Set', 2699, 'Western'],
    ['Trousers', 'High-Rise Wide Leg Trousers', 1599, 'Western'],
    ['Jeans', 'Mid-Rise Straight Jeans', 1999, 'Western'],
    ['Skirt', 'Pleated Midi Skirt', 1299, 'Western'],
    ['Jacket', 'Quilted Cropped Jacket', 2799, 'Western'],
    ['T-shirt', 'Basic Cotton T-shirt', 999, 'Western'],
    ['Shorts', 'Denim Shorts', 1199, 'Western'],
    ['Joggers', 'French Terry Joggers', 1399, 'Western'],
    ['Jacket', 'Oversized Denim Jacket', 2599, 'Western'],
    ['Co-ord', 'Satin Co-ord Set', 3299, 'Fusion'],
  ],
  men: [
    ['Shirt', 'Oxford Cotton Casual Shirt', 1299, 'Western'],
    ['Shirt', 'Linen Blend Half-Sleeve Shirt', 1499, 'Western'],
    ['Shirt', 'Checked Flannel Shirt', 1599, 'Western'],
    ['T-shirt', 'Heavy Cotton Crew T-shirt', 799, 'Western'],
    ['T-shirt', 'Oversized Graphic Tee', 899, 'Western'],
    ['Kurta', 'Cotton Chikankari Kurta', 1799, 'Ethnic'],
    ['Kurta', 'Silk Blend Festive Kurta Set', 2999, 'Ethnic'],
    ['Kurta', 'Linen Short Kurta', 1599, 'Ethnic'],
    ['Trousers', 'Slim Fit Chino Trousers', 1699, 'Western'],
    ['Trousers', 'Pleated Formal Trousers', 1899, 'Western'],
    ['Jeans', 'Stretch Slim Jeans', 1899, 'Western'],
    ['Jacket', 'Bomber Jacket', 2499, 'Western'],
    ['Jacket', 'Denim Trucker Jacket', 2899, 'Western'],
    ['Hoodie', 'Fleece Pullover Hoodie', 1599, 'Western'],
    ['Hoodie', 'Zip-Through Hoodie', 1799, 'Western'],
    ['Co-ord', 'Linen Co-ord Set', 2899, 'Fusion'],
    ['Joggers', 'Cotton Track Joggers', 1099, 'Western'],
    ['Shorts', 'Cotton Chino Shorts', 999, 'Western'],
  ],
  kids: [
    ['Top', 'Cotton Printed Top', 599, 'Western'],
    ['T-shirt', 'Dino Print T-shirt', 499, 'Western'],
    ['Frock', 'Floral Cotton Frock', 899, 'Western'],
    ['Dress', 'Cotton A-Line Dress', 899, 'Western'],
    ['Kurta', 'Festive Kurta Pyjama Set', 1299, 'Ethnic'],
    ['Kurta', 'Cotton Straight Kurta', 799, 'Ethnic'],
    ['Shirt', 'Checked Cotton Shirt', 699, 'Western'],
    ['Jeans', 'Kids Stretch Jeans', 999, 'Western'],
    ['Trousers', 'Cotton Pull-On Trousers', 699, 'Western'],
    ['Joggers', 'Fleece Joggers', 749, 'Western'],
    ['Shorts', 'Denim Shorts', 649, 'Western'],
    ['Shorts', 'Cotton Play Shorts', 499, 'Western'],
    ['Jacket', 'Puffer Jacket', 1499, 'Western'],
    ['Jacket', 'Denim Jacket', 1199, 'Western'],
    ['Hoodie', 'Hooded Sweatshirt', 799, 'Western'],
    ['Hoodie', 'Printed Hoodie', 899, 'Western'],
    ['Co-ord', 'Cotton Co-ord Set', 899, 'Western'],
    ['Skirt', 'Tutu Skirt', 699, 'Western'],
    ['Top', 'Ruffle Sleeve Cotton Top', 599, 'Western'],
    ['Dress', 'Polka Dot Party Dress', 1099, 'Western'],
    ['Trousers', 'Corduroy Pull-On Trousers', 799, 'Western'],
    ['T-shirt', 'Striped Cotton T-shirt', 549, 'Western'],
    ['Kurta', 'Block Print Kurta Set', 999, 'Ethnic'],
    ['Lehenga', 'Festive Lehenga Choli Set', 2499, 'Ethnic'],
    ['Shirt', 'Linen Party Shirt', 749, 'Western'],
    ['Jeans', 'Slim Fit Denim Jeans', 1099, 'Western'],
    ['Shorts', 'Cotton Cargo Shorts', 599, 'Western'],
    ['Frock', 'Smocked Cotton Frock', 949, 'Western'],
  ],
}

const demoItems = (gender, have, limit, pool, taken = []) => {
  const target = Math.min(limit, TARGET_PER_GENDER)
  const need = target - have
  if (need <= 0) return []

  // Demo cards borrow a real garment photo of the same type from the live pool
  // so the mockup looks like fashion rather than a grey box — but each card
  // gets its own photo. The same picture must never appear twice under two
  // names and two prices, which made it look like one product had two tags.
  const usedImages = new Set(taken.flatMap((item) => item.images || [item.image]))
  const imagesByType = new Map()
  pool.forEach((item) => {
    if (!item.image) return
    if (!imagesByType.has(item.type)) imagesByType.set(item.type, [])
    imagesByType.get(item.type).push(item.image)
  })

  const takeImage = (type, seed) => {
    const sameType = (imagesByType.get(type) || []).find((src) => !usedImages.has(src))
    if (sameType) {
      usedImages.add(sameType)
      return sameType
    }
    const anyType = pool.find((item) => item.image && !usedImages.has(item.image))
    if (anyType) {
      usedImages.add(anyType.image)
      return anyType.image
    }
    const unique = `https://picsum.photos/seed/fashionmesh-${seed}/600/800`
    usedImages.add(unique)
    return unique
  }

  return (DEMO_LOOKS[gender] || []).slice(0, need).map((look, index) => {
    const [type, title, base, category] = look
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const image = takeImage(type, `${gender}-${index + 1}-${slug}`)
    const offers = DEMO_STORES.map((shop, position) => ({
      store: shop,
      price: Math.round((base * DEMO_PRICE_STEPS[position]) / 10) * 10 - 1,
      url: '',
      title: `${title} (sample listing)`,
      image,
      delivery: DEMO_DELIVERY[position],
      rating: null,
    })).sort((a, b) => a.price - b.price)

    const best = offers[0]
    return {
      id: `demo-${gender}-${slug}-${index + 1}`,
      name: title,
      groupLabel: type,
      brand: 'Demo listing \u00b7 sample price',
      seller: DEMO_STORES.join(' \u00b7 '),
      store: best.store,
      description: '',
      gender,
      category,
      occasion: LIVE_OCCASION[category] || 'Casual',
      popularity: 40,
      rating: null,
      image,
      images: [image],
      basePrice: best.price,
      compareAt: null,
      buyUrl: '',
      live: false,
      demo: true,
      stores: DEMO_STORES,
      priceRange: [best.price, offers[offers.length - 1].price],
      offers: Object.fromEntries(offers.map((offer) => [offer.store, offer])),
    }
  })
}

const SHOP_CACHE_MS = 10 * 60 * 1000
const catalogueCache = new Map()

const shopCatalogue = async (shop) => {
  const cached = catalogueCache.get(shop.name)
  if (cached && Date.now() - cached.at < SHOP_CACHE_MS) return cached.items

  const items = []
  for (const page of [1, 2]) {
    try {
      const res = await fetch(`${shop.origin}/products.json?limit=250&page=${page}`, {
        headers: {
          'user-agent': 'Mozilla/5.0 (compatible; FashionMesh/1.0)',
          accept: 'application/json',
        },
        signal: AbortSignal.timeout(12000),
      })
      if (!res.ok) break
      const data = await res.json()
      const products = Array.isArray(data?.products) ? data.products : []
      products.forEach((raw) => {
        const item = toLiveItem(shop, raw)
        if (item) items.push(item)
      })
      if (products.length < 250) break
    } catch {
      break
    }
  }

  catalogueCache.set(shop.name, { at: Date.now(), items })
  return items
}

const groupCache = new Map()

async function liveCatalog({ gender = 'women', limit = 30 }) {
  const cleanGender = ['women', 'men', 'kids'].includes(gender) ? gender : 'women'
  const key = `${cleanGender}|${limit}`
  const cached = groupCache.get(key)
  if (cached && Date.now() - cached.at < SHOP_CACHE_MS) return cached.value

  const shops = LIVE_SHOPS.filter((shop) => shop.genders.includes(cleanGender))
  const lists = await Promise.all(shops.map((shop) => shopCatalogue(shop)))
  const pool = lists.flat().filter((item) => item.gender === cleanGender)

  // Listings are bucketed by garment type, cheapest first inside each store.
  const byType = new Map()
  pool.forEach((item) => {
    if (!byType.has(item.type)) byType.set(item.type, new Map())
    const byStore = byType.get(item.type)
    const list = byStore.get(item.shop) || []
    list.push(item)
    byStore.set(item.shop, list)
  })

  const products = []
  for (const [type, byStore] of byType) {
    if (byStore.size < MIN_STORES) continue
    const perStore = [...byStore.values()].map((items) =>
      [...items].sort((a, b) => a.price - b.price)
    )

    // Each variant takes one piece per shop, so a card still compares 3+ real
    // stores while the section shows several options per garment type.
    for (let variant = 0; variant < MAX_VARIANTS; variant += 1) {
      const offersList = perStore
        .map((items) => items[variant])
        .filter(Boolean)
        .sort((a, b) => a.price - b.price)
      if (offersList.length < MIN_STORES) break

      const best = offersList[0]
      const slug = type.toLowerCase().replace(/[^a-z0-9]+/g, '-')

      products.push({
      id: `cmp-${cleanGender}-${slug}-${variant + 1}`,
      name: best.title || `${type} · ${GENDER_LABEL[cleanGender]}`,
      groupLabel: type,
      brand: `${offersList.length} stores compared`,
      seller: offersList.map((offer) => offer.shop).join(' · '),
      store: best.shop,
      description: '',
      gender: cleanGender,
      category: best.category,
      occasion: LIVE_OCCASION[best.category] || 'Casual',
      popularity: 60 + offersList.length,
      // The shops do not publish star ratings in this feed, so none is invented.
      rating: null,
      image: best.image,
      images: [best.image],
      basePrice: best.price,
      compareAt: best.compareAt,
      buyUrl: best.url,
      live: true,
      stores: offersList.map((offer) => offer.shop),
      priceRange: [best.price, offersList[offersList.length - 1].price],
      offers: Object.fromEntries(
        offersList.map((offer) => [
          offer.shop,
          {
            price: offer.price,
            url: offer.url,
            store: offer.shop,
            title: offer.title,
            image: offer.image,
            delivery: 'Ships from store',
            rating: null,
          },
        ])
      ),
      })
    }
  }

  products.sort((a, b) => b.stores.length - a.stores.length || a.basePrice - b.basePrice)

  // Demo listings top the section up to 30 cards, always after the live ones.
  const demo = demoItems(cleanGender, products.length, limit, pool, products)
  const all = [...products, ...demo]

  const value = {
    products: all.slice(0, limit),
    gender: cleanGender,
    stores: shops.map((shop) => shop.name),
    compared: products.length,
    demo: demo.length,
    fetchedAt: Date.now(),
  }
  groupCache.set(key, { at: Date.now(), value })
  return value
}

function liveShops() {
  return {
    name: 'fashionmesh-live-shops',
    configureServer(server) {
      server.middlewares.use('/api/live-products', async (req, res) => {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'Use GET.' })
        const url = new URL(req.url, 'http://localhost')
        try {
          const payload = await liveCatalog({
            gender: url.searchParams.get('gender') || 'women',
            limit: Math.min(Number(url.searchParams.get('limit')) || 30, 60),
          })
          sendJson(res, 200, payload)
        } catch (err) {
          sendJson(res, 502, { error: err?.message || 'The live shops could not be reached.' })
        }
      })
    },
  }
}
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tryOnApi(loadEnv(mode, process.cwd(), '')),
    gradioTryOn(loadEnv(mode, process.cwd(), '')),
    aiApi(loadEnv(mode, process.cwd(), '')),
    liveShops(),
  ],
  server: {
    port: 5173,
  },
}))
