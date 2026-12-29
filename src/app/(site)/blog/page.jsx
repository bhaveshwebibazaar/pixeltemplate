import Blog from '../../../views/Blog'
import { readContent } from '../../../server/content'

export const metadata = {
  title: 'Blog — Shopify tips and guides | Pixel Template',
  description: 'Practical guides on store design, speed, SEO and selling, written for Shopify merchants.',
}

export default function BlogPage() {
  return <Blog posts={readContent('blog-posts')} />
}
