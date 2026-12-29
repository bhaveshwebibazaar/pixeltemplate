import { adminRoute } from '../../../../admin/auth'
import { deletePost, savePost } from '../../../../admin/blog'

const slugOf = (request) => new URL(request.url).searchParams.get('slug') ?? ''

export const POST = adminRoute(async (request) => savePost(null, await request.json()))
export const PUT = adminRoute(async (request) => savePost(slugOf(request), await request.json()))
export const DELETE = adminRoute((request) => deletePost(slugOf(request)))
