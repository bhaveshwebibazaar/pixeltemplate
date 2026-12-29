import { adminRoute } from '../../../../admin/auth'
import { deleteTheme, saveTheme } from '../../../../admin/themes'

const idOf = (request) => new URL(request.url).searchParams.get('id') ?? ''

export const POST = adminRoute(async (request) => saveTheme(null, await request.json()))
export const PUT = adminRoute(async (request) => saveTheme(idOf(request), await request.json()))
export const DELETE = adminRoute((request) => deleteTheme(idOf(request)))
