'use client'

import NextLink from 'next/link'
import { useRouter } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { send } from './api'
import ArticleEditor from './ArticleEditor'
import { Field, PhotoField, SaveBar, useForm } from './form'

const today = () => new Date().toLocaleDateString('en-CA') // 2026-12-28

/** Form to write an article (no post) or change one. */
export default function BlogForm({ post, html, categories }) {
  const router = useRouter()
  const form = useForm(() => (post
    ? { title: post.title, date: post.date, category: post.category, excerpt: post.excerpt, cover: post.cover }
    : { date: today() }))
  const { values, set, error } = form
  const field = (name) => ({ name, error, value: values[name], onChange: (value) => set({ [name]: value }) })

  async function onSubmit(event) {
    const saved = await form.submit(event, (data) => send(post ? 'PUT' : 'POST', post ? `blog/?slug=${encodeURIComponent(post.slug)}` : 'blog/', data), post ? 'Article saved' : 'Article published', `“${values.title}”`)
    if (!saved) return
    if (!post) router.push(`/admin/blog/${saved.slug}`)
    router.refresh()
  }

  return (
    <form ref={form.formRef} onSubmit={onSubmit} noValidate className="adm-edit">
      <header className="adm-head">
        <h1>{post ? 'Edit article' : 'Write article'}</h1>
        {post && <a className="adm-link" href={`/blog/${post.slug}/`} target="_blank" rel="noopener">See it on the site <ExternalLink size={15} aria-hidden="true" /></a>}
      </header>

      <section className="adm-card adm-edit-main">
        <Field label="Title" maxLength={140} {...field('title')} />
        <Field label="Summary" area={3} maxLength={400} hint="Shown on the blog page and in Google." {...field('excerpt')} />
      </section>

      <aside className="adm-card adm-edit-side is-kept" aria-label="Cover, date and category">
        <PhotoField label="cover" name="cover" kind="cover" shape="is-wide" error={error} src={values.cover} onChange={(cover) => set({ cover })} />
        <div>
          <Field label="Date" type="date" {...field('date')} />
          <Field label="Category" list="blog-categories" maxLength={30} placeholder="Choose or type" {...field('category')} />
          <datalist id="blog-categories">{categories.map((name) => <option key={name} value={name} />)}</datalist>
          {!post && <Field label="Page address (optional)" placeholder="Made from the title" hint="The end of the link: /blog/speed-up-your-store. It cannot be changed later." {...field('slug')} />}
        </div>
      </aside>

      <div className="adm-edit-main">
        <ArticleEditor html={html} bad={error?.field === 'html'} onChange={(text) => set({ html: text })} />
      </div>

      <SaveBar form={form} label={post ? 'Save' : 'Publish'}><NextLink href="/admin/blog" className="adm-btn is-plain">Back to blog</NextLink></SaveBar>
    </form>
  )
}
