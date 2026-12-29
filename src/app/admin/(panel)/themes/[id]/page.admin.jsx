import { redirect } from 'next/navigation'
import { requireSignIn } from '../../../../../admin/auth'
import { readLog } from '../../../../../admin/files'
import ThemeForm from '../../../../../admin/ThemeForm'
import { readContent } from '../../../../../server/content'

export const metadata = { title: 'Edit theme | Admin' }

export default async function EditThemePage({ params }) {
  await requireSignIn()
  const { id } = await params
  const theme = readContent('themes').themes.find((item) => item.id === id)
  if (!theme) redirect('/admin/themes/')
  return <ThemeForm key={id} theme={theme} details={readContent('theme-details')[id]} changes={(await readLog('themes')).slice(0, 3)} />
}
