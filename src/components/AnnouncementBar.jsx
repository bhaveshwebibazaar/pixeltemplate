'use client'

import { useState } from 'react'
import { ChevronDown, Sparkles, X } from 'lucide-react'
import { useContent } from './ContentContext'
import { withUtm } from '../utils/utm'

export default function AnnouncementBar() {
  const { text: MESSAGE, button, link } = useContent().announcement
  const [expanded, setExpanded] = useState(true)

  return (
    <div className={`announcement-bar${expanded ? '' : ' is-collapsed'}`}>
      <div className="announcement-bar__clip">
        <div className="announcement-bar__content" id="announcement-bar-content" inert={!expanded}>
          <div className="announcement-bar__inner">
            {/* small screens: the text scrolls in a loop, so it is there twice (.ann-text in styles.css) */}
            <div className="ann-text">
              <p>{MESSAGE}</p>
              <p className="ann-copy" aria-hidden="true">{MESSAGE}</p>
            </div>
            <a href={withUtm(link, 'announcement-bar')} className="ann-btn" target="_blank" rel="noopener"><Sparkles className="ann-spark" size={13} aria-hidden="true" />{button}</a>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="announcement-toggle"
        aria-expanded={expanded}
        aria-controls="announcement-bar-content"
        aria-label={expanded ? 'Close announcement' : 'Show announcement'}
        onClick={() => setExpanded((open) => !open)}
      >
        {expanded
          ? <X size={18} strokeWidth={2.25} aria-hidden="true" />
          : <ChevronDown size={18} strokeWidth={2.25} aria-hidden="true" />}
      </button>
    </div>
  )
}
