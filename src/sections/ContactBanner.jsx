'use client'

import Link from '../components/Link'
import { ArrowUpRight, Headset, Mail, MessageCircle, Phone, Ticket } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { fromContent, useContent } from '../components/ContentContext'
import { contactLinks } from '../data/contact'

/**
 * Contact section — light panel with four ways to reach the team,
 * styled to sit between the Testimonials section and the footer.
 * Contact details: public/data/settings.json, texts: `contactSection` in public/data/site.json.
 * Styles are scoped to .ccb*.
 */

const useChannels = fromContent(({ contact }) => {
  const { EMAIL, PHONE_DISPLAY, PHONE_HREF, WHATSAPP } = contactLinks(contact)
  const [mailbox, domain] = EMAIL.split('@')
  return [
    {
      id: 'whatsapp',
      Icon: MessageCircle,
      title: 'WhatsApp chat',
      detail: 'Chat with our team',
      href: WHATSAPP,
      external: true,
    },
    { id: 'email', Icon: Mail, title: 'Email us', detail: <>{mailbox}@<wbr />{domain}</>, href: `mailto:${EMAIL}` },
    { id: 'phone', Icon: Phone, title: 'Call us', detail: PHONE_DISPLAY, href: PHONE_HREF },
    { id: 'ticket', Icon: Ticket, title: 'Create a ticket', detail: 'Send us your request', to: '/contact' },
  ]
})

function Channel({ id, Icon, title, detail, href, to, external }) {
  const body = (
    <>
      <span className="ccb-ico"><Icon size={22} strokeWidth={1.9} aria-hidden="true" /></span>
      <span className="ccb-ch-text">
        <strong>{title}</strong>
        <span>{detail}</span>
      </span>
      <ArrowUpRight className="ccb-go" size={18} aria-hidden="true" />
      {external && <span className="ccb-sr"> (opens in a new tab)</span>}
    </>
  )
  const className = `ccb-ch ccb-${id}`
  return to ? (
    <Link className={className} to={to}>{body}</Link>
  ) : (
    <a className={className} href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>{body}</a>
  )
}

export default function ContactBanner() {
  const { contactSection: copy } = useContent()
  const channels = useChannels()
  return (
    <section className="ccb" aria-labelledby="ccb-heading">
      <div className="container">
        <div className="ccb-panel">
          <span className="ccb-orb" aria-hidden="true" />

          <div className="ccb-copy">
            <SectionHeading
              id="ccb-heading"
              eyebrow={copy.eyebrow}
              icon={Headset}
              title={copy.title}
              text={copy.text}
            />
          </div>

          <ul className="ccb-list">
            {channels.map((c) => (
              <li key={c.id}><Channel {...c} /></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
