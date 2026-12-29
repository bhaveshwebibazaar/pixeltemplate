'use client'

import { useEffect, useRef } from 'react'
import Link from './Link'
import { usePath } from '../utils/usePath'
import { ArrowRight, CalendarClock, LayoutTemplate, RefreshCw, SearchCheck, X } from 'lucide-react'
import { withIcons } from '../data/pages'
import { fromContent } from './ContentContext'

/**
 * Free Perks offer popup. The perks are the same ones the Free Perks Hub lists;
 * its texts and timing are `popup` in public/data/settings.json:
 *   enabled        true / false
 *   delaySeconds   how long a visitor is on a page before it opens
 */
const usePopup = fromContent(({ popup, claimDays }) => ({ popup, CLAIM_DAYS: claimDays, PERKS: withIcons(popup.perks, { LayoutTemplate, RefreshCw, SearchCheck }) }))

// Once per site load: a refresh or a new visit shows it again, moving between pages does not.
let shown = false

export default function OfferPopup() {
  const { popup, PERKS, CLAIM_DAYS } = usePopup()
  const ref = useRef(null)
  const pathname = usePath()

  useEffect(() => {
    const dialog = ref.current
    // The Free Perks page is the offer itself.
    if (!popup.enabled || pathname === '/free-perks' || shown) return undefined
    let timer
    const open = () => {
      // never interrupt someone who is filling in a form
      if (document.activeElement?.matches('input, textarea, select')) { timer = setTimeout(open, 5000); return }
      shown = true
      dialog.showModal()
      dialog.focus()
    }
    timer = setTimeout(open, popup.delaySeconds * 1000)
    return () => clearTimeout(timer)
  }, [pathname, popup])

  const close = () => ref.current.close()

  return (
    // a click on the dialog element itself is a click on the backdrop: .ofp-body covers the rest
    <dialog ref={ref} className="ofp" tabIndex={-1} aria-labelledby="ofp-title" onClick={(e) => { if (e.target === ref.current) close() }}>
      <div className="ofp-body">
        <img className="ofp-logo" src="/brand/pixel-template-logo.svg" width="466" height="80" alt="Pixel Template" loading="lazy" />
        <h2 id="ofp-title">{popup.title} <span>{popup.titleAccent}</span></h2>

        <div className="ofp-card">
          <div className="ofp-card-top">
            <span>{popup.label}</span>
            <span className="ofp-tag"><CalendarClock size={14} aria-hidden="true" /> Claim within {CLAIM_DAYS} days</span>
          </div>
          <ul>
            {PERKS.map(({ id, Icon, title, short }) => (
              <li key={id}>
                <span className="ofp-ico" aria-hidden="true"><Icon size={20} /></span>
                <span><strong>{title}</strong><span>{short}</span></span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ofp-actions">
          <Link className="ofp-btn" to="/free-perks" onClick={close}>{popup.button} <ArrowRight size={18} aria-hidden="true" /></Link>
          <Link className="ofp-link" to="/themes" onClick={close}>{popup.themesLink}</Link>
        </div>
      </div>
      <button type="button" className="ofp-close" aria-label="Close offer" onClick={close}><X size={20} aria-hidden="true" /></button>
    </dialog>
  )
}
