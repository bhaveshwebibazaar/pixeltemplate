'use client'

import Container from '../components/Container'
import { Store } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import InfiniteImageSlider from '../components/InfiniteImageSlider'
import { useContent } from '../components/ContentContext'
import { DESIGNER_URL, PRESET_IMAGE, presetThumb } from '../data/themeShowcase'
import { fromThemes } from '../components/ThemesContext'
import { usePhone } from '../utils/usePhone'
import { withUtm } from '../utils/utm'

/**
 *
 * Centered promo copy over a full-bleed infinite preview marquee.
 * All styling is scoped to .ssd-* / .iis-* so other sections stay intact.
 */

// Every preset of every Pixel Template theme, interleaved so neighbouring cards
// come from different themes (Tenor, Poco, Flute, Lyra, …).
const usePreviews = fromThemes(({ themes }) => {
  const lists = themes.map((theme) =>
    theme.presets.map((preset) => ({
      id: `${theme.id}-${preset.name.toLowerCase()}`,
      ...presetThumb(preset.img),
      width: PRESET_IMAGE.width,
      height: PRESET_IMAGE.height,
      alt: `${preset.name} layout of the ${theme.name} Shopify theme, homepage screenshot`,
      label: `View the ${preset.name} preset of the ${theme.name} theme`,
      to: theme.path, // details page on this site, when the theme has one
      href: withUtm(preset.href, 'store-setup-slider', theme.id),
    })),
  )
  const longest = Math.max(...lists.map((list) => list.length))
  const all = Array.from({ length: longest }, (_, i) => lists.map((list) => list[i]))
    .flat()
    .filter(Boolean)
  // start the slider at card 11; cards 1–10 move to the end
  const previews = [...all.slice(10), ...all.slice(0, 10)]
  const half = Math.ceil(previews.length / 2)
  // phones show the previews in two rows
  return { oneRow: [previews], twoRows: [previews.slice(0, half), previews.slice(half)] }
})

export default function StoreSetup() {
  const { storeSetup: copy } = useContent()
  const { oneRow, twoRows } = usePreviews()
  const rows = usePhone() ? twoRows : oneRow

  return (
    <section className="ssd-section" aria-labelledby="ssd-heading">
      <div className="ssd-glow" aria-hidden="true" />

      <Container className="ssd-copy">
        <SectionHeading
          align="center"
          id="ssd-heading"
          eyebrow={copy.eyebrow}
          icon={Store}          
          title={<>{copy.title} <span className="msn-hl">{copy.titleAccent}</span> {copy.titleEnd}</>}
          text={copy.text}
        />
        <a className="button button-primary ssd-cta" href={withUtm(DESIGNER_URL, 'store-setup-cta')} target="_blank" rel="noopener">
          Explore our theme
        </a>
      </Container>

      {rows.map((images, row) => (
        <InfiniteImageSlider
          key={`${rows.length}-${row}`}
          className="ssd-slider"
          itemClassName="ssd-card"
          images={images}
          copies={2}
          sizes="(max-width: 680px) 45vw, (max-width: 1024px) 30vw, 20vw"
          secondsPerCard={6}
          reverse={row === 1}
        />
      ))}
    </section>
  )
}
