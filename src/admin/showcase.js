import { getThemes } from '../server/themes'
import { InputError } from './auth'
import { updateContent } from './files'
import { preparePhoto, refreshSite, savePhoto } from './photos'

/** Showcase stores: public/data/showcase.json, photos in public/images/showcase (640×800 WebP). */
const PHOTO = { width: 640, height: 800, fit: 'cover', position: 'top' }
const photoOf = async (form) => (await preparePhoto(form.get('photo'), PHOTO))?.data
const keep = async (photo, slug) => `/images/showcase/${await savePhoto('showcase', slug, photo)}`

const hostOf = (url) => new URL(url).hostname.replace(/^www\./, '')
const slugOf = (url) => hostOf(url).replace(/[^a-z0-9]+/g, '-')

function readStore(form) {
  const text = (key, label, max) => {
    const value = String(form.get(key) ?? '').replace(/\s+/g, ' ').trim()
    if (!value) throw new InputError(`Fill in: ${label}.`, key)
    if (value.length > max) throw new InputError(`${label} is too long: ${max} characters at most.`, key)
    return value
  }
  const typed = text('url', 'Store link', 300)
  let url
  try {
    url = new URL(/^[a-z]+:\/\//i.test(typed) ? typed : `https://${typed}`)
  } catch { /* checked below */ }
  if (!url || !/^https?:$/.test(url.protocol) || !url.hostname.includes('.') || url.username || url.password) {
    throw new InputError('This is not a web address. Example: https://store.com', 'url')
  }
  if (url.hostname === 'admin.shopify.com') {
    throw new InputError('This is the Shopify admin link. Use the address customers visit.', 'url')
  }
  const store = {
    name: text('name', 'Store name', 40),
    url: `${url.origin}${url.pathname}`,
    category: text('category', 'Category', 30),
    text: text('text', 'Short description', 60),
    theme: String(form.get('theme') ?? ''),
  }
  if (!getThemes().themes.some((theme) => theme.id === store.theme)) throw new InputError('Choose a theme.', 'theme')
  return store
}

function checkNew(stores, store, slug) {
  const twin = stores.find((s) => s.slug !== slug && hostOf(s.url) === hostOf(store.url))
  if (twin) throw new InputError(`This store is already in the showcase: ${twin.name}.`, 'url')
}

export async function addStore(form) {
  const { theme, ...data } = readStore(form)
  const photo = await photoOf(form)
  if (!photo) throw new InputError('Add a photo of the store.', 'photo')
  let slug
  await updateContent('showcase', async (stores) => {
    checkNew(stores, data)
    const base = slugOf(data.url)
    slug = base
    for (let n = 2; stores.some((s) => s.slug === slug); n += 1) slug = `${base}-${n}`
    const store = { slug, ...data, theme, img: await keep(photo, slug) }
    return [form.get('first') ? [store, ...stores] : [...stores, store], `Added ${data.name}`]
  })
  refreshSite()
  return { slug }
}

export async function editStore(slug, form) {
  const { theme, ...data } = readStore(form)
  const photo = await photoOf(form)
  await updateContent('showcase', async (stores) => {
    const old = stores.find((s) => s.slug === slug)
    if (!old) throw new InputError('This store is no longer in the list. Refresh the page.')
    checkNew(stores, data, slug)
    const store = { slug, ...data, theme, img: photo ? await keep(photo, slug) : old.img }
    const list = form.get('first')
      ? [store, ...stores.filter((s) => s !== old)]
      : stores.map((s) => (s === old ? store : s))
    return [list, `Changed ${data.name}`]
  })
  refreshSite()
}

/** The photo file stays, so a backup can bring the store back. */
export async function deleteStore(slug) {
  await updateContent('showcase', (stores) => {
    const old = stores.find((s) => s.slug === slug)
    if (!old) throw new InputError('This store is no longer in the list. Refresh the page.')
    if (stores.length === 1) throw new InputError('The showcase needs at least one store.')
    return [stores.filter((s) => s !== old), `Deleted ${old.name}`]
  })
  refreshSite()
}
