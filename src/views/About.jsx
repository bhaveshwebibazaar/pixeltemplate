import Link from '../components/Link'
import { ArrowRight, ArrowUpRight, Gauge, Grid3x3, Heart, LayoutTemplate, LifeBuoy, MapPin, SlidersHorizontal, Sparkles, Store, Users } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import Mission from '../sections/Mission'
import ContactBanner from '../sections/ContactBanner'
import { readContent } from '../server/content'
import { getThemes } from '../server/themes'
import { withIcons } from '../data/pages'
import { contactLinks } from '../data/contact'
import { getShared } from '../server/site'
import { releases } from '../data/themeReleases'
import { PRESET_IMAGE, presetThumb } from '../data/themeShowcase'
import './About.css'

/**
 * About us. Texts: public/data/about.json. The numbers are counted from the
 * site's own data (themes, presets, release notes); the stats block and the
 * contact block are the home page's.
 */
const year = releases[0].date.slice(0, 4) // newest first
const UPDATES = releases.filter((r) => r.date.startsWith(year)).length

// Hero mosaic, 5 x 5 squares: a number is a theme (its main screenshot),
// k = black, g = grey, l = light grey, . = empty
const MOSAIC = [
  '.', 0, 'k', 1, 'l',
  2, 'g', 3, 'l', 'k',
  'k', 4, 'l', 5, 'g',
  'l', 'k', 6, 'g', 7,
  'g', 8, 'l', 'k', '.',
]

function Mosaic({ themes }) {
  return (
    <div className="abt-mosaic" aria-hidden="true">
      {MOSAIC.map((cell, i) => {
        const theme = themes[cell]
        if (!theme) return <span key={i} className={cell === '.' || typeof cell === 'number' ? 'is-empty' : `is-${cell}`} />
        const img = presetThumb(theme.presets[0].img)
        return (
          <span key={i} className="is-shot">
            <img src={img.src} srcSet={img.srcSet} sizes="120px" width={PRESET_IMAGE.width} height={PRESET_IMAGE.height} alt="" decoding="async" />
          </span>
        )
      })}
    </div>
  )
}

const title = (s) => <>{s.title} <span className="px-hl">{s.titleAccent}</span></>

export default function About() {
  const about = readContent('about')
  const { hero, story, values, work, office } = about
  const { contact } = getShared()
  const VALUES = withIcons(values.items, { Grid3x3, Gauge, SlidersHorizontal, LifeBuoy })
  const { themes } = getThemes()
  const NUMBERS = { themes: themes.length, presets: themes.reduce((n, t) => n + t.presets.length, 0), updates: UPDATES }
  const stores = readContent('showcase')
  const shown = about.stores.slugs.map((slug) => stores.find((s) => s.slug === slug)).filter(Boolean)

  return (
    <main className="abt">
      <section className="abt-hero">
        <div className="container abt-hero-grid">
          <div>
            <span className="abt-pill"><Users size={15} aria-hidden="true" /> {hero.eyebrow}</span>
            <h1>{hero.title} <span className="px-hl is-low">{hero.titleAccent}</span></h1>
            <p>{hero.text}</p>
            <div className="abt-cta">
              <Link className="abt-button" to={hero.primary.to}>{hero.primary.label} <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link className="abt-link" to={hero.secondary.to}>{hero.secondary.label}</Link>
            </div>
          </div>
          <Mosaic themes={themes} />
        </div>
      </section>

      <section className="abt-section" aria-labelledby="abt-story">
        <div className="container abt-story">
          <SectionHeading id="abt-story" eyebrow={story.eyebrow} icon={Sparkles} title={title(story)} />
          <div>
            {story.text.map((t) => <p key={t}>{t}</p>)}
            <dl className="abt-facts">
              {story.facts.map((f) => (
                <div key={f.value}><dt>{f.label.replace('{year}', year)}</dt><dd>{NUMBERS[f.value]}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="abt-section is-grey" aria-labelledby="abt-values">
        <div className="container">
          <SectionHeading id="abt-values" align="center" eyebrow={values.eyebrow} icon={Heart} title={title(values)} />
          <ul className="abt-values">
            {VALUES.map(({ Icon, title: name, text }) => (
              <li key={name}>
                <span className="abt-tile" aria-hidden="true"><Icon size={22} strokeWidth={1.8} /></span>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Mission />

      <section className="abt-section" aria-labelledby="abt-work">
        <div className="container abt-work">
          <SectionHeading id="abt-work" eyebrow={work.eyebrow} icon={LayoutTemplate} title={title(work)} dots />
          <ul>
            {work.items.map((item) => (
              <li key={item.title}>
                <Link to={item.to}>
                  <span><strong>{item.title}</strong><span>{item.text}</span></span>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="abt-section is-grey" aria-labelledby="abt-stores">
        <div className="container">
          <div className="abt-stores-head">
            <SectionHeading id="abt-stores" eyebrow={about.stores.eyebrow} icon={Store} title={title(about.stores)} text={about.stores.text} />
            <Link className="abt-button" to={about.stores.link.to}>{about.stores.link.label} <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <ul className="abt-stores">
            {shown.map((s) => (
              <li key={s.slug}>
                <a href={s.url} target="_blank" rel="noopener">
                  <img src={s.img} width="640" height="800" alt="" loading="lazy" decoding="async" />
                  <strong>{s.name}</strong>
                  <span>{s.text}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="abt-section" aria-labelledby="abt-office">
        <div className="container abt-office">
          <SectionHeading id="abt-office" eyebrow={office.eyebrow} icon={MapPin} title={title(office)} text={office.text} />
          <address>
            <span className="abt-tile" aria-hidden="true"><MapPin size={22} strokeWidth={1.8} /></span>
            <p>{contact.address.map((line) => <span key={line}>{line}</span>)}</p>
            <a className="abt-link" href={contactLinks(contact).DIRECTIONS} target="_blank" rel="noopener">{office.link}<span className="sr-only"> (opens in a new tab)</span></a>
          </address>
        </div>
      </section>

      <ContactBanner />
    </main>
  )
}
