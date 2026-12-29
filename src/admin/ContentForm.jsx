'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { send } from './api'
import { DOCS, MENUS, toForm } from './docs'
import { Field, PhotoField, Rows, SaveBar, useForm, withKeys } from './form'
import FormSide from './FormSide'

/** Draws the forms of docs.js. */

const INPUTS = {
  number: { inputMode: 'numeric' },
  count: { inputMode: 'numeric' },
  day: { type: 'date' },
  date: { type: 'date' },
  url: { inputMode: 'url' },
  email: { inputMode: 'email' },
  phone: { inputMode: 'tel' },
  page: { list: 'adm-pages' },
  address: { list: 'adm-pages' },
  store: { list: 'adm-stores' },
}

function One({ field, name, value, set, error, choices }) {
  const { kind, label, hint, half, third } = field
  const className = third ? 'is-third' : half ? 'is-half' : ''
  if (kind === 'yes') {
    return <label className="adm-check"><input type="checkbox" name={name} checked={Boolean(value)} onChange={(event) => set(event.target.checked)} />{label}</label>
  }
  if (kind === 'photo') {
    return (
      <div className={`adm-photo-box ${field.shape}`}>
        <PhotoField label={label} name={name} kind={field.upload} shape={field.shape} src={value} error={error} onChange={set} />
        <p className="adm-hint">{label}{hint && `. ${hint}`}</p>
      </div>
    )
  }
  const options = kind === 'theme' ? choices.themes : field.options
  return (
    <Field className={className} label={label} hint={hint} placeholder={field.placeholder} name={name} error={error} value={value} onChange={set}
      area={field.area} maxLength={kind === 'text' ? field.max : undefined} {...INPUTS[kind]}>
      {options && (
        <>
          {!options.some(([key]) => key === (value ?? '')) && <option value={value ?? ''}>{field.optional ? 'None' : value || 'Choose'}</option>}
          {field.optional && value && kind === 'theme' && <option value="">None</option>}
          {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
        </>
      )}
    </Field>
  )
}

/** `set` gets a function: (old values) => what changes. */
function Fields({ fields, values, set, at, error, choices }) {
  return (
    <div className="adm-fields">
      {Object.entries(fields).map(([key, field]) => {
        if (field.kind === 'keep' || field.kind === 'auto' || (field.when && !field.when(values))) return null
        const name = at ? `${at}.${key}` : key
        if (field.kind === 'group') {
          return (
            <div className="adm-group" role="group" aria-label={field.label} key={key}>
              <h3>{field.label}</h3>
              <Fields fields={field.fields} values={values[key]} at={name} error={error} choices={choices}
                set={(change) => set((old) => ({ [key]: { ...old[key], ...change(old[key]) } }))} />
            </div>
          )
        }
        if (field.kind === 'rows') {
          const ofChoice = (id) => [...choices.themes, ...choices.stores].find(([known]) => known === id)?.[1]
          return (
            <Rows key={key} title={field.label} add={field.add} name={name} error={error} items={values[key]} least={field.least} most={field.most}
              fixed={field.fixed} fold={field.fold} addFirst={field.addFirst} make={() => toForm(field.fields, {}, withKeys)}
              nameOf={(row) => (field.one ? ofChoice(row[field.one]) : row[field.name])}
              onChange={(change) => set((old) => ({ [key]: change(old[key]) }))}>
              {(row, setRow, path) => <Fields fields={field.fields} values={row} set={setRow} at={path} error={error} choices={choices} />}
            </Rows>
          )
        }
        return <One key={key} field={field} name={name} value={values[key]} error={error} choices={choices} set={(value) => set(() => ({ [key]: value }))} />
      })}
    </div>
  )
}

export default function ContentForm({ id, data, choices, changes }) {
  const router = useRouter()
  const doc = DOCS[id]
  const form = useForm(() => toForm(doc.fields, data, withKeys))
  const { values, set, error } = form
  const cards = Object.entries(doc.fields)

  async function onSubmit(event) {
    if (await form.submit(event, (sent) => send('PUT', `content/?doc=${id}`, sent), 'Saved', doc.title)) router.refresh()
  }

  return (
    <form ref={form.formRef} onSubmit={onSubmit} noValidate className="adm-edit">
      <header className="adm-head">
        <h1>{doc.title}</h1>
        <a className="adm-link" href={doc.page === '/' ? '/' : `${doc.page}/`} target="_blank" rel="noopener">See it on the site <ExternalLink size={15} aria-hidden="true" /></a>
      </header>
      <div className="adm-edit-main">
        {cards.map(([key, field]) => (
          <details className="adm-card" id={`part-${key}`} key={key} open={cards.length < 4}>
            <summary>{field.label}</summary>
            {field.hint && <p className="adm-hint">{field.hint}</p>}
            <Fields fields={field.fields} at={field.flat ? '' : key} values={field.flat ? values : values[key]} error={error} choices={choices}
              set={field.flat ? set : (change) => set((old) => ({ [key]: { ...old[key], ...change(old[key]) } }))} />
          </details>
        ))}
      </div>
      <FormSide parts={cards.map(([key, field]) => [`part-${key}`, field.label])} changes={changes} />
      <datalist id="adm-pages">{choices.pages.map((page) => <option key={page} value={page} />)}</datalist>
      {id === 'about' && <datalist id="adm-stores">{choices.stores.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}</datalist>}
      <SaveBar form={form} label="Save"><NextLink href={`/admin/${doc.menu}`} className="adm-btn is-plain">Back to {MENUS[doc.menu][0].toLowerCase()}</NextLink></SaveBar>
    </form>
  )
}
