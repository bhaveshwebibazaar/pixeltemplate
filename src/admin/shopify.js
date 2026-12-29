import { readContent } from '../server/content'
import { InputError } from './auth'
import { lines, rows, text } from './fields'
import { updateContent } from './files'
import { refreshSite } from './photos'

/**
 * "Update from Shopify": reads the public Theme Store page of a theme and lists what is different
 * from our files. Nothing is saved until the changes are chosen in the panel.
 *
 * Shopify has no API for this, so the page itself is read (parsePage). If Shopify changes its design,
 * that is the part to repair; until then the panel says the page could not be read and changes nothing.
 */
const STORE = 'https://themes.shopify.com'
const MOST_REVIEWS = 12 // per theme, as in docs.js
const RATINGS = ['positive', 'neutral', 'negative']

const CODES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const plain = (html = '') => html
  .replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '')
  .replace(/&(#x?[\da-f]+|\w+);/gi, (all, code) => {
    if (code[0] !== '#') return CODES[code.toLowerCase()] ?? all
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1))
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : ''
  })
  .replace(/\s+/g, ' ').trim()
/** "December 02, 2026" or "2026-12-02" → "Dec 2, 2026" */
const toDay = (value) => {
  const date = new Date(`${value} UTC`)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })
}
const timeOf = (day) => new Date(`${day} UTC`).getTime()

/** The part of the page from id="…" up to the next part we know. */
function partOf(html, id) {
  const start = html.indexOf(`id="${id}"`)
  if (start < 0) return ''
  const ends = ['features', 'reviews'].map((other) => html.indexOf(`id="${other}"`, start + 1)).filter((at) => at > 0)
  return html.slice(start, ends.length ? Math.min(...ends) : undefined)
}

/** What the page says. A part that is not there is null; without a name and price it is not a theme page. */
export function parsePage(html) {
  const [, name, price] = html.match(/<h1[^>]*>([^<]*)<\/h1>\s*<p[^>]*>\s*(\$\d+(?:\.\d\d)?)\s*</) ?? []
  if (!name) return null

  const part = partOf(html, 'reviews')
  const meters = Object.fromEntries([...part.matchAll(/id="ratings-meter-(positive|neutral|negative)-(\d+)"([\s\S]*?)<\/svg>/g)]
    .map(([, kind, count, rest]) => [kind, { count: Number(count), icon: rest.match(/ d="([^"]+)"/)?.[1] }]))
  const ratings = RATINGS.every((kind) => meters[kind]) ? Object.fromEntries(RATINGS.map((kind) => [kind, meters[kind].count])) : null
  const reviews = [...part.matchAll(/<article[\s\S]*?<\/article>/g)].map(([article]) => ({
    store: plain(article.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]),
    date: toDay(article.match(/<time[^>]*datetime="(\d{4}-\d\d-\d\d)/)?.[1]),
    text: plain(article.match(/<\/header>([\s\S]*)/)?.[1]),
    positive: Boolean(meters.positive?.icon) && article.match(/ d="([^"]+)"/)?.[1] === meters.positive.icon, // same thumb as the positive bar
  })).filter((review) => review.store && review.date && review.text)

  // every group is on the page twice, for phones and for wide screens
  const features = new Map()
  for (const [, group, list] of partOf(html, 'features').matchAll(/<h3[^>]*>([^<]*)<\/h3>(?:(?!<h3)[\s\S])*?<ul[^>]*>([\s\S]*?)<\/ul>/g)) {
    const items = features.get(plain(group)) ?? new Set()
    for (const [, item] of list.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
      const [label, tag] = [...item.matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map((span) => plain(span[1])).filter(Boolean)
      if (label) items.add(tag ? `${label} (${tag})` : label)
    }
    features.set(plain(group), items)
  }

  const [, version, date] = html.match(/<h3[^>]*>Version ([^<]{1,12})<\/h3>[\s\S]{0,200}?<span[^>]*>\s*([A-Z]\w+ \d{1,2}, \d{4})/) ?? []
  const cards = html.indexOf('preset-cards') // not there when a theme has one preset
  const presets = cards < 0 ? [] : [...new Set([...html.slice(cards).matchAll(/aria-label="View ([^"]+)"/g)].map((match) => plain(match[1])))]
  return {
    name: plain(name),
    price,
    ratings,
    noReviews: /No reviews yet/i.test(part),
    reviews,
    features: [...features].map(([group, items]) => ({ group, items: [...items] })).filter(({ items }) => items.length),
    version: version && date ? { version: version.trim(), released: toDay(date) } : null,
    presets,
  }
}

/** `stop`: Shopify does not want more questions now, so the other themes are not asked for either. */
async function getPage(id) {
  let response
  try {
    response = await fetch(`${STORE}/themes/${id}`, { signal: AbortSignal.timeout(20000), cache: 'no-store', headers: { 'Accept-Language': 'en' } })
    const { origin, pathname } = new URL(response.url)
    if ([403, 429].includes(response.status) || origin !== STORE) return { problem: 'Shopify is not answering right now. Try again in a few minutes.', stop: true }
    if (response.status === 404 || !pathname.startsWith(`/themes/${id}`)) return { problem: 'There is no page of this theme on Shopify.' }
    if (!response.ok) return { problem: `Shopify answered with an error (${response.status}).` }
    return { html: await response.text() }
  } catch {
    return { problem: 'Shopify could not be reached. Check the internet connection.', stop: true }
  }
}

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
const isSameReview = (a, b) => same(a.store, b.store) && a.date === b.date

/** Differences between the page and our files. */
export function compare(page, theme, details, rating) {
  const changes = {}
  const notes = []
  if (page.price !== theme.price) changes.price = { from: theme.price, to: page.price }

  if (details && page.version && (page.version.version !== details.version || page.version.released !== details.released)) {
    changes.version = { from: `${details.version}, ${details.released}`, to: `${page.version.version}, ${page.version.released}`, ...page.version }
  }
  if (page.ratings) {
    if (RATINGS.some((kind) => page.ratings[kind] !== (rating?.[kind] ?? 0))) {
      changes.ratings = { from: rating ? RATINGS.map((kind) => rating[kind]) : null, to: RATINGS.map((kind) => page.ratings[kind]) }
    }
  } else if (rating || !page.noReviews) notes.push('The ratings could not be read.')

  const ours = rating?.items ?? []
  const newest = Math.max(0, ...ours.map((item) => timeOf(item.date)))
  const reviews = page.reviews.filter((review) => !ours.some((item) => isSameReview(item, review)))
  // an older one was perhaps left out on purpose, so only newer good ones are suggested
  if (reviews.length) changes.reviews = reviews.map((review) => ({ ...review, suggested: review.positive && timeOf(review.date) > newest }))

  if (details && page.features.length) {
    const known = (details.features ?? []).flatMap((group) => group.items)
    const there = page.features.flatMap((group) => group.items)
    const add = page.features.flatMap(({ group, items }) => items.filter((item) => !known.some((other) => same(other, item))).map((item) => ({ group, item })))
      .filter(({ item }, i, all) => all.findIndex((other) => same(other.item, item)) === i)
    const remove = known.filter((item) => !there.some((other) => same(other, item)))
    if (add.length || remove.length) changes.features = { add, remove }
  } else if (details) notes.push('The feature list could not be read.')
  if (details && !page.version) notes.push('The version could not be read.')

  const missing = page.presets.filter((name) => !theme.presets.some((preset) => same(preset.name, name)))
  const gone = page.presets.length ? theme.presets.filter((preset) => !page.presets.some((name) => same(preset.name, name))) : []
  if (missing.length) notes.push(`On Shopify there is also the preset ${missing.join(', ')}. Add it in Themes, it needs a photo and a demo link.`)
  if (gone.length) notes.push(`Not on Shopify any more: the preset ${gone.map((preset) => preset.name).join(', ')}.`)
  return { changes, notes }
}

/** Looks at one theme. Saves nothing. */
export async function checkTheme(id) {
  const theme = readContent('themes').themes.find((item) => item.id === id)
  if (!theme) throw new InputError('This theme is no longer in the list. Refresh the page.')
  const { html, ...failed } = await getPage(id)
  if (!html) return failed
  const page = parsePage(html)
  if (!page) return { problem: 'The page on Shopify looks different now, so it could not be read.' }
  return compare(page, theme, readContent('theme-details')[id], readContent('theme-reviews')[id])
}

function readChoice(input, content, pages) {
  const theme = content.themes.find((item) => item.id === input?.id)
  if (!theme) throw new InputError('The list of themes has changed. Check again.')
  const { id, name } = theme
  const wrong = () => new InputError(`Something is wrong with the changes of ${name}. Check again.`)
  const choice = { id, name }
  if (input.price !== undefined) {
    if (!/^\$\d{1,5}(\.\d\d)?$/.test(input.price)) throw wrong()
    choice.price = input.price
  }
  if ((input.version !== undefined || input.features !== undefined) && !pages[id]) throw wrong()
  if (input.version !== undefined) {
    choice.version = { version: text(input.version?.version, 'Version', undefined, { max: 12 }), released: toDay(input.version?.released) }
    if (!choice.version.released) throw wrong()
  }
  if (input.features !== undefined) {
    choice.features = {
      add: rows(input.features?.add, 'Features', undefined, { most: 60 }).map((row) => ({ group: text(row?.group, 'Group name', undefined, { max: 60 }), item: text(row?.item, 'Feature', undefined, { max: 80 }) })),
      remove: rows(input.features?.remove, 'Features', undefined, { most: 60 }).length ? lines(input.features.remove.join('\n'), 'Features', undefined, { max: 80 }) : [],
    }
  }
  if (input.ratings !== undefined) {
    if (!Array.isArray(input.ratings) || input.ratings.length !== 3 || !input.ratings.every((n) => Number.isInteger(n) && n >= 0 && n < 1e6) || !input.ratings.some(Boolean)) throw wrong()
    choice.ratings = input.ratings
  }
  choice.reviews = rows(input.reviews, 'Reviews', undefined, { most: MOST_REVIEWS }).map((row) => {
    const review = { store: text(row?.store, 'Store', undefined, { max: 80 }), date: toDay(row?.date), text: text(row?.text, 'Review', undefined, { max: 3000 }) }
    if (!review.date) throw wrong()
    return review
  })
  return choice
}

/** The numbers and reviews of a theme with the chosen changes. 100% only when all are positive. */
function newRating(old, { name, ratings, reviews }) {
  const items = [...reviews.filter((review) => !old?.items.some((item) => isSameReview(item, review))), ...(old?.items ?? [])]
  if (items.length > MOST_REVIEWS) throw new InputError(`${name} would have more than ${MOST_REVIEWS} reviews. Delete old ones in Reviews, Theme ratings, or choose fewer.`)
  const [positive, neutral, negative] = ratings ?? RATINGS.map((kind) => old?.[kind] ?? 0)
  const total = positive + neutral + negative
  if (!total) throw new InputError(`Also choose the ratings of ${name}: a review needs them.`)
  if (!items.length) throw new InputError(`Also choose at least one review of ${name}: the ratings are shown with reviews.`)
  return { percent: positive === total ? 100 : Math.min(99, Math.round((positive / total) * 100)), total, positive, neutral, negative, items }
}

function newFeatures(groups = [], { add, remove }) {
  const list = groups.map((group) => ({ ...group, items: group.items.filter((item) => !remove.some((other) => same(other, item))) }))
  for (const { group, item } of add) {
    if (list.some((other) => other.items.some((known) => same(known, item)))) continue
    const home = list.find((other) => same(other.name, group))
    if (home) home.items.push(item)
    else list.push({ name: group, items: [item] })
  }
  return list.filter((group) => group.items.length)
}

/** Saves the chosen changes: a list of { id, price, version, features, ratings, reviews }, each only if chosen. */
export async function saveFromShopify(input) {
  const choices = rows(input, 'Themes', undefined, { least: 1, most: 100 }).map((item) => readChoice(item, readContent('themes'), readContent('theme-details')))
  if (new Set(choices.map(({ id }) => id)).size !== choices.length) throw new InputError('A theme is there twice. Check again.')
  const rated = choices.filter((choice) => choice.ratings || choice.reviews.length)
  const themed = choices.filter((choice) => choice.price || choice.version || choice.features)
  const rate = (file) => ({ ...file, ...Object.fromEntries(rated.map((choice) => [choice.id, newRating(file[choice.id], choice)])) })
  const action = (list) => `Updated ${list.map(({ name }) => name).join(', ')} from Shopify`
  rate(readContent('theme-reviews')) // a mistake in the reviews has to show before the first file is saved

  if (themed.length) {
    await updateContent('themes', (content, pages) => {
      const chosen = new Map(themed.map((choice) => [choice.id, choice]))
      return [
        { ...content, themes: content.themes.map((theme) => (chosen.get(theme.id)?.price ? { ...theme, price: chosen.get(theme.id).price } : theme)) },
        Object.fromEntries(Object.entries(pages).map(([id, page]) => {
          const { version, features } = chosen.get(id) ?? {}
          return [id, { ...page, ...version, ...(features && { features: newFeatures(page.features, features) }) }]
        })),
        action(themed),
      ]
    })
  }
  if (rated.length) await updateContent('theme-reviews', (file) => [rate(file), action(rated)])
  refreshSite()
}
