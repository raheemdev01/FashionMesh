import { ALL_PRODUCTS, bestOffer } from '../data/products.js'
import { parseQuery } from './search.js'

// Meera runs entirely in the browser: no API key, no network, no failure state.
// Every reply is built from the mock catalogue in src/data/products.js.

const priceOf = (product) => bestOffer(product)[1].price
const inr = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`
const byPopularity = (a, b) => b.popularity - a.popularity || priceOf(a) - priceOf(b)
const byPrice = (a, b) => priceOf(a) - priceOf(b)

const GREETING_RE =
  /^(?:hi+|hey+|hello+|namaste|namaskar|yo|hola|salaam|good (?:morning|afternoon|evening))\b/i
const THANKS_RE = /\b(thanks?|thank you|shukriya|dhanyawad|thx)\b/i
const COMPARE_RE =
  /\b(compare|comparison|which (?:site|app|platform|store)|price drop|kahan sasta)\b/i
const DEALS_RE = /\b(deals?|sale|discount|offer|bargain|cheap(?:er|est)?|sasta|best price)\b/i
const TRYON_RE = /\b(try ?on|tryon|virtual|fitting room|see it on me|on me)\b/i
const LOCAL_RE =
  /\b(local|boutique|small (?:store|shop|seller|business)|artisan|handloom|karigar|weaver)s?\b/i
const LOCAL_SELLER_RE =
  /\b(house|weaves|weave|boutique|collective|atelier|threads|lab|studio|tailors|co\.)\b/i

// [label used in copy + query, words the shopper types, words in product names]
const COLORS = [
  ['red', /\b(red|scarlet|crimson|maroon|ruby|coral)\b/i, /\b(red|scarlet|crimson|maroon|coral)\b/i],
  ['pink', /\b(pink|rose|blush|fuchsia|magenta|rani)\b/i, /\b(pink|rose|blush|fuchsia|magenta|rosewater)\b/i],
  ['blue', /\b(blue|navy|indigo|cobalt|teal|sky)\b/i, /\b(blue|navy|indigo|cobalt|teal)\b/i],
  ['white', /\b(white|ivory|cream|off-?white)\b/i, /\b(white|ivory)\b/i],
  ['green', /\b(green|emerald|sage|mint|olive)\b/i, /\b(green|emerald|sage|mint|olive)\b/i],
  ['gold', /\b(gold|golden|mustard|marigold|yellow)\b/i, /\b(gold|zardozi|mustard|marigold)\b/i],
  ['black', /\b(black|charcoal|noir)\b/i, /\b(black|charcoal)\b/i],
  ['purple', /\b(purple|violet|lavender|lilac)\b/i, /\b(purple|violet|lavender)\b/i],
]

const OCCASION_LINE = {
  Wedding: 'Shaadi season ke liye',
  Festive: 'Festive season ke liye',
  Party: 'Party night ke liye',
  Office: 'Office days ke liye',
  Casual: 'Everyday wear ke liye',
}

const GENDER_LINE = {
  men: 'men ke liye',
  women: 'women ke liye',
  kids: 'little ones ke liye',
}

const FOLLOW_UPS = [
  'Ethnic chahiye ya western?',
  'Iske saath accessories bhi dekh lein? 👜',
  'Kaunsa colour sabse zyada pasand hai? 🎨',
  'Isse sasta option bhi dikhaun? 💰',
  'Function din ka hai ya evening ka? ✨',
]

const FALLBACK = {
  text: 'Main aapki personal stylist hoon — occasion (wedding, festive, party, office, college) aur budget (jaise "under ₹2000") bata dijiye, main 3 exact picks nikaal deti hoon, price comparison ke saath. 💫\n\nYa seedha poochh lijiye: "wedding ke liye red saree under 5000" 😊',
}

const fit = (product, { occasion, budget, style, color }) =>
  (!style || style.match.test(product.name)) &&
  (!color || color.match.test(product.name)) &&
  (!occasion || product.occasion === occasion) &&
  (!budget || priceOf(product) <= budget)

const pickProducts = ({ gender, base = ALL_PRODUCTS, ...facets }) => {
  const pool = gender ? base.filter((p) => p.gender === gender) : base.slice()
  const withinBudget = (p) => !facets.budget || priceOf(p) <= facets.budget

  // Strict filters first, then progressively softer ones — but never past the
  // budget the shopper actually gave.
  const attempts = [
    (p) => fit(p, facets),
    (p) => fit(p, { ...facets, color: null }),
    (p) => fit(p, { ...facets, color: null, style: null }),
    (p) => fit(p, { ...facets, occasion: null, color: null, style: null }),
  ]

  // A narrow ask like "red lehenga" may match only one product — top the reply
  // back up to three picks instead of showing a lonely card.
  const addMore = (list, test) => {
    if (list.length >= 3) return list
    const seen = new Set(list.map((p) => p.id))
    return [
      ...list,
      ...pool
        .filter((p) => !seen.has(p.id) && withinBudget(p) && test(p))
        .sort(byPopularity)
        .slice(0, 3 - list.length),
    ]
  }

  for (const test of attempts) {
    const rows = pool.filter((p) => withinBudget(p) && test(p))
    if (rows.length === 0) continue

    let picked = rows.sort(byPopularity).slice(0, 3)
    picked = addMore(picked, (p) => !facets.style || facets.style.match.test(p.name))
    picked = addMore(picked, (p) => !facets.occasion || p.occasion === facets.occasion)
    picked = addMore(picked, () => true)
    return picked
  }

  // Nothing in budget at all: show the three cheapest rather than nothing.
  return pool.sort(byPrice).slice(0, 3)
}

const discoverCta = ({ color, style, occasion, gender, budget }) => {
  const query = [
    color?.label,
    style?.label,
    occasion?.toLowerCase(),
    gender,
    budget ? `under ${budget}` : '',
  ]
    .filter(Boolean)
    .join(' ')

  return {
    label: 'View in Discover',
    to: query ? `/discover?q=${encodeURIComponent(query)}` : '/discover',
  }
}

const productReply = (raw, facets, { missingStyle = '' } = {}) => {
  const picks = pickProducts(facets)
  if (picks.length === 0) return null

  const followUp = FOLLOW_UPS[raw.length % FOLLOW_UPS.length]
  const lines = []

  if (missingStyle) {
    lines.push(`"${missingStyle}" abhi catalogue me nahi hai 😅 Par yeh picks ekdum paas hain:`)
  } else {
    const lead = facets.occasion
      ? OCCASION_LINE[facets.occasion]
      : facets.gender
        ? GENDER_LINE[facets.gender]
        : 'Aapke liye'
    const who = facets.occasion && facets.gender ? ` — ${GENDER_LINE[facets.gender]}` : ''
    const tone =
      facets.color && picks.every((p) => facets.color.match.test(p.name))
        ? `${facets.color.label} tone `
        : ''
    lines.push(
      `${lead}${who}, yeh ${picks.length} ${tone}${picks.length === 1 ? 'pick ekdum sahi rahega' : 'picks ekdum sahi rahenge'} 💫`
    )
  }

  if (facets.budget) {
    const inBudget = picks.every((p) => priceOf(p) <= facets.budget)
    lines.push(
      inBudget
        ? `Sab ${inr(facets.budget)} ke andar hain — ek bhi budget se bahar nahi 🎯`
        : `${inr(facets.budget)} ke andar kuch nahi mila, so sabse sasta options yeh hain 💡`
    )
  }

  lines.push(followUp)

  return {
    text: lines.join('\n\n'),
    products: picks,
    cta: discoverCta(facets),
  }
}

export function meeraReply(rawInput) {
  const raw = String(rawInput || '').trim()
  if (!raw) return FALLBACK

  const parsed = parseQuery(raw)
  const colorRule = COLORS.find(([, words]) => words.test(raw))

  // No gender named? Show women's picks, the same default the rest of the app uses.
  let gender = parsed.gender || 'women'
  // "sherwani" has no women's version — let the style decide when women's is empty.
  if (!parsed.gender && parsed.style) {
    const foundForWomen = ALL_PRODUCTS.some(
      (p) => p.gender === 'women' && parsed.style.match.test(p.name)
    )
    if (!foundForWomen) gender = null
  }

  const facets = {
    gender,
    occasion: parsed.occasion,
    budget: parsed.budget,
    style: parsed.style,
    color: colorRule ? { label: colorRule[0], match: colorRule[2] } : null,
  }

  // 1 — greeting (only when it is the whole message)
  if (raw.split(/\s+/).length <= 4 && GREETING_RE.test(raw)) {
    return {
      text: 'Namaste! 🙏 Meera here — your stylist at FashionMesh. Ekdum ready to find something that fits the occasion and the budget, dono.\n\nAaj kis occasion ke liye dekh rahe hain — wedding, festive, party, office ya everyday? Aur budget roughly kitna?',
    }
  }

  // 2 — thanks
  if (THANKS_RE.test(raw) && raw.split(/\s+/).length <= 6) {
    return {
      text: 'Anytime! 💛 Jo pasand aaye use wishlist me save kar lijiye — Compare page pe sabse kam price kahan hai, woh bhi dikh jayega.\n\nKuch aur dekhna hai?',
      cta: { label: 'Browse Discover', to: '/discover' },
    }
  }

  // 3 — price comparison feature
  if (COMPARE_RE.test(raw)) {
    const [pick] = ALL_PRODUCTS.filter((p) => !gender || p.gender === gender)
      .sort(byPopularity)
      .slice(0, 1)
    return {
      text: 'Price compare karna FashionMesh ka favourite part hai 💛 Har product pe "Compare Prices" tap kijiye — Myntra, Ajio, Nykaa aur Amazon ke rates ek hi screen pe dikhte hain, aur sabse sasta gold me highlight hota hai.\n\nYeh raha ek popular pick, compare karke dekh lijiye:',
      products: pick ? [pick] : [],
      cta: pick
        ? { label: 'Compare prices', to: `/compare/${pick.id}` }
        : { label: 'View in Discover', to: '/discover' },
    }
  }

  // 4 — bargains: cheapest good-value picks for whatever they asked about
  if (DEALS_RE.test(raw)) {
    const within = ALL_PRODUCTS.filter(
      (p) =>
        (!gender || p.gender === gender) &&
        (facets.occasion ? p.occasion === facets.occasion : true) &&
        (facets.style ? facets.style.match.test(p.name) : true) &&
        (facets.budget ? priceOf(p) <= facets.budget : true)
    )
    const picks = (within.length ? within : ALL_PRODUCTS.filter((p) => !gender || p.gender === gender))
      .sort(byPrice)
      .slice(0, 3)

    return {
      text: 'Best-value stack 💰 Yeh rahe sabse kam price wale picks — Compare page pe har platform ka rate khul jayega, so sabse sasta deal miss nahi hoga.',
      products: picks,
      cta: discoverCta(facets),
    }
  }

  // 5 — try-on feature
  if (TRYON_RE.test(raw)) {
    return {
      text: 'Haan bilkul! 👗 Try-On page pe apni photo upload kijiye, outfit choose kijiye — aur 20–40 seconds me aap khud ko woh look pehne hue dekhenge. Koi signup nahi.\n\nPehle ek look pick kar lein:',
      products: pickProducts({ gender, occasion: facets.occasion, budget: facets.budget }),
      cta: { label: 'Open Try-On', to: '/try-on' },
    }
  }

  // 6 — local sellers
  if (LOCAL_RE.test(raw)) {
    const localPool = ALL_PRODUCTS.filter((p) => LOCAL_SELLER_RE.test(p.seller))
    return {
      text: 'Local sellers hamari favourite cheez hain 🧡 Varanasi, Lucknow, Jaipur, Kutch aur Kanchipuram ke boutique aur handloom houses yahan directly listed hain — behtar fabric, aur paisa karigar tak pahunchta hai.\n\nInhe dekh lijiye:',
      products: (localPool.length ? localPool : ALL_PRODUCTS).sort(byPopularity).slice(0, 3),
      cta: discoverCta(facets),
    }
  }

  // 7 — any real styling signal: occasion, budget, colour, style, gender
  if (parsed.occasion || parsed.budget || parsed.style || colorRule || parsed.gender) {
    const missingStyle =
      parsed.style && !ALL_PRODUCTS.some((p) => parsed.style.match.test(p.name))
        ? parsed.style.label
        : ''

    // A style nobody stocks and nothing else to go on: say so, don't pad with
    // unrelated picks.
    if (missingStyle && !parsed.occasion && !parsed.budget && !colorRule && !parsed.gender) {
      return {
        text: `"${missingStyle}" abhi catalogue me nahi hai 😅 Saree, lehenga, kurta, sherwani-jacket, blazer ya co-ord — inme se kya dekhna hai? Budget bhi bata dijiye, main turant picks nikaal deti hoon. ✨`,
        cta: { label: 'Browse Discover', to: '/discover' },
      }
    }

    const reply = productReply(raw, facets, { missingStyle })
    if (reply) return reply
  }

  // 8 — default
  return FALLBACK
}
