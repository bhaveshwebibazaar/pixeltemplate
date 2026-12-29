import { cookies } from 'next/headers'
import { MODE_COOKIE } from '../../admin/mode'
import '../../admin/admin.css'

export const metadata = {
  title: 'Admin | Pixel Template',
  description: null,
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }) {
  const mode = (await cookies()).get(MODE_COOKIE)?.value === 'dark' ? 'dark' : 'light'
  return <div className="adm" data-mode={mode}>{children}</div>
}
