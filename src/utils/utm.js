// UTM tagging for outbound links.
// Only links to Pixel Template-owned or Shopify Theme Store pages are tagged;
// internal links, mailto:, tel:, WhatsApp and images are returned unchanged.
//
//   utm_source=pixeltemplate  utm_medium=website
//   utm_campaign=<theme id, e.g. tenor>  (given, or worked out from the URL; "all-themes" for the
//                                         designer page, "pixel-template" otherwise)
//   utm_content=<where on the page the click happened, e.g. hero-cta>

const SOURCE = 'pixeltemplate'
const MEDIUM = 'website'

const isTracked = (host) =>
  host === 'themes.shopify.com' ||
  host.endsWith('.myshopify.com') ||
  host === 'webibazaar.gitbook.io' ||
  host === 'www.webibazaar.com' ||
  host === 'webibazaar.com'

function campaignFor(url) {
  const path = url.pathname
  if (url.hostname === 'themes.shopify.com') {
    if (path.startsWith('/designers/')) return 'all-themes'
    const m = path.match(/^\/themes\/([^/]+)/)
    if (m) return m[1]
  }
  const doc = path.match(/^\/([a-z]+)-documentation/) || path.match(/\/([a-z]+)-doc\b/)
  if (doc) return doc[1]
  return 'pixel-template'
}

/** Add UTM parameters to an outbound link. `content` names the spot on the page;
 *  `themeId` is needed for demo stores, whose address does not name the theme. */
export function withUtm(href, content, themeId) {
  if (typeof href !== 'string' || !/^https?:\/\//.test(href)) return href
  let url
  try {
    url = new URL(href)
  } catch {
    return href
  }
  if (!isTracked(url.hostname)) return href
  const params = {
    utm_source: SOURCE,
    utm_medium: MEDIUM,
    utm_campaign: themeId ?? campaignFor(url),
    utm_content: content,
  }
  for (const [key, value] of Object.entries(params)) {
    if (value && !url.searchParams.has(key)) url.searchParams.set(key, value)
  }
  return url.toString()
}
