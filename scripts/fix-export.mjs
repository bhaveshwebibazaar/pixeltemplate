// Runs after `next build`. On Windows, Next.js 16 writes the files it preloads for faster page
// changes as folders (__next.themes/__PAGE__.txt), but the browser asks for one flat name
// (__next.themes.__PAGE__.txt). This gives them the right name; on other systems there is nothing to do.
import { readdirSync, renameSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'

let fixed = 0
function flatten(dir, base, prefix) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const name = `${prefix}.${entry.name}`
    if (entry.isDirectory()) flatten(join(dir, entry.name), base, name)
    else {
      renameSync(join(dir, entry.name), join(base, name))
      fixed += 1
    }
  }
}

function visit(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (!statSync(path).isDirectory()) continue
    if (name.startsWith('__next.')) {
      flatten(path, dir, name)
      rmSync(path, { recursive: true })
    } else if (name !== '_next') visit(path)
  }
}

visit('out')
if (fixed) console.log(`Preload files renamed: ${fixed}`)
