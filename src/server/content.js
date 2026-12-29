import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const DATA_DIR = join(process.cwd(), 'public', 'data')

/** Content of public/data/<name>.json as it is now. Only for server components: pass the result on as props.
 *  Files read this way can be changed in the admin panel without a new build. */
export function readContent(name) {
  const file = join(DATA_DIR, `${name}.json`)
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(`public/data/${name}.json could not be read: ${error.message}`)
  }
}
