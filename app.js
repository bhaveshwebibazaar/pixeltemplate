// Starts the built site (npm run build:server) on a server whose panel runs `node app.js`, such as FASTPANEL.
// Only this server itself can reach the port: Nginx passes the visitors on to it.
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const next = require.resolve('next/dist/bin/next')

process.env.SITE_BUILD = 'server' // see next.config.mjs
process.argv = [process.execPath, next, 'start', '--port', process.env.SITE_PORT ?? '3010', '--hostname', '127.0.0.1']
require(next)
