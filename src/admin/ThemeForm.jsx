'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { ExternalLink, Plus } from 'lucide-react'
import { THEME_ICONS } from '../components/themeIcons'
import { presetThumb } from '../data/themeShowcase'
import { send } from './api'
import { Field, PhotoField, Rows, SaveBar, useForm, withKeys } from './form'
import FormSide from './FormSide'

const COLORS = [['deep', 'Dark'], ['bright', 'Bright'], ['tint', 'Light'], ['soft', 'Soft']]
const ICON_NAMES = { health: 'Heart', grocery: 'Basket', lingerie: 'Lingerie', jewellery: 'Diamond', shirt: 'T-shirt', dress: 'Dress', headphones: 'Headphones', electronics: 'Screen', hanger: 'Hanger' }
const PAGE_PARTS = [['part-intro', 'Introduction, version and colours'], ['part-gallery', 'Gallery'], ['part-blocks', 'Sections that help people decide'], ['part-pages', 'Page layouts'], ['part-features', 'Feature list'], ['part-specs', 'Facts'], ['part-faq', 'Questions before buying']]
const pairs = (list) => withKeys(list?.map(([a, b]) => ({ a, b })))
const joined = (list) => (list ?? []).join('\n')

const readDetails = (details) => details && {
  ...details,
  points: joined(details.points),
  gallery: withKeys(details.gallery),
  blocks: withKeys(details.blocks),
  features: withKeys(details.features?.map((group) => ({ name: group.name, items: joined(group.items) }))),
  pages: withKeys(details.pages),
  specs: pairs(details.specs),
  faq: pairs(details.faq),
  map: undefined, // the homepage tour is not changed here
}
const NEW_PAGE = { colors: { deep: '#1c1d22', bright: '#e7e9ec', tint: '#f4f5f6', soft: '#ececef' }, version: '1.0.0', released: '' }

/** Form to add a theme (null) or change one, with its details page. */
export default function ThemeForm({ theme, details, changes }) {
  const router = useRouter()
  const form = useForm(() => ({
    ...theme, features: joined(theme?.features), presets: withKeys(theme?.presets ?? [{}]), details: readDetails(details),
  }))
  const { values, set, error } = form
  const page = values.details
  const setPage = (patch) => set((old) => ({ details: { ...old.details, ...(typeof patch === 'function' ? patch(old.details) : patch) } }))
  const field = (name) => ({ name, error, value: values[name], onChange: (value) => set({ [name]: value }) })
  const pageField = (name) => ({ name, error, value: page[name], onChange: (value) => setPage({ [name]: value }) })
  const list = (name) => ({ name, error, items: page[name], onChange: (change) => setPage((old) => ({ [name]: change(old[name]) })) })

  async function onSubmit(event) {
    const saved = await form.submit(event, (data) => send(theme ? 'PUT' : 'POST', theme ? `themes/?id=${theme.id}` : 'themes/', data), theme ? 'Theme saved' : 'Theme added', values.name)
    if (!saved) return
    if (!theme) router.push(`/admin/themes/${saved.id}`)
    router.refresh()
  }

  return (
    <form ref={form.formRef} onSubmit={onSubmit} noValidate className="adm-edit">
      <header className="adm-head">
        <h1>{theme ? theme.name : 'Add theme'}</h1>
        {details && <a className="adm-link" href={`/themes/${theme.id}/`} target="_blank" rel="noopener">See its page <ExternalLink size={15} aria-hidden="true" /></a>}
      </header>

      <div className="adm-edit-main">
        <section className="adm-card" id="part-main" tabIndex={-1}>
          <h2>Main details</h2>
          {!theme && <Field label="Shopify Theme Store link" placeholder="https://themes.shopify.com/themes/tenor" hint="Buy buttons open this theme there. It cannot be changed later." {...field('id')} />}
          <div className="adm-pair">
            <Field label="Name" maxLength={30} {...field('name')} />
            <Field label="Price" placeholder="$190" maxLength={12} {...field('price')} />
            <Field label="Category" placeholder="Fashion & Lifestyle" maxLength={60} {...field('category')} />
            <Field label="Icon" {...field('icon')}>
              <option value="" disabled>Choose</option>
              {Object.keys(THEME_ICONS).map((icon) => <option key={icon} value={icon}>{ICON_NAMES[icon] ?? icon}</option>)}
            </Field>
            <Field label="Badge (optional)" placeholder="New" maxLength={12} hint="The first theme with a badge is announced at the top of the home page." {...field('badge')} />
            <Field label="Documentation link (optional)" inputMode="url" {...field('docs')} />
          </div>
          <Field label="Short description" maxLength={160} {...field('description')} />
          <Field label="Feature points" area={4} hint="One per line, on the home page. Three look best." {...field('features')} />
        </section>

        <section className="adm-card" id="part-presets" tabIndex={-1}>
          <h2>Presets and demos</h2>
          <p className="adm-hint">The first preset is the theme’s main photo. Best photo: the demo’s homepage, 1600 × 2000 or taller. The top part is used.</p>
          <Rows title="Preset" add="Add preset" name="presets" error={error} items={values.presets} least={1} make={() => ({})} nameOf={(preset) => preset.name}
            onChange={(change) => set((old) => ({ presets: change(old.presets) }))}>
            {(preset, setPreset, at) => (
              <div className="adm-with-photo">
                <PhotoField label={preset.name || 'preset'} name={`${at}.image`} kind="preset" shape="is-tall" error={error} src={preset.image}
                  preview={preset.image && presetThumb(preset.image).src} onChange={(image) => setPreset({ image })} />
                <div>
                  <Field label="Preset name" name={`${at}.name`} error={error} maxLength={30} value={preset.name} onChange={(name) => setPreset({ name })} />
                  <Field label="Demo link" name={`${at}.demo`} error={error} inputMode="url" placeholder="https://demo.myshopify.com" value={preset.demo} onChange={(demo) => setPreset({ demo })} />
                </div>
              </div>
            )}
          </Rows>
        </section>

        {!page && (
          <section className="adm-card" id="part-page" tabIndex={-1}>
            <h2>Details page</h2>
            <p>{values.name || 'This theme'} has no page on this site yet, so links to it open the Shopify Theme Store.</p>
            <button type="button" className="adm-btn is-plain" onClick={() => set({ details: readDetails(NEW_PAGE) })}><Plus size={17} aria-hidden="true" /> Add a details page</button>
          </section>
        )}

        {page && (
          <>
            <h2 className="adm-part">Details page</h2>
            <details className="adm-card" id="part-intro" open={!details}>
              <summary>Introduction, version and colours</summary>
              <Field label="Introduction" area={3} maxLength={400} {...pageField('lead')} />
              <div className="adm-pair">
                <Field label="Version" maxLength={12} {...pageField('version')} />
                <Field label="Release date" placeholder="Nov 23, 2026" maxLength={30} {...pageField('released')} />
              </div>
              <Field label="Points next to the buy button" area={5} hint="One per line." {...pageField('points')} />
              <div className="adm-colors">
                {COLORS.map(([key, label]) => (
                  <Field key={key} type="color" label={label} name={`colors.${key}`} error={error} value={page.colors[key]} onChange={(value) => setPage((old) => ({ colors: { ...old.colors, [key]: value } }))} />
                ))}
              </div>
            </details>

            <details className="adm-card" id="part-gallery">
              <summary>Gallery <span>{page.gallery.length}</span></summary>
              <p className="adm-hint">Photos are cut to 1440 × 900, from the top.</p>
              <Rows title="Photo" add="Add photo" make={() => ({})} nameOf={(shot) => shot.label} {...list('gallery')}>
                {(shot, setShot, at) => (
                  <div className="adm-with-photo is-wide">
                    <PhotoField label={shot.label || 'gallery'} name={`${at}.src`} kind="gallery" shape="is-wide" error={error} src={shot.src} onChange={(src) => setShot({ src })} />
                    <Field label="What it shows" placeholder="Product page" name={`${at}.label`} error={error} maxLength={40} value={shot.label} onChange={(label) => setShot({ label })} />
                  </div>
                )}
              </Rows>
            </details>

            <details className="adm-card" id="part-blocks">
              <summary>Sections that help people decide <span>{page.blocks.length}</span></summary>
              <Field label="Demo page with these sections (optional)" placeholder="/pages/theme-features" {...pageField('blocksDemo')} />
              <Rows title="Section" add="Add section" make={() => ({})} nameOf={(block) => block.title} {...list('blocks')}>
                {(block, setBlock, at) => (
                  <div className="adm-with-photo is-wide">
                    <PhotoField label={block.title || 'section'} name={`${at}.img`} kind="section" shape="is-wide" error={error} src={block.img} onChange={(img) => setBlock({ img })} />
                    <div>
                      <Field label="Title" name={`${at}.title`} error={error} maxLength={80} value={block.title} onChange={(title) => setBlock({ title })} />
                      <Field label="Text" area={2} name={`${at}.text`} error={error} maxLength={400} value={block.text} onChange={(text) => setBlock({ text })} />
                      <Field label="Background" name={`${at}.tone`} error={error} value={block.tone} onChange={(tone) => setBlock({ tone })}>
                        <option value="">Plain</option><option value="deep">Dark colour</option><option value="bright">Bright colour</option>
                      </Field>
                    </div>
                  </div>
                )}
              </Rows>
            </details>

            <details className="adm-card" id="part-pages">
              <summary>Page layouts <span>{page.pages.length}</span></summary>
              <Rows title="Page" add="Add page" make={() => ({})} nameOf={(item) => item.name} {...list('pages')}>
                {(item, setItem, at) => (
                  <div className="adm-with-photo">
                    <PhotoField label={item.name || 'page'} name={`${at}.img`} kind="layout" shape="is-tall" error={error} src={item.img} onChange={(img) => setItem({ img })} />
                    <div>
                      <Field label="Page name" placeholder="Product page" name={`${at}.name`} error={error} maxLength={40} value={item.name} onChange={(name) => setItem({ name })} />
                      <Field label="Demo page" placeholder="/products/omega-3" name={`${at}.path`} error={error} value={item.path} onChange={(path) => setItem({ path })} />
                    </div>
                  </div>
                )}
              </Rows>
            </details>

            <details className="adm-card" id="part-features">
              <summary>Feature list <span>{page.features.length}</span></summary>
              <Rows title="Group" add="Add group" make={() => ({})} nameOf={(group) => group.name} {...list('features')}>
                {(group, setGroup, at) => (
                  <>
                    <Field label="Group name" placeholder="Cart and checkout" name={`${at}.name`} error={error} maxLength={60} value={group.name} onChange={(name) => setGroup({ name })} />
                    <Field label="Features" area={6} hint="One per line." name={`${at}.items`} error={error} value={group.items} onChange={(items) => setGroup({ items })} />
                  </>
                )}
              </Rows>
            </details>

            {[['specs', 'Facts', 'Fact', 'Value', 'Add fact', 1], ['faq', 'Questions before buying', 'Question', 'Answer', 'Add question', 3]].map(([name, title, first, second, add, area]) => (
              <details className="adm-card" id={`part-${name}`} key={name}>
                <summary>{title} <span>{page[name].length}</span></summary>
                <Rows title={first} add={add} make={() => ({})} nameOf={(row) => row.a} {...list(name)}>
                  {(row, setRow, at) => (
                    <div className={area === 1 ? 'adm-pair' : undefined}>
                      <Field label={first} name={`${at}.a`} error={error} maxLength={200} value={row.a} onChange={(a) => setRow({ a })} />
                      <Field label={second} area={area} name={`${at}.b`} error={error} maxLength={800} value={row.b} onChange={(b) => setRow({ b })} />
                    </div>
                  )}
                </Rows>
              </details>
            ))}
          </>
        )}
      </div>

      <FormSide parts={[['part-main', 'Main details'], ['part-presets', 'Presets and demos'], ...(page ? PAGE_PARTS : [['part-page', 'Details page']])]} changes={changes} />
      <SaveBar form={form} label={theme ? 'Save' : 'Add theme'}><NextLink href="/admin/themes" className="adm-btn is-plain">Back to themes</NextLink></SaveBar>
    </form>
  )
}
