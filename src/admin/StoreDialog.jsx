'use client'

import { useEffect, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { send } from './api'

/** Form to add a store ({}) or change one. */
export default function StoreDialog({ store, themes, categories, onClose, onSaved }) {
  const isNew = !store.slug
  const dialog = useRef(null)
  const input = useRef(null)
  const [preview, setPreview] = useState(store.img ?? null)
  const [over, setOver] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (!dialog.current.open) dialog.current.showModal() }, [])
  useEffect(() => () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  const showPhoto = () => {
    const [file] = input.current.files
    setPreview(file ? URL.createObjectURL(file) : store.img ?? null)
    if (error?.field === 'photo') setError(null)
  }
  const onDrop = (event) => {
    event.preventDefault()
    setOver(false)
    const file = [...event.dataTransfer.files].find((f) => f.type.startsWith('image/'))
    if (!file) return
    const files = new DataTransfer()
    files.items.add(file)
    input.current.files = files.files
    showPhoto()
  }

  async function onSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setBusy(true)
    setError(null)
    try {
      if (isNew) await send('POST', 'showcase/', data)
      else await send('PUT', `showcase/?slug=${encodeURIComponent(store.slug)}`, data)
      onSaved(isNew ? 'Store added' : 'Store saved', `${data.get('name')} is on the showcase page.`)
    } catch (problem) {
      setError(problem)
      setBusy(false)
      form.elements[problem.field]?.focus()
    }
  }

  const mark = (name) => ({ name, 'aria-invalid': error?.field === name || undefined, 'aria-describedby': error?.field === name ? 'store-error' : undefined })

  return (
    <dialog ref={dialog} className="adm-dialog" aria-labelledby="store-title" onCancel={(event) => { if (busy) event.preventDefault() }} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate>
        <header>
          <h2 id="store-title">{isNew ? 'Add store' : `Edit ${store.name}`}</h2>
          <button type="button" className="adm-icon" aria-label="Close" disabled={busy} onClick={() => dialog.current.close()}><X size={20} /></button>
        </header>

        <div className="adm-form">
          <label className={`adm-photo${over ? ' is-over' : ''}${error?.field === 'photo' ? ' is-bad' : ''}`}
            onDragOver={(event) => { event.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={onDrop}>
            <input ref={input} type="file" accept="image/*" {...mark('photo')} onChange={showPhoto} />
            {preview ? <img src={preview} alt="" /> : <ImagePlus size={32} aria-hidden="true" />}
            <span>{preview ? 'Change photo' : 'Choose or drop a photo of the homepage'}</span>
          </label>

          <div>
            <label className="adm-field"><span>Store link</span>
              <input type="text" inputMode="url" placeholder="https://store.com" defaultValue={store.url} maxLength={300} {...mark('url')} autoFocus={isNew} />
            </label>
            <label className="adm-field"><span>Store name</span>
              <input type="text" defaultValue={store.name} maxLength={40} {...mark('name')} />
            </label>
            <label className="adm-field"><span>Short description</span>
              <input type="text" placeholder="Home, patio and office furniture" defaultValue={store.text} maxLength={60} {...mark('text')} />
            </label>
            <div className="adm-pair">
              <label className="adm-field"><span>Theme</span>
                <select defaultValue={store.theme ?? ''} {...mark('theme')}>
                  <option value="" disabled>Choose</option>
                  {themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </label>
              <label className="adm-field"><span>Category</span>
                <input type="text" list="store-categories" autoComplete="off" placeholder="Choose or type" defaultValue={store.category} maxLength={30} {...mark('category')} />
                <datalist id="store-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
              </label>
            </div>
            <label className="adm-check"><input type="checkbox" name="first" value="1" /> {isNew ? 'Show first on the showcase page' : 'Move to the first place on the showcase page'}</label>
            <p className="adm-hint">Best photo: the homepage, 1280 × 1600 or taller. The top part is used.</p>
          </div>
        </div>

        <footer>
          <p className="adm-error" id="store-error" role="alert">{error?.message}</p>
          <button type="button" className="adm-btn is-plain" disabled={busy} onClick={() => dialog.current.close()}>Cancel</button>
          <button className="adm-btn" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Add store' : 'Save'}</button>
        </footer>
      </form>
    </dialog>
  )
}
