import { lowestPrice } from '../data/products.js'

// "under ₹5000", "below ₹2000", "less than ₹3000", "under 2k", "₹5000"
const PRICE_RULE =
  /(?:under|below|less\s+than|upto|up\s+to|within|max(?:imum)?|budget(?:\s+of)?|₹|rs\.?|inr)\s*₹?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand)?/i

const GENDER_RULES = [
  ['men', /\b(men|men's|mens|male|man|gents?|gentlemen)\b/i],
  ['women', /\b(women|women's|womens|female|woman|ladies|lady)\b/i],
  ['kids', /\b(kids?|child|children|boys?|girls?|toddlers?)\b/i],
]

const OCCASION_RULES = [
  ['Wedding', /\b(wedding|weddings|shaadi|shadi|bridal|bride|reception)\b/i],
  ['Festive', /\b(festive|festival|diwali|puja|eid|navratri|onam|rakhi)\b/i],
  ['Party', /\b(party|parties|cocktail|clubbing)\b/i],
  ['Office', /\b(office|work|workwear|meeting)\b/i],
  ['Casual', /\b(casual|college|everyday|daily|brunch)\b/i],
]

// [label, query synonyms, product-name matcher]
const STYLES = [
  ['saree', /\b(saree|sarees|sari|saris)\b/i, /\bsaree\b/i],
  ['lehenga', /\b(lehenga|lehengas|lehnga|lehngas)\b/i, /\blehenga\b/i],
  ['kurta', /\b(kurta|kurtas|kurti|kurtis)\b/i, /\bkurta\b/i],
  ['blazer', /\bblazers?\b/i, /\bblazer\b/i],
  ['co-ord', /\b(co-?ords?|coord|co ord)\b/i, /\bco-?ord\b/i],
  ['kaftan', /\b(kaf?tans?)\b/i, /\bkaftan\b/i],
  ['sharara', /\b(shararas?|gararas?)\b/i, /\bsharara\b/i],
  ['sherwani', /\b(sherwanis?)\b/i, /\bsherwani\b/i],
  ['anarkali', /\banarkalis?\b/i, /\banarkali\b/i],
  ['nehru jacket', /\bnehru\b/i, /\bnehru\b/i],
  ['pathani', /\b(pathani|pathan)\b/i, /\bpathani\b/i],
  ['dress', /\bdress(es)?\b/i, /\bdress\b/i],
  ['skirt', /\bskirts?\b/i, /\bskirt\b/i],
  ['shirt', /\bshirts?\b/i, /\bshirt\b/i],
  ['joggers', /\b(joggers?|track\s?pants?)\b/i, /\bjogger\b/i],
  ['chinos', /\b(chinos?|trousers?)\b/i, /\bchino\b/i],
  ['polo', /\bpolos?\b/i, /\bpolo\b/i],
  ['bomber', /\bbombers?\b/i, /\bbomber\b/i],
  ['jacket', /\bjackets?\b/i, /\bjacket\b/i],
  ['frock', /\bfrocks?\b/i, /\bfrock\b/i],
  ['dungaree', /\b(dungarees?|overalls?)\b/i, /\bdungaree\b/i],
  ['tee', /\b(tee|tees|t-?shirts?)\b/i, /\btee\b/i],
]

const GENDER_WORDS = new Set([
  'men', 'mens', "men's", 'man', 'male', 'gents', 'gentlemen',
  'women', 'womens', "women's", 'woman', 'female', 'ladies', 'lady',
  'kids', 'kid', 'child', 'children', 'boys', 'boy', 'girls', 'girl', 'toddlers',
])

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'under', 'below', 'less', 'than', 'upto',
  'within', 'max', 'maximum', 'budget', 'rs', 'inr', 'rupees', 'thousand', 'k',
  'cheap', 'cheapest', 'best', 'new', 'some', 'any', 'outfit', 'outfits', 'look',
  'looks', 'wear', 'wearing', 'show', 'find', 'need', 'want', 'buy', 'price',
])

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function parseQuery(raw = '') {
  const text = String(raw || '').trim()
  const price = text.match(PRICE_RULE)
  const amount = price ? Number(price[1].replace(/,/g, '')) : NaN
  const budget =
    Number.isFinite(amount) && amount > 0
      ? Math.round(amount * (/^(k|thousand)$/i.test(price[2] || '') ? 1000 : 1))
      : null

  const gender = GENDER_RULES.find(([, re]) => re.test(text))?.[0] || null
  const occasion = OCCASION_RULES.find(([, re]) => re.test(text))?.[0] || null
  const styleRule = STYLES.find(([, re]) => re.test(text))
  const style = styleRule ? { label: styleRule[0], match: styleRule[2] } : null

  const terms = [
    ...new Set(
      text
        .split(/[^\p{L}\p{N}-]+/u)
        .map((word) => word.toLowerCase())
        .filter(
          (word) =>
            word.length >= 3 &&
            !/^\d/.test(word) &&
            !STOP_WORDS.has(word) &&
            !GENDER_WORDS.has(word)
        )
    ),
  ]

  return { raw: text, budget, gender, occasion, style, terms }
}

export function matchesQuery(product, parsed) {
  if (!parsed) return true
  if (parsed.gender && product.gender !== parsed.gender) return false
  if (parsed.style && !parsed.style.match.test(product.name)) return false
  if (parsed.occasion && product.occasion !== parsed.occasion) return false
  if (parsed.budget && lowestPrice(product) > parsed.budget) return false

  // Free-text words only narrow results when the query named no category,
  // so "sari" still finds every saree without demanding the literal word.
  if (!parsed.style && parsed.terms.length > 0) {
    const blob = `${product.name} ${product.category} ${product.occasion} ${product.seller}`.toLowerCase()
    return parsed.terms.every((term) => blob.includes(term))
  }

  return true
}

export function splitHighlight(name, terms = []) {
  if (terms.length === 0) return [{ text: name, hit: false }]

  const lookup = new Set(terms.map((term) => term.toLowerCase()))
  const pattern = [...terms]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|')

  return name
    .split(new RegExp(`(${pattern})`, 'gi'))
    .filter(Boolean)
    .map((text) => ({ text, hit: lookup.has(text.toLowerCase()) }))
}
