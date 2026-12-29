import sanitizeHtml from 'sanitize-html'
import { coverOf } from '../data/blog'
import { InputError } from './auth'
import { text } from './fields'
import { updateContent } from './files'
import { photoSize, refreshSite } from './photos'

/** Blog: the list is public/data/blog-posts.json (newest first), the texts are public/data/blog-content.json. */
const GONE = 'This article is no longer in the list. Refresh the page.'

/** Only what the article page has a style for; everything else (scripts, colours, fonts) is left out. */
export function cleanHtml(html) {
  return sanitizeHtml(String(html ?? ''), {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'blockquote', 'ul', 'ol', 'li', 'strong', 'em', 'br', 'a', 'img'],
    allowedAttributes: { a: ['href', 'target', 'rel', 'data-internal'], img: ['src', 'alt', 'width', 'height', 'loading'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: {
      b: 'strong',
      i: 'em',
      h1: 'h2',
      div: 'p',
      a: (tagName, { href = '' }) => {
        if (/^\/(?![/\\])/.test(href)) return { tagName, attribs: { href, 'data-internal': '' } }
        if (/^(https?|mailto|tel):/i.test(href)) return { tagName, attribs: { href, target: '_blank', rel: 'noopener' } }
        return { tagName: 'span', attribs: {} } // not a link that works: only its words stay
      },
      img: (tagName, { src = '', alt = '', width, height }) => ({ tagName, attribs: { src, alt, width, height, loading: 'lazy' } }),
    },
    exclusiveFilter: ({ tag, text: inner, mediaChildren, attribs }) => (
      (tag === 'img' && !/^\/images\/blog\/[a-z0-9-]+\.webp$/.test(attribs.src))
      || (['p', 'h2', 'h3', 'h4', 'li', 'ul', 'ol', 'blockquote', 'strong', 'em', 'a'].includes(tag) && !inner.trim() && !mediaChildren.length)
    ),
  }).replaceAll('&nbsp;', ' ').replaceAll('\u00a0', ' ').replaceAll(' data-internal=""', ' data-internal').replaceAll(' />', '>').trim()
}

const slugOf = (title) => title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 70).replace(/^-|-$/g, '')

/** Adds an article (slug null) or changes one. Without `html` its text stays as it is. */
export async function savePost(slug, input) {
  const data = {
    title: text(input.title, 'Title', 'title', { max: 140 }),
    date: text(input.date, 'Date', 'date', { max: 10 }),
    category: text(input.category, 'Category', 'category', { max: 30 }),
    excerpt: text(input.excerpt, 'Summary', 'excerpt', { max: 400 }),
  }
  const day = new Date(`${data.date}T00:00:00Z`)
  if (!/^\d{4}-\d\d-\d\d$/.test(data.date) || Number.isNaN(+day) || day.toISOString().slice(0, 10) !== data.date) throw new InputError('Choose a date.', 'date')
  const [w, h] = await photoSize(input.cover, 'cover photo', 'cover')
  const html = input.html === undefined && slug !== null ? undefined : cleanHtml(input.html)
  if (html === '') throw new InputError('Write the article.', 'html')
  const key = slug ?? slugOf(text(input.slug || data.title, 'Page address', 'slug', { max: 200 }))
  if (!key || key === 'new') throw new InputError('Use a few words in English letters. Example: speed-up-your-store', 'slug')

  await updateContent('blog', (posts, texts) => {
    const old = posts.find((post) => post.slug === key)
    if (slug !== null && !old) throw new InputError(GONE)
    if (slug === null && old) throw new InputError(`Another article already has this address: ${old.title}.`, 'slug')
    const post = { slug: key, ...old, ...data, w, h }
    if (!old || coverOf(old) !== input.cover) post.image = input.cover
    const list = old ? posts.map((item) => (item === old ? post : item)) : [post, ...posts]
    list.sort((a, b) => b.date.localeCompare(a.date)) // the newest is the large one on the blog page
    return [list, html === undefined ? texts : { ...texts, [key]: html }, `${old ? 'Changed' : 'Added'} “${data.title}”`]
  })
  refreshSite()
  return { slug: key }
}

export async function deletePost(slug) {
  await updateContent('blog', (posts, { [slug]: _, ...texts }) => {
    const old = posts.find((post) => post.slug === slug)
    if (!old) throw new InputError(GONE)
    if (posts.length === 1) throw new InputError('The blog needs at least one article.')
    return [posts.filter((post) => post !== old), texts, `Deleted “${old.title}”`]
  })
  refreshSite()
}
