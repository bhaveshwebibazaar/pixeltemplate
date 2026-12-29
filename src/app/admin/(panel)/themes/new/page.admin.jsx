import { requireSignIn } from '../../../../../admin/auth'
import ThemeForm from '../../../../../admin/ThemeForm'

export const metadata = { title: 'Add theme | Admin' }

export default async function NewThemePage() {
  await requireSignIn()
  return <ThemeForm />
}
