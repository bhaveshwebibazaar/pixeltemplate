import { revalidatePath } from 'next/cache'
import { access, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { InputError } from './auth'
import { writeWhole } from './files'

/** Photos from the admin panel: public/images/<folder>, always WebP. */
export const FOLDERS = ['showcase', 'themes', 'blog', 'reviews', 'nav']
const PUBLIC = join(process.cwd(), 'public')
export const folderPath = (folder) => join(PUBLIC, 'images', folder)
const MAX_PHOTO = 12 * 1024 * 1024
const exists = (path) => access(path).then(() => true, () => false)

/** Every page shows themes (menus), so a change refreshes all pages: each is made again at its next visit. */
export const refreshSite = () => revalidatePath('/', 'layout')

/** Returns { data, info: { width, height } }, or null when no file was chosen. */
export async function preparePhoto(file, resize) {
  if (!file || typeof file === 'string' || !file.size) return null
  if (file.size > MAX_PHOTO) throw new InputError('The photo is too big: 12 MB at most.', 'photo')
  try {
    return await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 80e6 })
      .rotate().resize(resize).webp({ quality: 80 }).toBuffer({ resolveWithObject: true })
  } catch {
    throw new InputError('This file is not a photo that can be used. Try a JPG, PNG or WebP.', 'photo')
  }
}

/** Saves under a new name every time: browsers keep old photos, and backups still need them. */
export async function savePhoto(folder, base, data) {
  await mkdir(folderPath(folder), { recursive: true })
  let name = `${base}.webp`
  if (await exists(join(folderPath(folder), name))) name = `${base}-${Date.now().toString(36)}.webp`
  await writeWhole(join(folderPath(folder), name), data)
  return name
}

const inside = (width, height) => ({ width, height, fit: 'inside', withoutEnlargement: true })
const KINDS = {
  preset: { folder: 'themes', resize: { width: 1600, height: 1997, fit: 'cover', position: 'top' } }, // same shape as PRESET_IMAGE
  gallery: { folder: 'themes', resize: { width: 1440, height: 900, fit: 'cover', position: 'top' } },
  section: { folder: 'themes', resize: inside(1392, 3000) },
  layout: { folder: 'themes', resize: inside(640, 6000) },
  cover: { folder: 'blog', resize: inside(1400, 1400) },
  store: { folder: 'showcase', resize: { width: 640, height: 800, fit: 'cover', position: 'top' } },
  poster: { folder: 'reviews', resize: inside(720, 1280) },
  menu: { folder: 'nav', resize: { width: 720, height: 405, fit: 'cover' } },
  article: { folder: 'blog', resize: inside(1400, 3000) },
}

/** One photo for a form. It is used once the form it belongs to is saved. */
export async function uploadPhoto(kind, form) {
  if (!Object.hasOwn(KINDS, kind)) throw new InputError('Unknown kind of photo.')
  const { folder, resize } = KINDS[kind]
  const file = form.get('photo')
  const photo = await preparePhoto(file, resize)
  if (!photo) throw new InputError('Choose a photo.', 'photo')
  const words = String(file.name).replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-|-$/g, '')
  const base = `${words || kind}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
  const src = `/images/${folder}/${await savePhoto(folder, base, photo.data)}`
  if (kind === 'preset') await savePhoto(folder, `${base}-640`, await sharp(photo.data).resize(640).webp({ quality: 80 }).toBuffer())
  return { src, width: photo.info.width, height: photo.info.height }
}

/** Is this the address of a photo on this site? */
export const hasPhoto = async (src) =>
  typeof src === 'string' && /^\/(images|videos|theme-details)(\/[\w-]+)+\.(webp|jpg|png)$/.test(src) && exists(join(PUBLIC, src))

/** Size of a photo on this site, [width, height]. */
export async function photoSize(src, label, field) {
  const known = typeof src === 'string' && /^\/(images\/(themes|blog)|theme-details\/[a-z0-9-]+)\/[a-z0-9-]+\.webp$/.test(src)
  const path = known && join(PUBLIC, src)
  if (!path || !(await exists(path))) throw new InputError(`Add a photo: ${label}.`, field)
  const { width, height } = await sharp(path).metadata()
  return [width, height]
}
