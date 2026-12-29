import Link from '../components/Link'
import { ArrowUpRight, Award, Check, Funnel, Handshake, MonitorSmartphone, MousePointer2, Palette, Puzzle, TrendingUp, Zap } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { getThemes } from '../server/themes'

/**
 * "A theme for every ambition" — bento grid of six feature cards.
 * Each card has a small CSS/SVG illustration (decorative, aria-hidden)
 * that animates a little on hover. No images, no JS.
 */

function ResponsiveVisual() {
  return (
    <div className="tfa-devices">
      <div className="tfa-laptop">
        <span className="tfa-bar" />
        <span className="tfa-hero-block" />
        <span className="tfa-row"><i /><i /><i /></span>
      </div>
      <div className="tfa-phone">
        <span className="tfa-hero-block" />
        <span className="tfa-row"><i /><i /></span>
      </div>
    </div>
  )
}

function SpeedVisual() {
  return (
    <div className="tfa-gauge">
      <svg viewBox="0 0 120 70" width="150" height="88">
        <defs>
          <linearGradient id="tfa-speed" x1="10" y1="0" x2="110" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#b9e8cf" />
            <stop offset=".55" stopColor="#5cc493" />
            <stop offset="1" stopColor="#1f8a5b" />
          </linearGradient>
        </defs>
        <path d="M10 62a50 50 0 0 1 100 0" className="tfa-gauge-track" />
        <path d="M10 62a50 50 0 0 1 100 0" className="tfa-gauge-fill" pathLength="100" />
        <line x1="60" y1="62" x2="60" y2="24" className="tfa-needle" />
        <circle cx="60" cy="62" r="5" className="tfa-hub" />
      </svg>
      <span className="tfa-gauge-label"><Zap size={13} /> Fast load</span>
    </div>
  )
}

function CustomVisual() {
  return (
    <div className="tfa-blocks">
      <i /><i className="is-hot" /><i /><i />
      <MousePointer2 className="tfa-cursor" size={22} />
    </div>
  )
}

function CroVisual() {
  return (
    <div className="tfa-chart">
      {[38, 52, 46, 68, 84].map((h, i) => <i key={i} style={{ '--h': `${h}%`, '--i': i }} />)}
      <span className="tfa-trend"><TrendingUp size={14} /> Conversions</span>
    </div>
  )
}

function ExpertVisual() {
  const { themes } = getThemes()
  return (
    <div className="tfa-medal">
      <span className="tfa-medal-ring"><Award size={30} strokeWidth={1.6} /></span>
      <span className="tfa-chip">{themes.length} premium themes</span>
      <span className="tfa-chip">{themes.reduce((sum, theme) => sum + theme.presets.length, 0)} ready presets</span>
    </div>
  )
}

function SupportVisual() {
  return (
    <div className="tfa-chat">
      <span className="tfa-msg is-in">Can you help me set up my mega menu?</span>
      <span className="tfa-msg is-out">Sure! It’s done and live on your store <Check size={13} /></span>
      <span className="tfa-typing"><i /><i /><i /></span>
    </div>
  )
}

// texts: public/data/site.json (`whyUs`); icon, drawing, colour (.is-* in the CSS) and width follow the order below
const LOOKS = [
  { Icon: MonitorSmartphone, Visual: ResponsiveVisual, tone: 'blue', wide: true },
  { Icon: Zap, Visual: SpeedVisual, tone: 'mint' },
  { Icon: Puzzle, Visual: CustomVisual, tone: 'lavender' },
  { Icon: Funnel, Visual: CroVisual, tone: 'lavender' },
  { Icon: Award, Visual: ExpertVisual, tone: 'butter' },
  { Icon: Handshake, Visual: SupportVisual, tone: 'sky', wide: true },
]

export default function ThemeShowcase({ copy }) {
  const FEATURES = copy.items.map((item, i) => ({ ...item, ...LOOKS[i % LOOKS.length] }))
  return (
    <section className="section theme-section tfa" aria-labelledby="tfa-heading">
      <div className="container">
        <div className="section-topline">
          <SectionHeading
            id="tfa-heading"
            eyebrow={copy.eyebrow}
            icon={Palette}
            title={copy.title}
            text={copy.text}
          />
          <Link className="tfa-all" to="/themes">
            View all themes <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <ul className="tfa-grid">
          {FEATURES.map(({ tag, title, text, Icon, Visual, tone, wide }) => (
            <li key={title} className={`tfa-card is-${tone}${wide ? ' is-wide' : ''}`}>
              <div className="tfa-visual" aria-hidden="true"><Visual /></div>
              <div className="tfa-copy">
                <span className="tfa-meta">
                  <span className="tfa-icon"><Icon size={18} strokeWidth={2} aria-hidden="true" /></span>
                  {tag}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
