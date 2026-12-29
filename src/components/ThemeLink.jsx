'use client'

import Link from './Link'
import { useThemes } from './ThemesContext'
import { withUtm } from '../utils/utm'

/**
 * Link to a theme: opens its details page on this site when it has one,
 * otherwise `href` (Shopify Theme Store) in a new tab with UTM tags.
 *   id       theme id, e.g. "tenor"
 *   href     Theme Store URL
 *   content  utm_content, the spot on the page
 *   note     add a hidden "(opens in a new tab)" for Theme Store links; pass false
 *            when the link already has an aria-label
 */
export default function ThemeLink({ id, href, content, note = true, children, ...rest }) {
  const path = useThemes().themes.find((theme) => theme.id === id)?.path
  if (path) return <Link to={path} {...rest}>{children}</Link>
  return (
    <a href={withUtm(href, content, id)} target="_blank" rel="noopener" {...rest}>
      {children}
      {note && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
