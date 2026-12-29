import SiteShell from '../components/SiteShell'
import NotFound from '../views/NotFound'

export const metadata = { title: 'Page not found | Pixel Template' }

export default function NotFoundPage() {
  return <SiteShell><NotFound /></SiteShell>
}
