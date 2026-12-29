'use client'

import Link from './Link'
import { ArrowRight, ArrowUpRight, BookOpen, LayoutGrid, LifeBuoy, Megaphone, MessageCircle, MonitorPlay, Newspaper, Sparkles, Star } from 'lucide-react'
import { DESIGNER_URL, PRESET_IMAGE, presetThumb } from '../data/themeShowcase'
import { THEME_ICONS, themeTile } from './themeIcons'
import { withUtm } from '../utils/utm'
import ThemeLink from './ThemeLink'
import { useContent } from './ContentContext'
import { useThemes } from './ThemesContext'


const resourceIcons = {
  cases: BookOpen,
  showcase: LayoutGrid,
  premium: Sparkles,
  blog: Newspaper,
  news: MonitorPlay,
}

// Tile colours for each theme's icon (menu only).

/** Themes mega menu: a short list of featured themes (round logo, name,
 *  niche), a banner of scrolling theme screenshots and a showcase banner. */
function ThemeCards({ onNavigate }) {
  const { themes: themesMenu } = useContent().menu
  const { themes } = useThemes()
  const featured = themesMenu.featured.map((id) => themes.find((t) => t.id === id)).filter(Boolean)
  const { gallery, banner } = themesMenu
  const shot = ([id, p]) => {
    const { presets } = themes.find((t) => t.id === id) ?? themes[0]
    return presetThumb((presets[p] ?? presets[0]).img)
  }

  return (
    <div className="mm-themes">
      <div className="mm-tlist-wrap">
        <p className="mm-eyebrow">Themes</p>
        <ul className="mm-tlist">
          {featured.map((theme) => {
            const Icon = THEME_ICONS[theme.icon]
            return (
              <li key={theme.id}>
                <ThemeLink className="mm-titem" id={theme.id} href={theme.href} content="mega-menu" onClick={onNavigate}>
                  <span className="mm-tlogo" style={themeTile(theme.id)} aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="mm-tcopy">
                    <span className="mm-tname">
                      {theme.name} Theme
                      {theme.badge && <span className="mm-tbadge new-badge">{theme.badge}</span>}
                    </span>
                    <span className="mm-tcat">{theme.category}</span>
                  </span>
                </ThemeLink>
              </li>
            )
          })}
        </ul>
        <Link className="mm-texplore" to="/themes" onClick={onNavigate}>
          Explore all {themes.length} themes <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <Link className="mm-banner mm-banner-light" to={banner.to} onClick={onNavigate}>
        <span className="mm-banner-copy">
          <strong>{banner.title}</strong>
          <span className="mm-banner-cta">{banner.cta} <ArrowRight size={15} aria-hidden="true" /></span>
        </span>
        <span className="mm-banner-browser" aria-hidden="true">
          <span className="mm-banner-bar"><i /><i /><i /></span>
          {(() => {
            const img = shot(banner.shot)
            return <img src={img.src} srcSet={img.srcSet} sizes="420px" width={PRESET_IMAGE.width} height={PRESET_IMAGE.height} alt="" loading="lazy" decoding="async" />
          })()}
        </span>
      </Link>

      <Link className="mm-banner mm-banner-dark" to={gallery.to} onClick={onNavigate} aria-label={gallery.label}>
        <span className="mm-reel" aria-hidden="true">
          {gallery.columns.map((col, c) => (
            <span className="mm-reel-col" key={c}>
              <span className="mm-reel-track">
                {/* the column twice, so the loop is seamless */}
                {[...col, ...col].map((s, i) => {
                  const img = shot(s)
                  return <img key={i} src={img.src} srcSet={img.srcSet} sizes="200px" width={PRESET_IMAGE.width} height={PRESET_IMAGE.height} alt="" loading="lazy" decoding="async" />
                })}
              </span>
            </span>
          ))}
        </span>
      </Link>
    </div>
  )
}

function ServicesCards({ onNavigate }) {
  const { services: servicesMenu } = useContent().menu
  return (
    <div className="mm-services">
      {servicesMenu.map((service) => (
        <article key={service.id}>
          <Link className="mm-service" to={service.to} onClick={onNavigate}>
            <img src={service.image} alt={service.alt} width={service.width} height={service.height} loading="lazy" decoding="async" />
            <span className="mm-service-title">
              {service.title}
              <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </Link>
          {service.extra && (
            <p className="mm-service-extra">
              <Link to={service.extra.to} onClick={onNavigate}>
                {service.extra.label}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              <span className="mm-badge">{service.extra.badge}</span>
            </p>
          )}
        </article>
      ))}
    </div>
  )
}

/** Resources mega menu: numbered resource rows, a red feature card with a
 *  fan of real theme screenshots, and two small cards (rating, contact). */
function ResourcesCards({ onNavigate }) {
  const { resources: resourcesMenu } = useContent().menu
  const { themes } = useThemes()
  const rated = themes.filter((t) => t.reviews)
  const totalReviews = rated.reduce((n, t) => n + t.reviews.total, 0)
  const positive = rated.reduce((n, t) => n + t.reviews.positive, 0)
  const percent = Math.floor((positive / totalReviews) * 100)

  return (
    <div className="mm-resources">
      <ol className="mm-resource-list">
        {resourcesMenu.links.map((item, i) => {
          const Icon = resourceIcons[item.icon] ?? BookOpen
          return (
            <li key={item.id}>
              <Link className="mm-res" to={item.to} onClick={onNavigate}>
                <span className="mm-res-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="mm-res-ico" aria-hidden="true"><Icon size={18} /></span>
                <span className="mm-res-copy">
                  <strong>{item.label}</strong>
                  <span>{item.text}</span>
                </span>
                <ArrowRight className="mm-res-go" size={16} aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ol>

      <Link className="mm-feature" to="/showcase" onClick={onNavigate}>
        <span className="mm-feature-copy">
          <span className="mm-feature-tag"><Sparkles size={13} aria-hidden="true" /> Store inspiration</span>
          <strong>See what merchants build with our themes</strong>
          <span className="mm-feature-cta">Explore the showcase <ArrowRight size={15} aria-hidden="true" /></span>
        </span>
        <span className="mm-fan" aria-hidden="true">
          {resourcesMenu.fan.map(([id, p]) => {
            const { presets } = themes.find((t) => t.id === id) ?? themes[0]
            const img = presetThumb((presets[p] ?? presets[0]).img)
            return (
              <span className="mm-fan-card" key={id}>
                <img src={img.src} srcSet={img.srcSet} sizes="160px" width={PRESET_IMAGE.width} height={PRESET_IMAGE.height} alt="" loading="lazy" decoding="async" />
              </span>
            )
          })}
        </span>
      </Link>

      <div className="mm-res-side">
        <a className="mm-mini mm-mini-rating" href={withUtm(DESIGNER_URL, 'resources-menu')} target="_blank" rel="noopener" onClick={onNavigate}>
          <span className="mm-mini-score">{percent}%<Star size={16} aria-hidden="true" /></span>
          <strong>Positive ratings</strong>
          <span>From {totalReviews}+ merchant reviews on the Shopify Theme Store</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Link className="mm-mini mm-mini-talk" to="/contact" onClick={onNavigate}>
          <span className="mm-mini-ico" aria-hidden="true"><MessageCircle size={18} /></span>
          <strong>Need a hand?</strong>
          <span>Talk to our Shopify experts</span>
          <ArrowUpRight className="mm-mini-go" size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

/** Documents mega menu: a card per theme guide plus a help column with other ways to get support. */
function DocumentsList({ onNavigate }) {
  const { themes } = useThemes()
  return (
    <div className="mm-docs-mega">
      <div className="mm-docs-main">
        <div className="mm-docs-head">
          <strong>Theme documentation</strong>
          <span>Step-by-step guides to set up and customize every Pixel Template theme.</span>
        </div>
        <ul className="mm-doc-grid">
          {themes.filter((theme) => theme.docs).map((theme) => {
            const Icon = THEME_ICONS[theme.icon]
            return (
              <li key={theme.id}>
                <a
                  className="mm-dcard"
                  href={withUtm(theme.docs, 'docs-menu', theme.id)}
                  target="_blank"
                  rel="noopener"
                  onClick={onNavigate}
                >
                  <span className="mm-dtile" style={themeTile(theme.id)} aria-hidden="true">
                    {Icon ? <Icon size={20} /> : <BookOpen size={20} />}
                  </span>
                  <span className="mm-dcopy">
                    <span className="mm-dname">{theme.name} Documents</span>
                    <span className="mm-dcat">{theme.category}</span>
                  </span>
                  <ArrowUpRight className="mm-dgo" size={16} aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>

      <aside className="mm-docs-help">
        <span className="mm-docs-help-ico" aria-hidden="true"><LifeBuoy size={22} /></span>
        <strong>Can’t find an answer?</strong>
        <span>Our team helps with setup, settings and customization.</span>
        <Link className="mm-docs-btn" to="/contact" onClick={onNavigate}>
          Contact support <ArrowRight size={15} aria-hidden="true" />
        </Link>
        <ul className="mm-docs-links">
          <li><Link to="/news" onClick={onNavigate}><Megaphone size={15} aria-hidden="true" /> Theme updates & release notes</Link></li>
          <li><Link to="/blog" onClick={onNavigate}><Newspaper size={15} aria-hidden="true" /> Shopify guides on our blog</Link></li>
        </ul>
      </aside>
    </div>
  )
}

const panels = {
  themes: ThemeCards,
  services: ServicesCards,
  resources: ResourcesCards,
  documents: DocumentsList,
}

export default function MegaPanel({ id, onNavigate }) {
  const Panel = panels[id]
  if (!Panel) return null
  return (
    <div className="mm mm-wide" id={`mm-${id}`} role="region" aria-label={`${id} menu`}>
      <div className="container mm-inner">
        <Panel onNavigate={onNavigate} />
      </div>
    </div>
  )
}
