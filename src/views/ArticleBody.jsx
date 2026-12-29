'use client'

import { useRouter } from 'next/navigation'

/** Article text. Links to other articles stay inside the site (no full page reload). */
export default function ArticleBody({ html }) {
  const router = useRouter()
  const onClick = (e) => {
    const a = e.target.closest('a[data-internal]')
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    router.push(a.getAttribute('href'))
  }
  return <article className="container blg-post-narrow blg-prose" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
}
