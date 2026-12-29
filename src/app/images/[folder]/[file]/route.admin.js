import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { FOLDERS, folderPath } from '../../../../admin/photos'

/** Photos added in the admin panel: `npm start` only knows the files that were in public/ when the site was built. */
export async function GET(request, { params }) {
  const { folder, file } = await params
  if (!FOLDERS.includes(folder) || !/^[a-z0-9-]+\.webp$/.test(file)) return new Response('Not found', { status: 404 })
  try {
    return new Response(await readFile(join(folderPath(folder), file)), {
      headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
