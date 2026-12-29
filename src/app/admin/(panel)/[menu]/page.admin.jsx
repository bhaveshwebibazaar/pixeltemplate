import NextLink from 'next/link'
import { redirect } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { requireSignIn } from '../../../../admin/auth'
import { MENUS, docsOf } from '../../../../admin/docs'
import { readContent } from '../../../../server/content'

export async function generateMetadata({ params }) {
  return { title: `${MENUS[(await params).menu]?.[0] ?? 'Not found'} | Admin` }
}

/** /admin/reviews, /admin/pages and /admin/settings: the forms of src/admin/docs.js to choose from. */
export default async function MenuPage({ params }) {
  await requireSignIn()
  const { menu } = await params
  if (!Object.hasOwn(MENUS, menu)) redirect('/admin/')
  const [title, about] = MENUS[menu]
  return (
    <>
      <header className="adm-head"><div><h1>{title}</h1><p>{about}</p></div></header>
      <ul className="adm-docs" data-part={menu}>
        {docsOf(menu).map(([id, doc]) => (
          <li key={id}>
            <NextLink href={`/admin/${menu}/${id}`}>
              <span><strong>{doc.title}</strong><span>{doc.about}</span></span>
              {doc.count && <span className="adm-count">{doc.count(readContent(doc.file))}</span>}
              <ChevronRight size={18} aria-hidden="true" />
            </NextLink>
          </li>
        ))}
      </ul>
    </>
  )
}
