import { cache } from 'react'
import { readContent } from './content'

/** Texts of the site from public/data. Client components get them with useContent() (src/components/ContentContext.jsx). */

/** {days} and {commission} in the texts are replaced by `claimDays` and `affiliate.commission` of pages.json. */
function fill(value, numbers) {
  if (typeof value === 'string') return value.replaceAll('{days}', numbers.claimDays).replaceAll('{commission}', numbers.affiliate.commission)
  if (Array.isArray(value)) return value.map((item) => fill(item, numbers))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fill(item, numbers)]))
  return value
}
const filled = (value) => fill(value, readContent('pages'))

/** Affiliate, Buy More Pay Less, Free Perks and Theme Setup pages: public/data/pages.json */
export const getPages = cache(() => filled(readContent('pages')))

export const getPolicy = (id) => filled(readContent('policies')[id])

/** What every page needs: header, footer, popup and contact details. */
export const getShared = cache(() => {
  const { contact, announcement, footer, popup } = readContent('settings')
  const { claimDays, freePerks } = getPages()
  return {
    contact,
    announcement,
    footer,
    menu: readContent('menu'),
    claimDays,
    popup: { ...filled(popup), perks: freePerks.perks.map(({ id, icon, title, short }) => ({ id, icon, title, short })) },
    contactSection: readContent('site').contactSection,
  }
})

/** Reviews copied word for word from the Shopify Theme Store; `source` links back to them. */
export function getTestimonials() {
  const { reviews, ...heading } = readContent('testimonials')
  return {
    ...heading,
    reviews: reviews.map(({ theme, store, date, text }) => ({
      theme: theme[0].toUpperCase() + theme.slice(1),
      store,
      date,
      text,
      source: `https://themes.shopify.com/themes/${theme}/presets/${theme}#reviews`,
    })),
  }
}

/** Texts of the home page sections, by section. */
export const getHome = () => ({
  ...readContent('site'),
  testimonials: getTestimonials(),
  videoTestimonials: readContent('video-testimonials'),
  salesFeatures: readContent('sales-features'),
})
