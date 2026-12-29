import { adminRoute } from '../../../../admin/auth'
import { uploadPhoto } from '../../../../admin/photos'

export const POST = adminRoute(async (request) => uploadPhoto(new URL(request.url).searchParams.get('kind'), await request.formData()))
