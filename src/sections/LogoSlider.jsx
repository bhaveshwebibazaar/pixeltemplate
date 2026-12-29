import {
  Armchair, Baby, Carrot, Gem, Handbag, Headphones, Leaf, Palette, PawPrint,
  Shirt, Smartphone, Sparkles, Store, Wrench, ArrowUpRight,
} from 'lucide-react'
import { getThemes } from '../server/themes'
import ThemeLink from '../components/ThemeLink'

/**
 * Store-type strip — an infinite marquee of the niches Pixel Template themes
 * and presets are built for (taken from the theme/preset list on the
 * Shopify Theme Store). Each pill links to the theme whose category covers
 * that niche. Two copies of the list loop seamlessly at -50%.
 * Hover pauses it; prefers-reduced-motion shows a static wrapped row.
 */
// [label, icon, theme id] — theme chosen by its Theme Store category
const STORE_TYPES = [
  ['Fashion & Apparel', Shirt, 'tenor'],
  ['Grocery & Food', Carrot, 'poco'],
  ['Electronics', Smartphone, 'koto'],
  ['Jewelry', Gem, 'piano'],
  ['Beauty & Cosmetics', Sparkles, 'viola'],
  ['Bags & Accessories', Handbag, 'flute'],
  ['Home & Furniture', Armchair, 'veena'],
  ['Pet Supplies', PawPrint, 'veena'],
  ['Toys & Kids', Baby, 'piano'],
  ['Health & Wellness', Leaf, 'tenor'],
  ['Audio & Speakers', Headphones, 'cello'],
  ['Hardware & Tools', Wrench, 'koto'],
  ['Arts & Decor', Palette, 'piano'],
]

export default function LogoSlider() {
  const { themes } = getThemes()
  const types = STORE_TYPES
    .map(([label, Icon, id]) => ({ label, Icon, theme: themes.find((theme) => theme.id === id) }))
    .filter((type) => type.theme)
  const doubled = [...types, ...types]

  return (
    <section className="ls" aria-labelledby="ls-heading">
      <div className="container">
        <div className="ls-band">
          <div className="ls-intro">
            <span className="ls-icon" aria-hidden="true">
              <Store size={20} strokeWidth={1.8} />
            </span>
            <h2 id="ls-heading" className="ls-title">
              Built for every kind of <span>online store</span>
            </h2>
          </div>

          <div className="ls-mask">
            <ul className="ls-track">
              {doubled.map(({ label, Icon, theme }, i) => {
                const isCopy = i >= types.length
                return (
                  <li key={`${label}-${i}`} aria-hidden={isCopy || undefined}>
                    <ThemeLink
                      className="ls-type"
                      id={theme.id}
                      href={theme.href}
                      content="store-type-strip"
                      tabIndex={isCopy ? -1 : undefined}
                      title={`${theme.name} theme for ${label.toLowerCase()} stores`}
                    >
                      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                      {label}
                      <span className="ls-theme">
                        {theme.name}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </span>
                      <span className="sr-only"> – {theme.name} Shopify theme</span>
                    </ThemeLink>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
