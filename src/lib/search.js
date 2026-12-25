import { BRANDS, MODELS, PRODUCTS, modelName } from '../data/catalog'

/** Lowercase, turn "+" into "plus", strip everything that is not a letter or digit. */
export function normalize(value) {
  return String(value)
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]/g, '')
}

function editDistance(a, b) {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > 3) return 99
  const prev = new Array(b.length + 1)
  const cur = new Array(b.length + 1)
  for (let j = 0; j <= b.length; j++) prev[j] = j
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j]
  }
  return prev[b.length]
}

const BRAND_LABEL = Object.fromEntries(BRANDS.map((b) => [b.id, b.label]))

const MODEL_INDEX = MODELS.map((model, order) => {
  const aliases = new Set([
    normalize(model.name),
    normalize(model.series),
    normalize(BRAND_LABEL[model.brand]),
    ...model.aliases.map(normalize),
  ])
  aliases.delete('')
  return { model, order, aliases: [...aliases] }
})

const PRODUCT_INDEX = PRODUCTS.map((product, order) => {
  const models = product.models.includes('universal') ? ['all models'] : product.models.map(modelName)
  const hay = normalize(
    [
      product.title,
      product.category.replace(/-/g, ' '),
      product.sku,
      ...models,
      ...product.features.map((f) => f.replace(/-/g, ' ')),
      ...product.colors.map((c) => c.name),
    ].join(' ')
  )
  return {
    product,
    order,
    hay,
    title: normalize(product.title),
    words: product.title.toLowerCase().split(/[^a-z0-9+]+/).filter(Boolean),
  }
})

const PAGES = [
  { id: 'page-finder', title: 'Find your case', desc: 'Match a case to your phone model', href: '#finder' },
  { id: 'page-offers', title: 'Offers & bundles', desc: 'Bundle deals and live offers', href: '#offers' },
  { id: 'page-reviews', title: 'Customer reviews', desc: 'Ratings and review highlights', href: '#reviews' },
  { id: 'page-why', title: 'Why CASENED', desc: 'Shipping, COD, returns and warranty', href: '#trust' },
  { id: 'page-support', title: 'Shipping & returns', desc: 'Delivery, COD and 7-day returns', href: '#footer' },
  { id: 'page-track', title: 'Track your order', desc: 'Order status and delivery updates', href: '#footer' },
]

const PAGE_INDEX = PAGES.map((page, order) => ({
  page,
  order,
  hay: normalize(page.title + ' ' + page.desc),
}))

function scoreModel(entry, q) {
  let best = 0
  let typo = false
  for (const alias of entry.aliases) {
    if (alias === q) {
      best = Math.max(best, 100)
    } else if (alias.startsWith(q)) {
      best = Math.max(best, 86 - Math.min(12, alias.length - q.length) * 0.5)
    } else if (q.startsWith(alias) && alias.length >= 4) {
      best = Math.max(best, 78)
    } else if (q.length >= 4 && alias.includes(q)) {
      best = Math.max(best, 62)
    }
  }
  if (best === 0 && q.length >= 5) {
    for (const alias of entry.aliases) {
      if (Math.abs(alias.length - q.length) > 2) continue
      const d = editDistance(q, alias)
      if (d <= 2) {
        best = Math.max(best, 56 - d * 8)
        typo = true
      }
    }
  }
  return { score: best, typo }
}

function scoreProduct(entry, rawQuery, q, tokens) {
  let score = 0
  let typo = false
  if (entry.hay.includes(q)) {
    score = 76
  } else if (tokens.length > 0 && tokens.every((t) => entry.hay.includes(t))) {
    score = 70
  } else if (tokens.length > 0 && tokens.length <= 4) {
    const fuzzy = tokens.every(
      (t) => entry.words.some((w) => w.includes(t) || (t.length >= 4 && editDistance(t, w) <= 1))
    )
    if (fuzzy) {
      score = 58
      typo = true
    }
  }
  if (score > 0) {
    if (entry.title.startsWith(q)) score += 12
    score += entry.product.rating
  }
  return { score, typo }
}

/**
 * Predictive search. Returns null while the query is under 3 characters.
 * Order follows the brief: model collections first, then products, then pages.
 */
export function searchCatalog(rawQuery) {
  const raw = String(rawQuery || '')
  const q = normalize(raw)
  if (q.length < 3) return null
  const tokens = raw
    .toLowerCase()
    .split(/\s+/)
    .map(normalize)
    .filter((t) => t.length >= 2)

  const models = []
  for (const entry of MODEL_INDEX) {
    const { score, typo } = scoreModel(entry, q)
    if (score > 0) models.push({ model: entry.model, score, typo, order: entry.order })
  }
  models.sort((a, b) => b.score - a.score || gradeOrder(a.model, q) - gradeOrder(b.model, q) || a.order - b.order)

  const products = []
  for (const entry of PRODUCT_INDEX) {
    const { score, typo } = scoreProduct(entry, raw, q, tokens)
    if (score > 0) products.push({ product: entry.product, score, typo, order: entry.order })
  }
  products.sort((a, b) => b.score - a.score || a.product.rank - b.product.rank || a.order - b.order)

  const pages = []
  for (const entry of PAGE_INDEX) {
    let score = 0
    if (entry.hay.includes(q)) score = 70
    else if (tokens.length > 0 && tokens.every((t) => entry.hay.includes(t))) score = 60
    if (score > 0) pages.push({ page: entry.page, score, order: entry.order })
  }
  pages.sort((a, b) => b.score - a.score || a.order - b.order)

  const modelHitsAll = models.slice(0, 5)
  const productHitsAll = products.slice(0, 6)

  // When a strong exact match exists (for example "16pro"), keep the list
  // clean and drop typo-only matches such as iPhone 15 Pro.
  const hasStrongHit = [...modelHitsAll, ...productHitsAll].some((hit) => !hit.typo && hit.score >= 62)
  const modelHits = hasStrongHit ? modelHitsAll.filter((hit) => !hit.typo) : modelHitsAll
  const productHits = hasStrongHit ? productHitsAll.filter((hit) => !hit.typo) : productHitsAll
  const pageHits = pages.slice(0, 3)
  const hasExact = [...modelHits, ...productHits].some((hit) => !hit.typo)
  const hasTypo = !hasExact && modelHits.length + productHits.length > 0

  return {
    query: raw,
    normalized: q,
    models: modelHits,
    products: productHits,
    pages: pageHits,
    total: modelHits.length + productHits.length + pageHits.length,
    hasTypo,
  }
}

// When two collections score the same (for example "s25 series"), show the
// base model before its Plus / Ultra siblings.
function gradeOrder(model, q) {
  const name = normalize(model.name)
  if (name === q) return 0
  if (name.startsWith(q) && q.length >= 6) return 1
  return 2
}
