import { adminRoute } from '../../../../admin/auth'
import { saveDoc } from '../../../../admin/content'

export const PUT = adminRoute(async (request) => saveDoc(new URL(request.url).searchParams.get('doc'), await request.json()))
