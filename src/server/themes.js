import { cache } from 'react'
import { readContent } from './content'

// Themes, prices and presets: public/data/themes.json. Reviews: public/data/theme-reviews.json.
// A preset's `image` is the id of its full-page desktop screenshot on Shopify's CDN (2000×2496),
// or the address of a photo uploaded in the admin panel (/images/themes/…).
// `icon` is a name from src/components/themeIcons.jsx.
const STORE = 'https://themes.shopify.com/themes'

/** All theme content as the pages use it. Client components get the same with useThemes(). */
export const getThemes = cache(() => {
  const content = readContent('themes')
  const reviews = readContent('theme-reviews')
  const details = readContent('theme-details')
  return {
    ...content,
    themes: content.themes.map(({ id, presets, ...data }) => {
      const { items, ...score } = reviews[id] ?? {} // the review texts are only on the home page: getThemeReviews()
      return {
        id,
        // its page on this site, or null when it has none (then links open the Shopify Theme Store).
        // A theme gets a page as soon as it has an entry in public/data/theme-details.json.
        path: Object.hasOwn(details, id) ? `/themes/${id}` : null,
        href: `${STORE}/${id}/presets/${id}`,
        reviewsHref: `${STORE}/${id}/presets/${id}#reviews`,
        reviews: items ? score : null,
        ...data,
        presets: presets.map(({ name, image, demo }) => ({
          name,
          img: image,
          demo,
          href: `${STORE}/${id}/presets/${name.toLowerCase()}`,
        })),
      }
    }),
  }
})

/** Review texts by theme id. */
export const getThemeReviews = () => Object.fromEntries(
  Object.entries(readContent('theme-reviews')).map(([id, reviews]) => [id, reviews?.items ?? []]),
)
