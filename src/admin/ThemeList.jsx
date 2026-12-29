'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ExternalLink, GripVertical, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { send } from './api'
import { useNotify } from './Notices'
import { useDragOrder } from './useDragOrder'

export default function ThemeList({ themes: saved }) {
  const router = useRouter()
  const [asking, setAsking] = useState(null)
  const [busy, setBusy] = useState(false)
  const notify = useNotify()
  const [refreshing, startRefresh] = useTransition()
  const working = busy || refreshing
  const [order, setOrder] = useState(null) // the new order, shown while it is being saved
  const themes = order && order.length === saved.length ? order.map((id) => saved.find((theme) => theme.id === id)) : saved

  async function change(job, title, text) {
    setBusy(true)
    try {
      await job()
      notify.done(title, { text, history: true })
      startRefresh(() => {
        router.refresh()
        setOrder(null)
      })
    } catch (error) {
      notify.failed(error.message)
      setOrder(null)
    }
    setAsking(null)
    setBusy(false)
  }
  const { listRef, rowProps, handleProps } = useDragOrder(themes.map((theme) => theme.id), (ids, id) => {
    if (working) return
    setOrder(ids)
    change(() => send('PUT', 'themes/order/', { ids }), 'Order saved', `${themes.find((theme) => theme.id === id).name} is now number ${ids.indexOf(id) + 1}.`)
  })

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Themes</h1>
          <p>The site shows the themes in this order. Drag the dots to move one.</p>
        </div>
        <div className="adm-head-tools">
          <NextLink href="/admin/shopify" className="adm-btn is-plain"><RefreshCw size={17} aria-hidden="true" /> Update from Shopify</NextLink>
          <NextLink href="/admin/themes/new" className="adm-btn"><Plus size={18} aria-hidden="true" /> Add theme</NextLink>
        </div>
      </header>

      <ul className="adm-stores is-sortable" aria-busy={working} ref={listRef}>
        {themes.map((theme, i) => (
          <li key={theme.id} {...rowProps(i)}>
            <button type="button" className="adm-grip" title="Drag to move" aria-label={`Move ${theme.name}: drag it, or use the up and down arrow keys`} aria-disabled={working} {...handleProps(i)}><GripVertical size={20} /></button>
            <img src={theme.img} alt="" width="640" height="800" loading="lazy" decoding="async" />
            <div className="adm-store-text">
              <strong>{theme.name}</strong>
              {theme.path && <a href={theme.path} target="_blank" rel="noopener">See its page<ExternalLink size={13} aria-hidden="true" /></a>}
              <span>{theme.category}</span>
            </div>
            <div className="adm-tags">
              <span data-part="blog">{theme.price}</span>
              <span data-part="themes">{theme.presets} {theme.presets === 1 ? 'preset' : 'presets'}</span>
              {theme.badge && <span data-part="reviews">{theme.badge}</span>}
            </div>
            {asking === theme.id ? (
              <div className="adm-ask">
                <span>Delete {theme.name} and its page?</span>
                <button type="button" className="adm-btn is-danger" disabled={working} onClick={() => change(() => send('DELETE', `themes/?id=${theme.id}`), 'Theme deleted', `${theme.name} and its page are no longer on the site.`)}>Delete</button>
                <button type="button" className="adm-btn is-plain" disabled={working} onClick={() => setAsking(null)} autoFocus>Keep</button>
              </div>
            ) : (
              <div className="adm-actions">
                <NextLink href={`/admin/themes/${theme.id}`} className="adm-icon" title="Edit" aria-label={`Edit ${theme.name}`}><Pencil size={17} /></NextLink>
                <button type="button" className="adm-icon" title="Delete" aria-label={`Delete ${theme.name}`} onClick={() => setAsking(theme.id)}><Trash2 size={17} /></button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
