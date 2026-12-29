'use client'

import { useRouter } from 'next/navigation'
import { useDeferredValue, useMemo, useState, useTransition } from 'react'
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { send } from './api'
import { useNotify } from './Notices'
import StoreDialog from './StoreDialog'

const PAGE = 40
const host = (url) => new URL(url).hostname.replace(/^www\./, '')

export default function ShowcaseEditor({ stores, themes }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState('')
  const [category, setCategory] = useState('')
  const [order, setOrder] = useState('last')
  const [count, setCount] = useState(PAGE)
  const [editing, setEditing] = useState(null) // a store, or {} for a new one
  const [asking, setAsking] = useState(null) // slug of the store to delete
  const [busy, setBusy] = useState(false)
  const notify = useNotify()
  const [refreshing, startRefresh] = useTransition()
  const search = useDeferredValue(query.trim().toLowerCase())

  const categories = useMemo(() => [...new Set(stores.map((s) => s.category))].sort(), [stores])
  const themeName = useMemo(() => Object.fromEntries(themes.map((t) => [t.id, t.name])), [themes])
  const list = useMemo(() => {
    const found = stores
      .map((store, i) => ({ store, place: i + 1 }))
      .filter(({ store: s }) => (!theme || s.theme === theme) && (!category || s.category === category)
        && (!search || `${s.name} ${s.url} ${s.text}`.toLowerCase().includes(search)))
    return order === 'last' ? found.reverse() : found
  }, [stores, theme, category, search, order])

  const pick = (set) => (event) => { set(event.target.value); setCount(PAGE) }
  const refresh = (title, text) => {
    notify.done(title, { text, history: true })
    startRefresh(() => router.refresh())
  }

  async function remove(store) {
    setBusy(true)
    try {
      await send('DELETE', `showcase/?slug=${encodeURIComponent(store.slug)}`)
      refresh('Store deleted', `${store.name} is no longer on the showcase page.`)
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
          <h1>Showcase</h1>
          <p>{stores.length} stores on the site</p>
        </div>
        <button type="button" className="adm-btn" onClick={() => setEditing({})}><Plus size={18} aria-hidden="true" /> Add store</button>
      </header>

      <div className="adm-tools">
        <label className="adm-search">
          <Search size={18} aria-hidden="true" />
          <span className="adm-hidden">Search stores</span>
          <input type="search" value={query} onChange={pick(setQuery)} placeholder="Search by name or link" />
        </label>
        <select aria-label="Theme" value={theme} onChange={pick(setTheme)}>
          <option value="">All themes</option>
          {themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select aria-label="Category" value={category} onChange={pick(setCategory)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Order" value={order} onChange={pick(setOrder)}>
          <option value="last">End of the list first</option>
          <option value="site">Same order as the site</option>
        </select>
      </div>

      {list.length === 0 && <p className="adm-empty">No store matches. Clear the search or choose another filter.</p>}

      <ul className="adm-stores" aria-busy={refreshing}>
        {list.slice(0, count).map(({ store, place }) => (
          <li key={store.slug}>
            <img src={store.img} alt="" width="640" height="800" loading="lazy" decoding="async" />
            <div className="adm-store-text">
              <strong>{store.name}</strong>
              <a href={store.url} target="_blank" rel="noopener nofollow">{host(store.url)}<ExternalLink size={13} aria-hidden="true" /></a>
              <span>{store.text}</span>
            </div>
            <div className="adm-tags"><span data-part="themes">{themeName[store.theme]}</span><span data-part="showcase">{store.category}</span><span title="Place on the showcase page">#{place}</span></div>
            {asking === store.slug ? (
              <div className="adm-ask">
                <span>Delete {store.name}?</span>
                <button type="button" className="adm-btn is-danger" disabled={busy} onClick={() => remove(store)}>Delete</button>
                <button type="button" className="adm-btn is-plain" disabled={busy} onClick={() => setAsking(null)} autoFocus>Keep</button>
              </div>
            ) : (
              <div className="adm-actions">
                <button type="button" className="adm-icon" aria-label={`Edit ${store.name}`} title="Edit" onClick={() => setEditing(store)}><Pencil size={17} /></button>
                <button type="button" className="adm-icon" aria-label={`Delete ${store.name}`} title="Delete" onClick={() => setAsking(store.slug)}><Trash2 size={17} /></button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {list.length > count && (
        <button type="button" className="adm-btn is-plain adm-more" onClick={() => setCount(count + PAGE)}>
          Show more ({list.length - count} left)
        </button>
      )}

      {editing && (
        <StoreDialog
          key={editing.slug ?? 'new'}
          store={editing}
          themes={themes}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={(title, text) => { setEditing(null); refresh(title, text) }}
        />
      )}
    </>
  )
}
