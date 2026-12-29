import { redirect } from 'next/navigation'
import { requireSignIn } from '../../../../../admin/auth'
import BlogForm from '../../../../../admin/BlogForm'
import { coverOf } from '../../../../../data/blog'
import { readContent } from '../../../../../server/content'

export const metadata = { title: 'Edit article | Admin' }

export default async function EditArticlePage({ params }) {
  await requireSignIn()
  const { slug } = await params
  const posts = readContent('blog-posts')
  const post = posts.find((item) => item.slug === slug)
  if (!post) redirect('/admin/blog/')
  return (
    <BlogForm key={slug} post={{ ...post, cover: coverOf(post) }} html={readContent('blog-content')[slug] ?? ''}
      categories={[...new Set(posts.map((item) => item.category))]} />
  )
}
