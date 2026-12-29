// Shows the finished site from out/ on this computer: npm run preview  (or: npm run preview -- 4000)
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'

const root = resolve('out')
const port = Number(process.argv[2]) || 4173
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
}

if (!existsSync(join(root, 'index.html'))) {
  console.error('Run "npm run build" first.')
  process.exit(1)
}

createServer((req, res) => {
  let path = '/'
  try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname) } catch { /* bad address: 404 below */ }
  let file = resolve(join(root, path))
  if (file !== root && !file.startsWith(root + sep)) file = join(root, '404.html')
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  const found = existsSync(file) && !file.endsWith('404.html')
  if (!found) file = join(root, '404.html')
  if (!existsSync(file)) { // a build is running
    res.writeHead(503).end('The site is being built, try again in a moment.')
    return
  }
  const { size } = statSync(file)
  const headers = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes' }
  const range = found && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '') // videos are asked for in parts
  if (range && Number(range[1]) < size) {
    const start = Number(range[1])
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 })
    createReadStream(file, { start, end }).pipe(res)
    return
  }
  res.writeHead(found ? 200 : 404, { ...headers, 'Content-Length': size })
  createReadStream(file).pipe(res)
}).listen(port, () => console.log(`http://localhost:${port}`))
