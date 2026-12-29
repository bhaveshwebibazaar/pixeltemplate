import { adminRoute } from '../../../../admin/auth'
import { addStore, deleteStore, editStore } from '../../../../admin/showcase'

const slugOf = (request) => new URL(request.url).searchParams.get('slug')

export const POST = adminRoute(async (request) => addStore(await request.formData()))
export const PUT = adminRoute(async (request) => editStore(slugOf(request), await request.formData()))
export const DELETE = adminRoute((request) => deleteStore(slugOf(request)))
