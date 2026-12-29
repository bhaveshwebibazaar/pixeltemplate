import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { DATA_DIR } from '../server/content'

/**
 * Saving content files. The admin panel has no database: it changes public/data/*.json, and before
 * every change it copies the old content to .admin/backups/<section>/ (listed in log.json there).
 */
export const SECTIONS = { // files that belong together are saved, backed up and put back together
  showcase: ['showcase'],
  themes: ['themes', 'theme-details'],
  blog: ['blog-posts', 'blog-content'],
  // the forms of docs.js
  ...Object.fromEntries(['testimonials', 'theme-reviews', 'video-testimonials', 'case-studies', 'site', 'sales-features', 'about', 'pages', 'policies', 'settings', 'menu'].map((name) => [name, [name]])),
}
export const ADMIN_DIR = resolve(/* turbopackIgnore: true */ process.env.ADMIN_DIR || '.admin')
const KEEP = 100 // backups per section

const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const toText = (data) => `${JSON.stringify(data, null, 2)}\n`

/** Writes a file in one go, so a visitor never reads half of it. */
export async function writeWhole(path, content) {
  const temp = `${path}.${process.pid}.tmp`
  await writeFile(temp, content)
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await rename(temp, path)
    } catch (error) { // Windows: the file is being read just now
      if (attempt === 8 || !['EPERM', 'EACCES', 'EBUSY'].includes(error.code)) {
        await rm(temp, { force: true })
        throw error
      }
      await wait(40 * attempt)
    }
  }
}

const backupDir = (section) => join(ADMIN_DIR, 'backups', section)

export async function readLog(section) {
  try {
    return JSON.parse(await readFile(join(backupDir(section), 'log.json'), 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function backUp(section, text, action) {
  const dir = backupDir(section)
  await mkdir(dir, { recursive: true })
  const at = new Date()
  const id = `${at.toISOString().replace(/\D/g, '')}-${Math.random().toString(36).slice(2, 6)}`
  await writeFile(join(dir, `${id}.json`), text)
  const log = [{ id, at: at.toISOString(), action }, ...(await readLog(section))].slice(0, KEEP)
  await writeWhole(join(dir, 'log.json'), toText(log))
  const kept = new Set(log.map((entry) => `${entry.id}.json`))
  for (const file of await readdir(dir)) {
    if (/^\d{17}-\w+\.json$/.test(file) && !kept.has(file)) await rm(join(dir, file))
  }
}

// one change at a time, so two saves cannot overwrite each other
let queue = globalThis.__adminQueue ??= Promise.resolve()
function inTurn(job) {
  const result = queue.then(job)
  queue = globalThis.__adminQueue = result.catch(() => {})
  return result
}

/**
 * change(data) gets the current content and returns [new content, what was done]. For a section
 * of two files that is change(first, second) and [new first, new second, what was done].
 */
export function updateContent(section, change) {
  return inTurn(async () => {
    const names = SECTIONS[section]
    const paths = names.map((name) => join(DATA_DIR, `${name}.json`))
    const texts = await Promise.all(paths.map((path) => readFile(path, 'utf8')))
    const old = texts.map((text) => JSON.parse(text))
    const before = old.map(toText) // change() may alter the objects it gets
    const backup = names.length === 1 ? texts[0] : JSON.stringify(Object.fromEntries(names.map((name, i) => [name, old[i]])))
    const result = await change(...old)
    const after = names.map((_, i) => toText(result[i]))
    if (after.every((text, i) => text === before[i])) return // nothing was changed
    await backUp(section, backup, result[names.length])
    for (let i = names.length - 1; i >= 0; i -= 1) { // the list last: it never names something that is not there yet
      if (after[i] !== before[i]) await writeWhole(paths[i], after[i])
    }
  })
}

/** Puts a backup back. What it replaces is backed up too, so this can be undone. */
export async function restoreBackup(section, id) {
  const entry = Object.hasOwn(SECTIONS, section) && (await readLog(section)).find((item) => item.id === id)
  if (!entry) return false
  const data = JSON.parse(await readFile(join(backupDir(section), `${entry.id}.json`), 'utf8'))
  const names = SECTIONS[section]
  await updateContent(section, () => [...(names.length === 1 ? [data] : names.map((name) => data[name])), `Went back to before: ${entry.action}`])
  return true
}

/** The changes of all sections, newest first. */
export async function readAllLogs() {
  const logs = await Promise.all(Object.keys(SECTIONS).map(async (section) => (await readLog(section)).map((entry) => ({ ...entry, section }))))
  return logs.flat().sort((a, b) => b.at.localeCompare(a.at))
}
