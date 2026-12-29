import { access } from 'node:fs/promises'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { readContent } from '../server/content'
import { InputError } from './auth'
import { findDoc, labelOf } from './docs'
import { lines, link, noTwins, rows, text } from './fields'
import { updateContent } from './files'
import { hasPhoto, refreshSite } from './photos'

/** Checks and saves the forms of docs.js. */
const PAGES = ['/', '/about', '/affiliate', '/blog', '/buy-more-pay-less', '/case-studies', '/contact', '/free-perks', '/news', '/refund-policy', '/services', '/showcase', '/support-policy', '/theme-setup-design', '/themes']

/** Lists for the form: themes and showcase stores as [id, name], and all pages of the site. */
export function readChoices() {
  return {
    themes: readContent('themes').themes.map(({ id, name }) => [id, name]),
    stores: readContent('showcase').map(({ slug, name }) => [slug, name]),
    pages: [
      ...PAGES,
      ...Object.keys(readContent('theme-details')).map((id) => `/themes/${id}`),
      ...readContent('blog-posts').map(({ slug }) => `/blog/${slug}`),
    ],
  }
}

export const loadDoc = (doc, choices) => (doc.load ?? ((file) => file))(readContent(doc.file), choices)

const makeSlug = (words) => words.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50).replace(/^-|-$/g, '')
const isLink = (value) => /^https?:\/\//i.test(value)

function readUrl(value, field, at) {
  const typed = String(value ?? '').trim()
  const clean = link(typed, labelOf(field), at, field)
  return isLink(typed) ? typed : clean // as it was typed: some demo links end in #:~:text=…
}

/** "/contact", also with ?… or #… behind it. The page has to exist. */
function readPage(value, field, at, choices) {
  const typed = text(value, labelOf(field), at, { max: 300, optional: field.optional })
  if (!typed) return ''
  const [, path, rest] = typed.match(/^([^?#]*)(.*)$/)
  const clean = path.replace(/(?<=.)\/+$/, '')
  if (!choices.pages.includes(clean)) throw new InputError(`There is no page ${typed.slice(0, 60)} on this site. Example: /contact`, at)
  return clean + rest
}

const DAY = { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }
function readDate(value, field, at) {
  const typed = String(value ?? '')
  const time = /^\d{4}-\d\d-\d\d$/.test(typed) ? new Date(`${typed}T00:00:00Z`) : new Date(NaN)
  if (Number.isNaN(time.getTime()) || time.toISOString().slice(0, 10) !== typed) throw new InputError(`Choose a date: ${labelOf(field)}.`, at)
  return field.kind === 'day' ? time.toLocaleDateString('en-US', DAY) : typed
}

const ONE = {
  text: (value, field, at) => text(value, labelOf(field), at, { max: field.max, optional: field.optional, spaces: true }),
  lines: (value, field, at) => (field.optional && !String(value ?? '').trim() ? undefined : lines(value, labelOf(field), at, field)),
  yes: (value) => value === true || undefined,
  number(value, field, at) {
    const typed = String(value ?? '').trim()
    const count = Number(typed)
    if (!/^\d+$/.test(typed) || count < field.min || count > field.max) throw new InputError(`${labelOf(field)}: write a whole number from ${field.min} to ${field.max}.`, at)
    return count
  },
  count: (value, field, at) => (String(value ?? '').trim() ? ONE.number(value, { ...field, min: 1, max: 10000000 }, at) : 'auto'),
  select(value, field, at) {
    if (!field.options.some(([key]) => key === (value ?? ''))) throw new InputError(`Choose: ${labelOf(field)}.`, at)
    return value
  },
  theme(value, field, at, choices) {
    if (field.optional && !value) return undefined
    if (!choices.themes.some(([id]) => id === value)) throw new InputError('Choose a theme.', at)
    return value
  },
  store(value, field, at, choices) {
    const typed = text(value, 'Store', at)
    const found = choices.stores.find(([slug]) => slug === typed) ?? choices.stores.find(([, name]) => name.toLowerCase() === typed.toLowerCase())
    if (!found) throw new InputError(`“${typed.slice(0, 40)}” is not in the showcase. Choose a store from the list.`, at)
    return found[0]
  },
  day: readDate,
  date: readDate,
  url: (value, field, at) => readUrl(value, field, at) || field.blank,
  page: readPage,
  email(value, field, at) {
    const typed = text(value, 'Email', at)
    if (!/^[^\s@?&,;:<>"]+@[^\s@?&,;:<>"]+\.[a-z]{2,}$/i.test(typed)) throw new InputError('This is not an email address. Example: help@store.com', at)
    return typed
  },
  phone(value, field, at) {
    const typed = text(value, 'Phone', at)
    const digits = typed.replace(/\D/g, '').length
    if (!/^\+[\d\s().-]+$/.test(typed) || digits < 8 || digits > 15) throw new InputError('Write the phone number with the country code. Example: +91 98765 43210', at)
    return typed
  },
  async photo(value, field, at) {
    if (field.optional && !value) return undefined
    if (!(await hasPhoto(value))) throw new InputError(`Add a photo: ${labelOf(field)}.`, at)
    return value
  },
  async video(value, field, at) {
    const typed = text(value, 'Video', at, { max: 300 })
    const youtube = typed.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/)?.[1]
    if (youtube) return `https://youtu.be/${youtube}`
    if (!/^\/videos\/[\w-]+\.mp4$/.test(typed)) throw new InputError('Write a YouTube link, or a file like /videos/name.mp4.', at)
    if (!(await access(join(process.cwd(), 'public', typed)).then(() => true, () => false))) throw new InputError(`${typed} is not in the public folder.`, at)
    return typed
  },
  keep(value, field, at) {
    if (value === undefined) return field.start
    if (['number', 'boolean'].includes(typeof value) || (typeof value === 'string' && value.length <= 100)) return value
    throw new InputError('Something is wrong with this form. Refresh the page.', at)
  },
}

const isEmpty = (field, value) => (field.kind === 'group' ? Object.entries(field.fields).every(([key, inner]) => isEmpty(inner, value?.[key])) : !String(value ?? '').trim())

/** Returns `old` with everything that has a field replaced by the checked input. */
async function readFields(fields, input, old, at, choices) {
  const result = { ...old }
  for (const [key, field] of Object.entries(fields)) {
    const path = at ? `${at}.${key}` : key
    if (field.flat) {
      Object.assign(result, await readFields(field.fields, input, result, at, choices))
    } else if (field.kind === 'address') {
      const { as } = field
      if (!as) { delete result.to; delete result.href }
      if (field.when && !field.when(input)) { delete result[as]; continue }
      const typed = String(input?.[key] ?? '').trim()
      const external = isLink(typed) || /^www\./i.test(typed)
      const value = (external ? readUrl(typed, field, path) : readPage(typed, field, path, choices)) || field.blank
      result[as ?? (external || value === field.blank ? 'href' : 'to')] = value
    } else if (field.kind === 'group') {
      const value = input?.[key]
      result[key] = field.optional && isEmpty(field, value) ? undefined : await readFields(field.fields, value ?? {}, old?.[key], path, choices)
    } else if (field.kind === 'rows') {
      result[key] = await readRows(field, input?.[key], old?.[key], path, choices)
    } else if (field.kind !== 'auto') {
      result[key] = await ONE[field.kind](input?.[key], field, path, choices)
      if (result[key] === '') result[key] = undefined
    }
  }
  return result
}

async function readRows(field, input, old, at, choices) {
  const list = rows(input, field.label, at, field)
  if (field.fixed && list.length !== (old?.length ?? 0)) throw new InputError('The list has changed. Refresh the page.', at)
  const result = []
  for (const [i, item] of list.entries()) result.push(await readFields(field.fields, item ?? {}, field.fixed ? old[i] : {}, `${at}.${i}`, choices))

  // new rows get an id made from their name; old ones keep theirs, because links use it
  for (const [key, { kind, from }] of Object.entries(field.fields)) {
    if (kind !== 'auto') continue
    const known = new Set((old ?? []).map((item) => item[key]))
    const used = new Set()
    const take = (id) => { used.add(id); return id }
    result.forEach((item, i) => {
      const sent = list[i]?.[key]
      if (known.has(sent) && !used.has(sent)) item[key] = take(sent)
    })
    for (const item of result) {
      if (item[key]) continue
      const base = makeSlug(item[from]) || 'item'
      let id = base
      for (let n = 2; used.has(id) || known.has(id); n += 1) id = `${base}-${n}`
      item[key] = take(id)
    }
  }

  const { twins, rising } = field
  if (twins) {
    const key = typeof twins === 'string' ? twins : field.name
    noTwins(result.map((item) => String(typeof twins === 'function' ? twins(item) : item[key])), `The ${field.label.toLowerCase()}`, (i) => `${at}.${i}.${key}`)
  }
  const drop = rising ? result.findIndex((item, i) => i > 0 && item[rising] <= result[i - 1][rising]) : -1
  if (drop > 0) throw new InputError(`${labelOf(field.fields[rising])} has to be higher than in the row before.`, `${at}.${drop}.${rising}`)
  return field.one ? result.map((item) => item[field.one]) : result
}

export async function saveDoc(id, input) {
  const doc = findDoc(id)
  if (!doc) throw new InputError('This page is not there. Refresh the page.')
  const choices = readChoices()
  await updateContent(doc.file, async (file) => {
    const old = (doc.load ?? ((all) => all))(file, choices)
    const values = JSON.parse(JSON.stringify(await readFields(doc.fields, input ?? {}, old, '', choices))) // without empty (undefined) values
    const problem = doc.check?.(values)
    if (problem) throw new InputError(...problem)
    const after = JSON.parse(JSON.stringify(doc.store ? doc.store(values, file) : values))
    return [isDeepStrictEqual(after, file) ? file : after, `Changed ${doc.title}`]
  })
  refreshSite()
}
