import NextLink from 'next/link'
import { ArrowRight } from 'lucide-react'
import LocalTime from './LocalTime'

/** Opens a part of the form and goes to it. */
function show(id) {
  const part = document.getElementById(id)
  if (!part) return
  if (part.tagName === 'DETAILS') part.open = true
  part.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  const target = part.querySelector('summary') ?? part
  target.focus({ preventScroll: true })
}

/** Next to a form on a wide screen: `children`, the parts of the form ([id, name]) and the latest changes of its file. */
export default function FormSide({ parts = [], changes = [], children }) {
  if (parts.length < 2 && !changes.length && !children) return null
  return (
    <aside className="adm-edit-side">
      {children}
      {parts.length > 1 && (
        <nav className="adm-card adm-parts" aria-label="On this page">
          <h2>On this page</h2>
          <ul>{parts.map(([id, name]) => <li key={id}><button type="button" onClick={() => show(id)}>{name}</button></li>)}</ul>
        </nav>
      )}
      {changes.length > 0 && (
        <section className="adm-card adm-changes">
          <h2>Latest changes</h2>
          <ul>{changes.map((entry) => <li key={entry.id}><span>{entry.action}</span><LocalTime at={entry.at} /></li>)}</ul>
          <NextLink href="/admin/history">Go back in History <ArrowRight size={14} aria-hidden="true" /></NextLink>
        </section>
      )}
    </aside>
  )
}
