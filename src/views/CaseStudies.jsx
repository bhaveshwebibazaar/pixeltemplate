import Link from '../components/Link'
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Globe2, Languages, Layers, Store } from 'lucide-react'
import { readContent } from '../server/content'
import { getThemes } from '../server/themes'
import ThemeLink from '../components/ThemeLink'

/** Case studies: how real merchants use Pixel Template themes on live stores (public/data/case-studies.json).
 *  Only public, checkable facts. Add results or quotes only with the merchant's permission. */

export default function CaseStudies() {
  const caseStudies = readContent('case-studies')
  const { themes } = getThemes()
  const fan = caseStudies.slice(0, 3)

  return (
    <main className="cst">
      <section className="cst-hero">
        <div className="container cst-hero-grid">
          <div className="cst-hero-copy">
            <span className="cst-eyebrow"><BookOpen size={15} aria-hidden="true" /> Case studies</span>
            <h1>How real stores<br /><span className="px-hl is-split"><span>sell with</span> <br /><span>our themes</span></span></h1>
            <p>A closer look at live Shopify stores built on Pixel Template themes: what they sell, where they sell, and how they set up their homepage.</p>
            <a className="cst-btn" href="#cst-list">Read the stories <ArrowRight size={17} aria-hidden="true" /></a>
          </div>
          <div className="cst-fan" aria-hidden="true">
            {fan.map((c) => <img key={c.slug} src={c.img} alt="" width="640" height="800" decoding="async" />)}
          </div>
        </div>
      </section>

      <nav className="cst-index" aria-label="Case studies">
        <div className="container">
          <ol>
            {caseStudies.map((c, i) => (
              <li key={c.slug}><a href={`#${c.slug}`}><b>{String(i + 1).padStart(2, '0')}</b>{c.name}</a></li>
            ))}
          </ol>
        </div>
      </nav>

      <div className="container cst-list" id="cst-list">
        {caseStudies.map((c, i) => {
          const theme = themes.find((t) => t.id === c.theme)
          const host = new URL(c.url).hostname.replace(/^www\./, '')
          return (
            <article className={`cst-case${i % 2 ? ' is-flip' : ''}`} id={c.slug} key={c.slug} aria-labelledby={`${c.slug}-t`}>
              <a className="cst-shot" href={c.url} target="_blank" rel="noopener nofollow" tabIndex={-1} aria-hidden="true">
                <span className="cst-bar"><i /><i /><i /><em>{host}</em></span>
                <span className="cst-frame"><img src={c.img} alt="" width="640" height="800" loading="lazy" decoding="async" /></span>
                {theme && <span className="cst-theme-tag"><Layers size={14} /> {theme.name} theme</span>}
              </a>

              <div className="cst-copy">
                <span className="cst-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="cst-industry">{c.industry}</span>
                <h2 id={`${c.slug}-t`}>{c.name}</h2>
                <p className="cst-intro">{c.intro}</p>

                <dl className="cst-facts">
                  <div><dt><Store size={15} aria-hidden="true" /> Industry</dt><dd>{c.industry}</dd></div>
                  <div><dt><Globe2 size={15} aria-hidden="true" /> Market</dt><dd>{c.market}</dd></div>
                  <div><dt><Languages size={15} aria-hidden="true" /> Language</dt><dd>{c.language}</dd></div>
                  {theme && <div><dt><Layers size={15} aria-hidden="true" /> Theme</dt><dd>{theme.name}</dd></div>}
                </dl>

                <h3>What stands out on their homepage</h3>
                <ul className="cst-points">
                  {c.highlights.map((h) => <li key={h}><CheckCircle2 size={18} aria-hidden="true" />{h}</li>)}
                </ul>

                <div className="cst-actions">
                  <a className={`cst-btn${i % 2 ? ' cst-btn-ghost' : ''}`} href={c.url} target="_blank" rel="noopener nofollow">
                    Visit {c.name}<span className="sr-only"> (opens in a new tab)</span> <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                  {theme && <ThemeLink className="cst-link" id={theme.id} href={theme.href} content="case-study">
                    Explore the {theme.name} theme
                  </ThemeLink>}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <section className="container cst-cta">
        <div>
          <h2>Want your store featured here?</h2>
          <p>If your store runs on a Pixel Template theme, tell us about it. We would love to share your story with other merchants.</p>
        </div>
        <div className="cst-cta-actions">
          <Link className="cst-btn cst-btn-light" to="/contact">Share your story <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link className="cst-btn cst-btn-ghost" to="/showcase">See all stores</Link>
        </div>
      </section>
    </main>
  )
}
