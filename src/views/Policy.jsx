import Link from '../components/Link'
import { ArrowRight, ArrowUpRight, BookOpen, Check, Eye, FileText, KeyRound, LifeBuoy, Mail, MessageCircle, Phone, Store, X } from 'lucide-react'
import { contactLinks } from '../data/contact'
import { withIcons } from '../data/pages'
import { getPolicy, getShared } from '../server/site'
import './Policy.css'

/**
 * Support Policy and Refund Policy pages (`id`: "support" or "refund").
 * All texts: public/data/policies.json ({days} = claimDays in pages.json).
 */
const ICONS = { FileText, LifeBuoy, BookOpen, Mail, Store, Eye, KeyRound }

function PolicyLink({ link }) {
  if (link.to) return <Link className="plc-link" to={link.to}>{link.label} <ArrowRight size={16} aria-hidden="true" /></Link>
  return (
    <a className="plc-link" href={link.href} target="_blank" rel="noopener">
      {link.label} <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

export default function Policy({ id }) {
  const policy = getPolicy(id)
  const { EMAIL, PHONE_DISPLAY, PHONE_HREF, WHATSAPP_MESSAGE } = contactLinks(getShared().contact)

  return (
    <main className="plc">
      <section className="plc-hero">
        <div className="container">
          <span className="plc-eyebrow"><FileText size={15} aria-hidden="true" /> {policy.label}</span>
          <h1>{policy.title} <span className="px-hl is-low">{policy.titleAccent}</span></h1>
          <p>{policy.intro}</p>
          <p className="plc-date">Last updated: <time dateTime={policy.updated}>{new Date(`${policy.updated}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time></p>
        </div>
      </section>

      <div className="container">
        <ul className="plc-highlights">
          {withIcons(policy.highlights, ICONS).map(({ Icon, title, text }) => (
            <li key={title}>
              <span className="plc-tile" aria-hidden="true"><Icon size={20} /></span>
              <div><strong>{title}</strong><p>{text}</p></div>
            </li>
          ))}
        </ul>

        <div className="plc-layout">
          <nav className="plc-toc" aria-label="On this page">
            <strong>On this page</strong>
            <ol>
              {policy.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}
            </ol>
          </nav>

          <div className="plc-body">
            {policy.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="plc-section">
                <h2><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{s.title}</h2>
                {s.text?.map((t) => <p key={t}>{t}</p>)}
                {s.items && (
                  <ul className={`plc-list${s.style ? ` is-${s.style}` : ''}`}>
                    {s.items.map((t) => (
                      <li key={t}><span aria-hidden="true">{s.style === 'no' ? <X size={13} strokeWidth={3} /> : <Check size={13} strokeWidth={3} />}</span>{t}</li>
                    ))}
                  </ul>
                )}
                {s.note && <p className="plc-note">{s.note}</p>}
                {s.link && <PolicyLink link={s.link} />}
              </section>
            ))}

            <aside className="plc-help">
              <div>
                <h2>Still have a question?</h2>
                <p>Our team is happy to explain anything on this page.</p>
              </div>
              <ul>
                <li><a href={`mailto:${EMAIL}`}><Mail size={16} aria-hidden="true" /> {EMAIL}</a></li>
                <li><a href={PHONE_HREF}><Phone size={16} aria-hidden="true" /> {PHONE_DISPLAY}</a></li>
                <li><a href={WHATSAPP_MESSAGE} target="_blank" rel="noopener"><MessageCircle size={16} aria-hidden="true" /> WhatsApp<span className="sr-only"> (opens in a new tab)</span></a></li>
              </ul>
            </aside>
          </div>
        </div>
      </div>
    </main>
  )
}
