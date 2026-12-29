'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { send } from './api'
import { useNotify } from './Notices'

/** Parts of the theme and article forms. `error` is what send() throws: a message, and the `field` it is about. */

let lastKey = 0
/** Rows get a key of their own, so they keep their place while they are moved. */
export const withKeys = (list = []) => list.map((item) => ({ ...item, key: lastKey += 1 }))

export function Field({ label, hint, name, error, value, onChange, area, children, className = '', ...rest }) {
  const bad = error?.field === name
  const id = `f-${name}`
  const props = {
    id, name, value: value ?? '', onChange: (event) => onChange(event.target.value),
    'aria-invalid': bad || undefined, 'aria-describedby': bad ? 'form-error' : hint ? `${id}-hint` : undefined, ...rest,
  }
  return (
    <div className={`adm-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children ? <select {...props}>{children}</select> : area ? <textarea rows={area} {...props} /> : <input type="text" autoComplete="off" {...props} />}
      {hint && <p className="adm-hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}

/** Uploads the photo at once; it is used on the site after the form is saved. */
export function PhotoField({ label, name, kind, src, preview = src, shape = '', error, onChange }) {
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [problem, setProblem] = useState(null)
  const bad = problem || error?.field === name

  async function upload(file) {
    if (!file || busy) return
    const body = new FormData()
    body.set('photo', file)
    setBusy(true)
    setProblem(null)
    try {
      onChange((await send('POST', `photo/?kind=${kind}`, body)).src)
    } catch (problem_) {
      setProblem(problem_.message)
    }
    setBusy(false)
  }

  return (
    <div className="adm-photo-field">
      <label
        className={`adm-photo ${shape}${over ? ' is-over' : ''}${bad ? ' is-bad' : ''}`} aria-busy={busy || undefined}
        onDragOver={(event) => { event.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={(event) => { event.preventDefault(); setOver(false); upload(event.dataTransfer.files[0]) }}
      >
        <input type="file" accept="image/*" name={name} aria-label={`${src ? 'Change' : 'Choose'} photo: ${label}`} disabled={busy}
          onChange={(event) => { upload(event.target.files[0]); event.target.value = '' }} />
        {preview ? <img src={preview} alt="" /> : <ImagePlus size={28} aria-hidden="true" />}
        <span>{busy ? 'Uploading…' : src ? 'Change photo' : 'Choose or drop a photo'}</span>
      </label>
      {problem && <p className="adm-error" role="alert">{problem}</p>}
    </div>
  )
}

/** A list of rows to add, move and delete. onChange gets a function: (old rows) => new rows.
 *  fixed: only their content changes. fold: each row opens with a click. addFirst: new rows come on top. */
export function Rows({ title, items, onChange, make, add, name, error, least = 0, most = Infinity, nameOf, fixed, fold, addFirst, children }) {
  const move = (from, to) => onChange((old) => {
    const list = [...old]
    list.splice(to, 0, ...list.splice(from, 1))
    return list
  })
  const addButton = !fixed && (
    <button type="button" name={name} className="adm-btn is-plain" aria-invalid={error?.field === name || undefined} disabled={items.length >= most}
      onClick={() => onChange((old) => { const added = withKeys([{ ...make(), isNew: true }]); return addFirst ? [...added, ...old] : [...old, ...added] })}><Plus size={17} aria-hidden="true" /> {add}</button>
  )
  return (
    <div className="adm-rows" role="group" aria-label={title}>
      {addFirst && addButton}
      {items.map((item, i) => {
        const label = nameOf(item) || `${title} ${i + 1}`
        const change = (patch) => onChange((old) => old.map((row) => (row.key === item.key ? { ...row, ...(typeof patch === 'function' ? patch(row) : patch) } : row)))
        const body = children(item, change, `${name}.${i}`)
        return (
          <div className={fixed ? 'adm-row is-fixed' : 'adm-row'} key={item.key}>
            {fold ? <details className="adm-row-body" open={item.isNew}><summary>{label}</summary>{body}</details> : <div className="adm-row-body">{body}</div>}
            {!fixed && <div className="adm-row-tools">
              <button type="button" className="adm-icon" title="Move up" aria-label={`Move ${label} up`} disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowUp size={17} /></button>
              <button type="button" className="adm-icon" title="Move down" aria-label={`Move ${label} down`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)}><ArrowDown size={17} /></button>
              <button type="button" className="adm-icon" title="Remove" aria-label={`Remove ${label}`} disabled={items.length <= least} onClick={() => onChange((old) => old.filter((row) => row.key !== item.key))}><Trash2 size={17} /></button>
            </div>}
          </div>
        )
      })}
      {!addFirst && addButton}
    </div>
  )
}

/** Asks before leaving a page with changes that are not saved. */
function useUnsaved(dirty) {
  useEffect(() => {
    if (!dirty) return undefined
    const onLeave = (event) => event.preventDefault()
    const onClick = (event) => {
      const link = event.target.closest('a[href]')
      if (!link || link.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (!window.confirm('Your changes are not saved. Leave this page?')) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', onLeave)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onLeave)
      document.removeEventListener('click', onClick, true)
    }
  }, [dirty])
}

/** What a form needs: its values, and saving with messages. save(values) sends them. */
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [state, setState] = useState({ dirty: false, busy: false, error: null })
  const notify = useNotify()
  const formRef = useRef(null)
  const latest = useRef(values)
  useUnsaved(state.dirty)

  const set = (patch) => {
    setValues((old) => {
      latest.current = { ...old, ...(typeof patch === 'function' ? patch(old) : patch) }
      return latest.current
    })
    setState((old) => ({ ...old, dirty: true }))
  }
  async function submit(event, save, title, text) {
    event.preventDefault()
    const sent = latest.current
    setState((old) => ({ ...old, busy: true, error: null }))
    try {
      const result = await save(sent)
      setState({ dirty: latest.current !== sent, busy: false, error: null })
      notify.done(title, { text, history: true })
      return result
    } catch (error) {
      setState((old) => ({ ...old, busy: false, error }))
      const input = formRef.current?.querySelector(`[name="${error.field}"], [data-field="${error.field}"]`)
      for (let box = input?.closest('details'); box; box = box.parentElement.closest('details')) box.open = true
      input?.focus()
      return null
    }
  }
  return { values, set, submit, formRef, ...state }
}

export function SaveBar({ form, label, children }) {
  return (
    <div className="adm-savebar">
      <p className={form.error ? 'adm-error' : 'adm-unsaved'} id="form-error" role={form.error ? 'alert' : 'status'}>{form.error?.message ?? (form.dirty ? 'Changes not saved yet' : '')}</p>
      {children}
      <button className="adm-btn" disabled={form.busy}>{form.busy ? 'Saving…' : label}</button>
    </div>
  )
}
