'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Undo2 } from 'lucide-react'
import { send } from './api'
import LocalTime from './LocalTime'
import { useNotify } from './Notices'

// what is put back together: [name, filter]
const PARTS = {
  showcase: ['Showcase', 'Showcase'],
  themes: ['Themes', 'Themes'],
  blog: ['Blog', 'Blog'],
  testimonials: ['Home page reviews', 'Reviews'],
  'theme-reviews': ['Theme ratings', 'Reviews'],
  'video-testimonials': ['Video testimonials', 'Reviews'],
  'case-studies': ['Case studies', 'Reviews'],
  site: ['Home page', 'Pages'],
  'sales-features': ['Sales features', 'Pages'],
  about: ['About us', 'Pages'],
  pages: ['Affiliate, Buy More Pay Less, Free Perks and Theme Setup', 'Pages'],
  policies: ['Policies', 'Pages'],
  settings: ['Contact, announcement, popup and footer', 'Settings'],
  menu: ['Menu', 'Settings'],
}
const nameOf = (entry) => PARTS[entry.section][0]
const FILTERS = [...new Set(Object.values(PARTS).map(([, filter]) => filter))]

export default function HistoryList({ log }) {
  const router = useRouter()
  const [section, setSection] = useState('')
  const [asking, setAsking] = useState(null)
  const [busy, setBusy] = useState(false)
  const notify = useNotify()
  const [refreshing, startRefresh] = useTransition()

  const list = section ? log.filter((entry) => PARTS[entry.section][1] === section) : log

  async function restore(entry) {
    setBusy(true)
    try {
      await send('POST', 'history/', { section: entry.section, id: entry.id })
      notify.done('Went back', { text: `${nameOf(entry)}: as it was before “${entry.action}”.` })
      startRefresh(() => router.refresh())
    } catch (error) {
      notify.failed(error.message)
    }
    setAsking(null)
    setBusy(false)
  }

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>History</h1>
          <p>The last 100 changes of each part are kept. Going back also undoes the later changes in the same part.</p>
        </div>
      </header>
      {log.length > 0 && (
        <div className="adm-filter" role="group" aria-label="Show">
          {['', ...FILTERS].map((name) => <button key={name} type="button" aria-pressed={section === name} onClick={() => setSection(name)}>{name || 'All'}</button>)}
        </div>
      )}
      {list.length === 0 && <p className="adm-empty">Nothing has been changed yet.</p>}
      <ul className="adm-history" aria-busy={refreshing}>
        {list.map((entry) => (
          <li key={entry.id}>
            <div><strong>{entry.action}</strong><span>{nameOf(entry)}, <LocalTime at={entry.at} /></span></div>
            {asking === entry.id ? (
              <div className="adm-ask">
                <span>Go back to before this change? Later changes are undone too in: {nameOf(entry)}.</span>
                <button type="button" className="adm-btn" disabled={busy} onClick={() => restore(entry)} autoFocus>Go back</button>
                <button type="button" className="adm-btn is-plain" disabled={busy} onClick={() => setAsking(null)}>Cancel</button>
              </div>
            ) : (
              <button type="button" className="adm-btn is-plain" onClick={() => setAsking(entry.id)} aria-label={`Go back to before: ${entry.action}`}>
                <Undo2 size={16} aria-hidden="true" /> Go back
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
