import { notFound } from 'next/navigation'
import BlogPost from '../../../../views/BlogPost'
import { readContent } from '../../../../server/content'

// one page per article in public/data/blog-posts.json; any other address is a 404
const findPost = async (params) => {
  const { slug } = await params
  return readContent('blog-posts').find((post) => post.slug === slug) ?? notFound()
}
export const generateStaticParams = () => readContent('blog-posts').map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }) {
  const post = await findPost(params)
  return { title: `${post.title} | Pixel Template Blog`, description: post.excerpt }
}

export default async function BlogPostPage({ params }) {
  const { slug } = await findPost(params)
  return <BlogPost posts={readContent('blog-posts')} slug={slug} html={readContent('blog-content')[slug]} />
}
