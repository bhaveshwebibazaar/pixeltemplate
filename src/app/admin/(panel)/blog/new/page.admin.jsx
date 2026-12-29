import { requireSignIn } from '../../../../../admin/auth'
import BlogForm from '../../../../../admin/BlogForm'
import { readContent } from '../../../../../server/content'

export const metadata = { title: 'Write article | Admin' }

export default async function NewArticlePage() {
  await requireSignIn()
  return <BlogForm categories={[...new Set(readContent('blog-posts').map((post) => post.category))]} />
}
