import { adminRoute } from '../../../../../admin/auth'
import { orderThemes } from '../../../../../admin/themes'

export const PUT = adminRoute(async (request) => orderThemes((await request.json()).ids))
