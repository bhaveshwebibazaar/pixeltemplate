import { requireSignIn } from '../../../../admin/auth'
import BlogList from '../../../../admin/BlogList'
import { coverOf } from '../../../../data/blog'
import { readContent } from '../../../../server/content'

export const metadata = { title: 'Blog | Admin' }

export default async function BlogAdminPage() {
  await requireSignIn()
  return <BlogList posts={readContent('blog-posts').map((post) => ({ ...post, cover: coverOf(post) }))} />
}
