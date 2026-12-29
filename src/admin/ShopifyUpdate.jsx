'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { send } from './api'
import { useNotify } from './Notices'

const PAUSE_MS = 2000 // Shopify blocks visitors that ask for many pages at once
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const numbers = (list) => (list ? `${list[0]} positive, ${list[1]} neutral, ${list[2]} negative` : 'no reviews')

function Change({ name, checked, onChange, title, children }) {
  return (
    <label className="adm-change">
      <input type="checkbox" name={name} checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span><strong>{title}</strong>{children}</span>
    </label>
  )
}
const FromTo = ({ from, to }) => <span><del>{from}</del> <span aria-hidden="true">→</span><span className="adm-hidden"> becomes </span> <ins>{to}</ins></span>

const STEPS = [
  ['Check', 'Your themes are read one by one, slowly, so Shopify does not block it. It takes about half a minute.'],
  ['Choose', 'You see what is different on Shopify. Tick what you want on your site.'],
  ['Save', 'Only what you ticked is saved, and you can go back in History.'],
]

/** Compares every theme with its page on the Shopify Theme Store; the chosen changes are saved. */
export default function ShopifyUpdate({ themes }) {
  const router = useRouter()
  const [results, setResults] = useState({}) // theme id → { changes, notes } or { problem }
  const [picked, setPicked] = useState({}) // "poco.price" → true
  const [checking, setChecking] = useState(null) // number of the theme being read
  const [saving, setSaving] = useState(false)
  const notify = useNotify()
  const open = useRef(true)
  useEffect(() => {
    open.current = true
    return () => { open.current = false }
  }, [])

  async function check() {
    setResults({})
    setPicked({})
    let done = 0
    try {
      for (const [i, { id }] of themes.entries()) {
        setChecking(i + 1)
        if (i) await wait(PAUSE_MS)
        if (!open.current) return
        const result = await send('POST', `shopify/?theme=${id}`)
        setResults((old) => ({ ...old, [id]: result }))
        if (result.stop) break
        if (result.changes) {
          done += 1
          const { reviews = [], ...others } = result.changes
          setPicked((old) => ({
            ...old,
            ...Object.fromEntries(Object.keys(others).map((key) => [`${id}.${key}`, true])),
            ...Object.fromEntries(reviews.map((review, n) => [`${id}.reviews.${n}`, review.suggested])),
          }))
        }
      }
      if (done === themes.length) notify.done('All themes checked', { text: 'Nothing is saved yet. Choose what you want below.' })
      else notify.failed(`${done} of ${themes.length} themes could be read. Nothing is saved yet.`, 'Not all themes checked')
    } catch (error) {
      notify.failed(error.message)
    }
    setChecking(null)
  }

  const choices = themes.flatMap(({ id }) => {
    const changes = results[id]?.changes
    if (!changes) return []
    const on = (key) => (picked[`${id}.${key}`] ? changes[key] : undefined)
    const choice = {
      price: on('price')?.to,
      version: on('version') && { version: changes.version.version, released: changes.version.released },
      features: on('features'),
      ratings: on('ratings')?.to,
      reviews: changes.reviews?.filter((_, n) => picked[`${id}.reviews.${n}`]).map(({ store, date, text }) => ({ store, date, text })),
    }
    return Object.values(choice).some((value) => (Array.isArray(value) ? value.length : value)) ? [{ id, ...choice }] : []
  })
  const count = Object.values(picked).filter(Boolean).length

  async function save() {
    setSaving(true)
    try {
      await send('PUT', 'shopify/', choices)
      setResults({})
      setPicked({})
      notify.done('Saved from Shopify', { text: `${count} ${count === 1 ? 'change' : 'changes'}.`, history: true })
      router.refresh()
    } catch (error) {
      notify.failed(error.message)
    }
    setSaving(false)
  }

  const seen = themes.filter(({ id }) => results[id])
  const box = (id, key) => ({ name: `${id}.${key}`, checked: Boolean(picked[`${id}.${key}`]), onChange: (on) => setPicked((old) => ({ ...old, [`${id}.${key}`]: on })) })
  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Update from Shopify</h1>
          <p>Reads the price, ratings, reviews, features and version of your themes on the Shopify Theme Store. You choose what is saved.</p>
        </div>
        <button type="button" className="adm-btn" disabled={checking !== null || saving} onClick={check}><RefreshCw size={17} aria-hidden="true" /> {checking ? `Checking ${checking} of ${themes.length}` : 'Check Shopify'}</button>
      </header>

      {seen.length === 0 && (
        <ol className="adm-steps">
          {STEPS.map(([title, text], i) => <li className="adm-card" key={title}><b aria-hidden="true">{i + 1}</b><h2>{title}</h2><p>{text}</p></li>)}
        </ol>
      )}

      <div className="adm-found-list">
        {seen.map(({ id, name }) => {
          const { problem, changes = {}, notes = [] } = results[id]
          const nothing = !problem && !Object.keys(changes).length
          return (
            <section className="adm-card adm-found" key={id} aria-labelledby={`found-${id}`}>
              <header>
                <h2 id={`found-${id}`}>{name}</h2>
                {nothing && <span>No changes</span>}
                <a href={`https://themes.shopify.com/themes/${id}`} target="_blank" rel="noopener">On Shopify <ExternalLink size={14} aria-hidden="true" /></a>
              </header>
              {problem && <p className="adm-error">{problem}</p>}
              {changes.price && <Change {...box(id, 'price')} title="Price"><FromTo {...changes.price} /></Change>}
              {changes.ratings && <Change {...box(id, 'ratings')} title="Ratings"><FromTo from={numbers(changes.ratings.from)} to={numbers(changes.ratings.to)} /></Change>}
              {changes.version && <Change {...box(id, 'version')} title="Version"><FromTo {...changes.version} /></Change>}
              {changes.features && (
                <Change {...box(id, 'features')} title="Features">
                  {changes.features.add.length > 0 && <span>New: {changes.features.add.map(({ item }) => item).join(', ')}</span>}
                  {changes.features.remove.length > 0 && <span>Gone: {changes.features.remove.join(', ')}</span>}
                </Change>
              )}
              {changes.reviews?.map((review, n) => (
                <Change key={`${review.store}${review.date}`} {...box(id, `reviews.${n}`)} title={`Review: ${review.store}`}>
                  <span className="adm-soft">{review.date}{!review.positive && ', not a positive review'}{review.positive && !review.suggested && ', older than your newest one'}</span>
                  <span>{review.text}</span>
                </Change>
              ))}
              {notes.map((note) => <p className="adm-hint" key={note}>{note}</p>)}
            </section>
          )
        })}
      </div>

      {seen.length > 0 && checking === null && (
        <div className="adm-savebar">
          <p>{count} {count === 1 ? 'change' : 'changes'} chosen</p>
          <NextLink href="/admin/themes" className="adm-btn is-plain">Back to themes</NextLink>
          <button type="button" className="adm-btn" disabled={saving || !choices.length} onClick={save}>{saving ? 'Saving…' : 'Save chosen'}</button>
        </div>
      )}
    </>
  )
}
