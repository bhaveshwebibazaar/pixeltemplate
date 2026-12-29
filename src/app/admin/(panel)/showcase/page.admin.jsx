import { requireSignIn } from '../../../../admin/auth'
import ShowcaseEditor from '../../../../admin/ShowcaseEditor'
import { getThemes } from '../../../../server/themes'
import { readContent } from '../../../../server/content'

export const metadata = { title: 'Showcase | Admin' }

export default async function ShowcaseAdminPage() {
  await requireSignIn()
  return <ShowcaseEditor stores={readContent('showcase')} themes={getThemes().themes.map(({ id, name }) => ({ id, name }))} />
}
