/** All Pixel Template themes on the Shopify Theme Store ("Explore our theme" buttons). */
export const DESIGNER_URL = 'https://themes.shopify.com/designers/webibazaar'
const CDN = 'https://cdn.shopify.com/theme-store/'

export const PRESET_IMAGE = { width: 2000, height: 2496 }

// Photos uploaded in the admin panel are kept in two sizes: name.webp (1600 wide) and name-640.webp.
const uploaded = (path) => {
  const small = path.replace(/\.webp$/, '-640.webp')
  return { src: small, srcSet: `${small} 640w, ${path} 1600w` }
}

/** Responsive src/srcSet for a preset screenshot (Shopify CDN resizes + serves WebP/AVIF). */
export function presetImage(id) {
  if (id.startsWith('/')) return uploaded(id)
  const url = (w) => `${CDN}${id}?width=${w}`
  return {
    src: url(900),
    srcSet: [600, 900, 1200, 1600].map((w) => `${url(w)} ${w}w`).join(', '),
  }
}

/** Small srcSet for marquee cards (~260–400px wide on screen). */
export function presetThumb(id) {
  if (id.startsWith('/')) return uploaded(id)
  const url = (w) => `${CDN}${id}?width=${w}`
  return {
    src: url(480),
    srcSet: [320, 480, 640, 800].map((w) => `${url(w)} ${w}w`).join(', '),
  }
}
