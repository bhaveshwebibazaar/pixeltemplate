import { cookies } from 'next/headers'
import AdminShell from '../../../admin/AdminShell'
import { requireSignIn } from '../../../admin/auth'
import { DOCS, MENUS } from '../../../admin/docs'
import { MODE_COOKIE } from '../../../admin/mode'
import { readContent } from '../../../server/content'

/** Every page of the panel, for the search in the top bar: [address, name, kind]. */
const placesOf = () => [
  ['/admin/showcase', 'Showcase', 'Page'],
  ['/admin/themes', 'Themes', 'Page'],
  ['/admin/blog', 'Blog', 'Page'],
  ...Object.entries(MENUS).map(([menu, [title]]) => [`/admin/${menu}`, title, 'Page']),
  ['/admin/history', 'History', 'Page'],
  ['/admin/shopify', 'Update from Shopify', 'Page'],
  ['/admin/themes/new', 'Add theme', 'Themes'],
  ['/admin/blog/new', 'Write article', 'Blog'],
  ...Object.entries(DOCS).map(([id, doc]) => [`/admin/${doc.menu}/${id}`, doc.title, MENUS[doc.menu][0]]),
  ...readContent('themes').themes.map(({ id, name }) => [`/admin/themes/${id}`, name, 'Theme']),
  ...readContent('blog-posts').map(({ slug, title }) => [`/admin/blog/${slug}`, title, 'Article']),
]

export default async function PanelLayout({ children }) {
  await requireSignIn()
  const dark = (await cookies()).get(MODE_COOKIE)?.value === 'dark'
  return <AdminShell dark={dark} local={process.env.NODE_ENV === 'development'} places={placesOf()}>{children}</AdminShell>
}
