import NextLink from 'next/link'
import { ArrowRight, FileText, Newspaper, Palette, Pencil, Plus, Settings, Star, Store } from 'lucide-react'
import Activity from '../../../admin/Activity'
import { requireSignIn } from '../../../admin/auth'
import { DOCS } from '../../../admin/docs'
import { readAllLogs } from '../../../admin/files'
import LocalTime from '../../../admin/LocalTime'
import StoreChart from '../../../admin/StoreChart'
import { presetThumb } from '../../../data/themeShowcase'
import { getThemes } from '../../../server/themes'
import { readContent } from '../../../server/content'

const ICONS = { showcase: Store, themes: Palette, blog: Newspaper, reviews: Star, pages: FileText, settings: Settings }
/** The part of the panel a changed file belongs to; it has its own icon and colour. */
const partOf = (section) => (ICONS[section] ? section : Object.values(DOCS).find((doc) => doc.file === section)?.menu ?? 'pages')
const count = (number, one, more = `${one}s`) => `${number} ${number === 1 ? one : more}`
const day = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export default async function DashboardPage() {
  await requireSignIn()
  const { themes } = getThemes()
  const stores = readContent('showcase')
  const posts = readContent('blog-posts')
  const log = await readAllLogs()

  const perCategory = {}
  for (const { category } of stores) perCategory[category] = (perCategory[category] ?? 0) + 1
  const rows = themes.map((theme) => ({ ...theme, stores: stores.filter((store) => store.theme === theme.id).length }))
  const most = Math.max(...rows.map((theme) => theme.stores), 1)
  const biggest = (list) => list.sort((a, b) => b[1] - a[1])
  const reviews = themes.reduce((sum, theme) => sum + (theme.reviews?.total ?? 0), 0)
  const positive = themes.reduce((sum, theme) => sum + (theme.reviews?.positive ?? 0), 0)
  const newest = posts.map((post) => post.date).sort().at(-1)

  const numbers = [
    ['Showcase stores', stores.length, `in ${count(Object.keys(perCategory).length, 'category', 'categories')}`, '/admin/showcase', 'showcase'],
    ['Themes', themes.length, `with ${count(themes.reduce((sum, theme) => sum + theme.presets.length, 0), 'preset')}`, '/admin/themes', 'themes'],
    ['Theme reviews', reviews, reviews ? `${Math.floor((positive / reviews) * 100)}% positive` : 'None yet', '/admin/reviews/theme-reviews', 'reviews'],
    ['Blog articles', posts.length, newest ? `Newest: ${day(newest)}` : 'None yet', '/admin/blog', 'blog'],
  ]

  return (
    <>
      <header className="adm-head">
        <div><h1>Dashboard</h1><p>What is on your site now, and what was changed.</p></div>
        <div className="adm-head-tools">
          <NextLink href="/admin/blog/new" className="adm-btn is-plain"><Pencil size={16} aria-hidden="true" /> Write article</NextLink>
          <NextLink href="/admin/themes/new" className="adm-btn"><Plus size={18} aria-hidden="true" /> Add theme</NextLink>
        </div>
      </header>

      <ul className="adm-numbers">
        {numbers.map(([label, value, about, href, part]) => {
          const Icon = ICONS[part]
          return (
            <li key={label}>
              <NextLink href={href} data-part={part}>
                <span>{label}</span>
                <strong>{value.toLocaleString('en-US')}</strong>
                <small>{about}</small>
                <Icon size={22} aria-hidden="true" />
              </NextLink>
            </li>
          )
        })}
      </ul>

      <div className="adm-two">
        <StoreChart total={stores.length} groups={{ Themes: biggest(rows.map((theme) => [theme.name, theme.stores])), Categories: biggest(Object.entries(perCategory)) }} />
        <section className="adm-card">
          <header className="adm-card-head"><h2>Latest changes</h2><NextLink href="/admin/history">See all <ArrowRight size={15} aria-hidden="true" /></NextLink></header>
          <Activity times={log.map((entry) => entry.at)} />
          {log.length ? (
            <ul className="adm-log">
              {log.slice(0, 4).map((entry) => {
                const part = partOf(entry.section)
                const Icon = ICONS[part]
                return <li key={entry.id} data-part={part}><Icon size={17} aria-hidden="true" /><div><span>{entry.action}</span><LocalTime at={entry.at} /></div></li>
              })}
            </ul>
          ) : <p>Nothing has been changed in the admin panel yet.</p>}
        </section>
      </div>

      <section className="adm-card adm-table-card" data-part="themes">
        <header className="adm-card-head"><h2>Your themes</h2><NextLink href="/admin/themes">Manage themes <ArrowRight size={15} aria-hidden="true" /></NextLink></header>
        <table className="adm-table">
          <thead><tr><th>Theme</th><th>Price</th><th>Presets</th><th>Reviews</th><th>Stores in the showcase</th><th><span className="adm-hidden">Edit</span></th></tr></thead>
          <tbody>
            {rows.map((theme) => (
              <tr key={theme.id}>
                <td><div><img src={presetThumb(theme.presets[0].img).src} alt="" width="640" height="800" loading="lazy" decoding="async" /><span><strong>{theme.name}{theme.badge && <b>{theme.badge}</b>}</strong>{theme.category}</span></div></td>
                <td data-label="Price"><span className="adm-pill" data-part="blog">{theme.price}</span></td>
                <td data-label="Presets">{theme.presets.length}</td>
                <td data-label="Reviews">{theme.reviews ? <>{theme.reviews.total} <small>{theme.reviews.percent}% positive</small></> : <small>None yet</small>}</td>
                <td data-label="Stores"><div className="adm-meter"><span>{theme.stores}</span><i aria-hidden="true" style={{ '--part': theme.stores / most }} /></div></td>
                <td><NextLink href={`/admin/themes/${theme.id}`} className="adm-icon" title="Edit" aria-label={`Edit ${theme.name}`}><Pencil size={16} /></NextLink></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
