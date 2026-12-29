'use client'

import NextLink from 'next/link'
import { ExternalLink, FileText, History, LayoutDashboard, LogOut, Monitor, Newspaper, Palette, Settings, Star, Store } from 'lucide-react'
import { usePath } from '../utils/usePath'
import { send } from './api'
import Notices, { useNotify } from './Notices'
import TopBar from './TopBar'

const MENU = [
  ['/admin', 'Dashboard', LayoutDashboard],
  ['/admin/themes', 'Themes', Palette],
  ['/admin/showcase', 'Showcase', Store],
  ['/admin/blog', 'Blog', Newspaper],
  ['/admin/reviews', 'Reviews', Star],
  ['/admin/pages', 'Pages', FileText],
  ['/admin/settings', 'Settings', Settings],
  ['/admin/history', 'History', History],
]

function Sidebar() {
  const notify = useNotify()
  const path = usePath()
  const signOut = () => send('POST', 'logout/').then(() => { window.location.href = '/admin/login/' }, (error) => notify.failed(error.message))

  return (
    <aside className="adm-side">
      <NextLink href="/admin" className="adm-logo"><img src="/brand/pixel-template-logo.svg" width="466" height="80" alt="Pixel Template admin" /></NextLink>
      <nav aria-label="Admin">
        {MENU.map(([href, label, Icon]) => (
          <NextLink key={href} href={href} aria-current={path === href || (href !== '/admin' && path.startsWith(`${href}/`)) || (href === '/admin/themes' && path === '/admin/shopify') ? 'page' : undefined}><Icon size={18} aria-hidden="true" />{label}</NextLink>
        ))}
      </nav>
      <div className="adm-side-end">
        <a href="/" target="_blank" rel="noopener"><ExternalLink size={18} aria-hidden="true" />View site</a>
        <button type="button" onClick={signOut}><LogOut size={18} aria-hidden="true" />Sign out</button>
      </div>
    </aside>
  )
}

export default function AdminShell({ dark, local, places, children }) {
  return (
    <Notices>
      <div className="adm-shell">
        <Sidebar />
        <div className="adm-body">
          <TopBar places={places} dark={dark} />
          <main className="adm-main">
            {local && <p className="adm-note"><Monitor size={18} aria-hidden="true" /><span><strong>You are working on this computer.</strong> Your changes are not on the live site until you build and upload it.</span></p>}
            {children}
          </main>
        </div>
      </div>
    </Notices>
  )
}
