import { THEME_ICONS } from '../components/themeIcons'
import { readContent } from '../server/content'
import { InputError } from './auth'
import { link, lines, noTwins, pagePath, rows, text } from './fields'
import { updateContent } from './files'
import { photoSize, refreshSite } from './photos'

/** Themes: public/data/themes.json, their pages: public/data/theme-details.json. */
const each = (list, read) => Promise.all(list.map(read))
const GONE = 'This theme is no longer in the list. Refresh the page.'

/** The theme's name in its Theme Store address: https://themes.shopify.com/themes/tenor → tenor */
function readId(value) {
  const typed = text(value, 'Theme Store link', 'id', { max: 300 })
  const id = (typed.match(/themes\.shopify\.com\/themes\/([^/?#]+)/i)?.[1] ?? typed).toLowerCase()
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(id) || id === 'new') {
    throw new InputError('This is not a Theme Store link. Example: https://themes.shopify.com/themes/tenor', 'id')
  }
  return id
}

async function readTheme(input) {
  const price = text(input.price, 'Price', 'price', { max: 12 }).replace(/^\$?\s*/, '$')
  if (!/^\$\d+(\.\d\d)?$/.test(price)) throw new InputError('Write the price in dollars. Example: $190', 'price')
  if (!Object.hasOwn(THEME_ICONS, input.icon ?? '')) throw new InputError('Choose an icon.', 'icon')
  const theme = {
    name: text(input.name, 'Name', 'name', { max: 30 }),
    category: text(input.category, 'Category', 'category', { max: 60 }),
    icon: input.icon,
    price,
    badge: text(input.badge, 'Badge', 'badge', { max: 12, optional: true }) || undefined,
    description: text(input.description, 'Short description', 'description', { max: 160 }),
    features: lines(input.features, 'Feature points', 'features', { max: 60, most: 6 }),
    docs: link(input.docs, 'Documentation link', 'docs', { optional: true }) || undefined,
    presets: await each(rows(input.presets, 'Presets', 'presets', { least: 1 }), async (preset, i) => {
      const at = `presets.${i}`
      const name = text(preset.name, 'Preset name', `${at}.name`, { max: 30 })
      const { image } = preset
      if (!/^[a-z0-9]+\.(jpe?g|png|webp)$/.test(image ?? '')) await photoSize(image, `preset ${name}`, `${at}.image`)
      return { name, image, demo: link(preset.demo, 'Demo link', `${at}.demo`) }
    }),
  }
  noTwins(theme.presets.map((preset) => preset.name), 'The preset', (i) => `presets.${i}.name`)
  return theme
}

async function readDetails(input) {
  const color = (key, label) => {
    const value = String(input.colors?.[key] ?? '').toLowerCase()
    if (!/^#[0-9a-f]{6}$/.test(value)) throw new InputError(`Choose a colour: ${label}.`, `colors.${key}`)
    return value
  }
  const pair = (key, label, first, second) => rows(input[key], label, key).map((row, i) => [
    text(row.a, first, `${key}.${i}.a`, { max: 200 }), text(row.b, second, `${key}.${i}.b`, { max: 800 }),
  ])
  const details = {
    colors: { deep: color('deep', 'dark'), bright: color('bright', 'bright'), tint: color('tint', 'light'), soft: color('soft', 'soft') },
    lead: text(input.lead, 'Introduction', 'lead', { max: 400 }),
    version: text(input.version, 'Version', 'version', { max: 12 }),
    released: text(input.released, 'Release date', 'released', { max: 30 }),
    points: lines(input.points, 'Points next to the buy button', 'points', { max: 80, most: 8 }),
    gallery: await each(rows(input.gallery, 'Gallery', 'gallery', { least: 1 }), async (shot, i) => {
      const label = text(shot.label, 'Photo name', `gallery.${i}.label`, { max: 40 })
      await photoSize(shot.src, label, `gallery.${i}.src`)
      return { src: shot.src, label }
    }),
    blocksDemo: pagePath(input.blocksDemo, 'Demo page with these sections', 'blocksDemo', { optional: true }) || undefined,
    blocks: await each(rows(input.blocks, 'Sections', 'blocks'), async (block, i) => {
      const at = `blocks.${i}`
      const title = text(block.title, 'Section title', `${at}.title`, { max: 80 })
      return {
        img: block.img,
        size: await photoSize(block.img, title, `${at}.img`),
        tone: ['deep', 'bright'].includes(block.tone) ? block.tone : undefined,
        title,
        text: text(block.text, 'Section text', `${at}.text`, { max: 400 }),
      }
    }),
    features: rows(input.features, 'Feature list', 'features').map((group, i) => ({
      name: text(group.name, 'Group name', `features.${i}.name`, { max: 60 }),
      items: lines(group.items, 'Features', `features.${i}.items`, { max: 80 }),
    })),
    pages: await each(rows(input.pages, 'Page layouts', 'pages'), async (page, i) => {
      const at = `pages.${i}`
      const name = text(page.name, 'Page name', `${at}.name`, { max: 40 })
      return {
        name,
        path: pagePath(page.path, 'Demo page', `${at}.path`),
        img: page.img,
        size: await photoSize(page.img, name, `${at}.img`),
      }
    }),
    specs: pair('specs', 'Facts', 'Fact', 'Value'),
    faq: pair('faq', 'Questions', 'Question', 'Answer'),
  }
  // the page uses these names to tell the items apart
  for (const [list, key, label] of [['gallery', 'src', 'The photo'], ['blocks', 'title', 'The section'], ['features', 'name', 'The group'], ['pages', 'name', 'The page']]) {
    noTwins(details[list].map((item) => item[key]), label, (i) => `${list}.${i}.${key}`)
  }
  noTwins(details.specs.map(([fact]) => fact), 'The fact', (i) => `specs.${i}.a`)
  noTwins(details.faq.map(([question]) => question), 'The question', (i) => `faq.${i}.a`)
  return details
}

/** Adds a theme (id null) or changes one. */
export async function saveTheme(id, input) {
  const theme = await readTheme(input)
  const details = input.details ? await readDetails(input.details) : null
  const key = id ?? readId(input.id)
  await updateContent('themes', (content, pages) => {
    const old = content.themes.find((item) => item.id === key)
    if (id !== null && !old) throw new InputError(GONE)
    if (id === null && old) throw new InputError(`This theme is already there: ${old.name}.`, 'id')
    const twin = content.themes.find((item) => item !== old && item.name.toLowerCase() === theme.name.toLowerCase())
    if (twin) throw new InputError('Another theme already has this name.', 'name')
    const entry = { id: key, ...old, ...theme }
    const themes = old ? content.themes.map((item) => (item === old ? entry : item)) : [entry, ...content.themes]
    return [
      { ...content, themes },
      details ? { ...pages, [key]: { ...pages[key], ...details } } : pages, // keeps the homepage tour (`map`)
      `${old ? 'Changed' : 'Added'} ${theme.name}`,
    ]
  })
  refreshSite()
  return { id: key }
}

export async function orderThemes(ids) {
  await updateContent('themes', (content, pages) => {
    const { themes } = content
    if (!Array.isArray(ids) || ids.length !== themes.length || themes.some((theme) => !ids.includes(theme.id))) throw new InputError('The list has changed. Refresh the page.')
    return [{ ...content, themes: ids.map((id) => themes.find((theme) => theme.id === id)) }, pages, 'Changed the order of the themes']
  })
  refreshSite()
}

export async function deleteTheme(id) {
  await updateContent('themes', (content, { [id]: _, ...pages }) => {
    const old = content.themes.find((theme) => theme.id === id)
    if (!old) throw new InputError(GONE)
    if (content.themes.length === 1) throw new InputError('The site needs at least one theme.')
    const stores = readContent('showcase').filter((store) => store.theme === id).length
    if (stores) throw new InputError(`${old.name} cannot be deleted: ${stores} showcase ${stores === 1 ? 'store uses' : 'stores use'} it. Give ${stores === 1 ? 'it' : 'them'} another theme first.`)
    return [{ ...content, themes: content.themes.filter((theme) => theme !== old) }, pages, `Deleted ${old.name}`]
  })
  refreshSite()
}
