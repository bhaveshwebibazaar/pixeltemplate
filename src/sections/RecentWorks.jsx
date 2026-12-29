import { ArrowUpRight, BriefcaseBusiness, Layers, Sparkles } from 'lucide-react'
import ThemeLink from '../components/ThemeLink'
import SectionHeading from '../components/SectionHeading'
import { PRESET_IMAGE, presetImage } from '../data/themeShowcase'
import { getThemes } from '../server/themes'

/**
 * Our Recent Works — bento grid of browser-framed theme previews.
 * The first theme is featured (2×2 on desktop). Hovering a card slowly
 * scrolls its full homepage screenshot. No JS carousel: pure CSS layout.
 */

function WorkCard({ work, featured }) {
  const [preset] = work.presets
  const img = presetImage(preset.img)
  return (
    <li className={`rw-card${featured ? ' is-featured' : ''}`}>
      <ThemeLink className="rw-link" id={work.id} href={work.href} content="recent-works">
        <div className="rw-browser" aria-hidden="true">
          <span className="rw-dots"><i /><i /><i /></span>
          <span className="rw-url">{new URL(preset.demo).host}</span>
        </div>

        <div className="rw-shot">
          <img
            src={img.src}
            srcSet={img.srcSet}
            sizes={featured ? '(max-width: 680px) 86vw, (max-width: 1024px) 92vw, 760px' : '(max-width: 680px) 86vw, (max-width: 1024px) 46vw, 380px'}
            width={PRESET_IMAGE.width}
            height={PRESET_IMAGE.height}
            alt={`${work.name} Shopify theme homepage by Pixel Template, built for ${work.category.toLowerCase()} stores`}
            loading="lazy"
            decoding="async"
            draggable="false"
          />
          {work.badge && (
            <span className="rw-badge new-badge">
              <Sparkles size={13} aria-hidden="true" />
              {work.badge}
            </span>
          )}
        </div>

        <div className="rw-meta">
          <div className="rw-text">
            <h3>
              {work.name}
              <span className="rw-price">{work.price}</span>
            </h3>
            <p>{work.category}</p>
            {featured && <p className="rw-desc">{work.description}</p>}
          </div>
          <span className="rw-go" aria-hidden="true">
            <ArrowUpRight size={20} strokeWidth={2} />
          </span>
        </div>

        {featured && (
          <span className="rw-presets">
            <Layers size={14} aria-hidden="true" />
            {work.presets.length} {work.presets.length === 1 ? 'preset' : 'presets'}
          </span>
        )}
      </ThemeLink>
    </li>
  )
}

export default function RecentWorks({ copy }) {
  return (
    <section className="rw" aria-labelledby="rw-heading">
      <div className="rw-bg" aria-hidden="true" />
      <div className="container">
        <div className="rw-head">
          <SectionHeading
            id="rw-heading"
            eyebrow={copy.eyebrow}
            icon={BriefcaseBusiness}
            title={copy.title}
            text={copy.text}
          />          
        </div>

        <ul className="rw-grid">
          {getThemes().themes.map((work, index) => (
            <WorkCard key={work.id} work={work} featured={index === 0} />
          ))}
        </ul>
      </div>
    </section>
  )
}
