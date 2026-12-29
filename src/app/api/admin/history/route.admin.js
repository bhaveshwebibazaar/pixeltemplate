import { InputError, adminRoute } from '../../../../admin/auth'
import { restoreBackup } from '../../../../admin/files'
import { refreshSite } from '../../../../admin/photos'

export const POST = adminRoute(async (request) => {
  const { section, id } = await request.json()
  if (!(await restoreBackup(section, id))) throw new InputError('This backup is no longer there. Refresh the page.')
  refreshSite()
})
