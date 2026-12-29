'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { send } from './api'
import { useNotify } from './Notices'

const day = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function BlogList({ posts }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [asking, setAsking] = useState(null)
  const [busy, setBusy] = useState(false)
  const notify = useNotify()
  const [refreshing, startRefresh] = useTransition()
  const search = query.trim().toLowerCase()
  const list = posts.filter((post) => `${post.title} ${post.category}`.toLowerCase().includes(search))

  async function remove(post) {
    setBusy(true)
    try {
      await send('DELETE', `blog/?slug=${encodeURIComponent(post.slug)}`)
      notify.done('Article deleted', { text: `“${post.title}” is no longer on the site.`, history: true })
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
          <h1>Blog</h1>
          <p>{posts.length} {posts.length === 1 ? 'article' : 'articles'}, newest first</p>
        </div>
        <NextLink href="/admin/blog/new" className="adm-btn"><Plus size={18} aria-hidden="true" /> Write article</NextLink>
      </header>
      <label className="adm-search">
        <Search size={18} aria-hidden="true" />
        <span className="adm-hidden">Search articles</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by title" />
      </label>
      {list.length === 0 && <p className="adm-empty">No article matches. Try another word.</p>}

      <ul className="adm-stores is-wide" aria-busy={refreshing}>
        {list.map((post) => (
          <li key={post.slug}>
            <img src={post.cover} alt="" width={post.w} height={post.h} loading="lazy" decoding="async" />
            <div className="adm-store-text">
              <strong>{post.title}</strong>
              <a href={`/blog/${post.slug}/`} target="_blank" rel="noopener">See it on the site<ExternalLink size={13} aria-hidden="true" /></a>
            </div>
            <div className="adm-tags"><span data-part="blog">{post.category}</span><span>{day(post.date)}</span></div>
            {asking === post.slug ? (
              <div className="adm-ask">
                <span>Delete this article?</span>
                <button type="button" className="adm-btn is-danger" disabled={busy} onClick={() => remove(post)}>Delete</button>
                <button type="button" className="adm-btn is-plain" disabled={busy} onClick={() => setAsking(null)} autoFocus>Keep</button>
              </div>
            ) : (
              <div className="adm-actions">
                <NextLink href={`/admin/blog/${post.slug}`} className="adm-icon" title="Edit" aria-label={`Edit ${post.title}`}><Pencil size={17} /></NextLink>
                <button type="button" className="adm-icon" title="Delete" aria-label={`Delete ${post.title}`} onClick={() => setAsking(post.slug)}><Trash2 size={17} /></button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
