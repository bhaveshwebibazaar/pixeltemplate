'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { ChevronRight, Search } from 'lucide-react'
import { usePath } from '../utils/usePath'
import ScreenTools from './ScreenTools'

const MOST = 8

/** Bar above every page: a search that opens any page of the panel, where you are, dark mode and full screen. `places`: [address, name, kind]. */
export default function TopBar({ places, dark }) {
  const router = useRouter()
  const path = usePath()
  const id = useId()
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return
      if (event.target.closest?.('input, select, textarea, [contenteditable]')) return
      event.preventDefault()
      input.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const found = words.length ? places.filter(([, name, kind]) => words.every((word) => `${name} ${kind}`.toLowerCase().includes(word))).slice(0, MOST) : []
  const shown = open && words.length > 0
  const go = (href) => {
    setQuery('')
    setOpen(false)
    input.current?.blur()
    router.push(href)
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') { setQuery(''); setOpen(false) }
    if (!shown || !found.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setAt((at + (event.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length)
    }
    if (event.key === 'Enter') { event.preventDefault(); go(found[at][0]) }
  }

  const nameOf = (href) => places.find(([place]) => place === href)?.[1]
  const [, , section, page] = path.split('/')
  const trail = [
    ['/admin', 'Dashboard'],
    section && [`/admin/${section}`, nameOf(`/admin/${section}`)],
    page && [path, page === 'new' ? 'New' : nameOf(path)],
  ].filter((step) => step?.[1])

  return (
    <div className="adm-top">
      <div className="adm-search" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
        <Search size={18} aria-hidden="true" />
        <input ref={input} type="text" role="combobox" aria-label="Find a page, theme or article" placeholder="Find a page, theme or article" autoComplete="off"
          aria-expanded={shown} aria-controls={id} aria-autocomplete="list" aria-activedescendant={shown && found.length ? `${id}-${at}` : undefined}
          value={query} onChange={(event) => { setQuery(event.target.value); setAt(0); setOpen(true) }} onFocus={() => setOpen(true)} onKeyDown={onKeyDown} />
        <kbd aria-hidden="true">/</kbd>
        {shown && (
          <div className="adm-found-places">
            <ul id={id} role="listbox" aria-label="Found">
              {found.map(([href, name, kind], i) => (
                <li key={href} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseDown={(event) => event.preventDefault()} onMouseMove={() => setAt(i)} onClick={() => go(href)}>
                  <strong>{name}</strong><span>{kind}</span>
                </li>
              ))}
            </ul>
            <p role="status">{found.length ? '' : 'Nothing found. Stores are on the Showcase page.'}</p>
          </div>
        )}
      </div>
      {trail.length > 1 && (
        <nav className="adm-trail" aria-label="You are here">
          <ol>
            {trail.map(([href, name], i) => (
              <li key={href}>{i < trail.length - 1 ? <><NextLink href={href}>{name}</NextLink><ChevronRight size={15} aria-hidden="true" /></> : <span aria-current="page">{name}</span>}</li>
            ))}
          </ol>
        </nav>
      )}
      <ScreenTools dark={dark} />
    </div>
  )
}
