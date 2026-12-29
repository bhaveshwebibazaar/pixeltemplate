// npm run build / build:server / start: sets SITE_BUILD (see next.config.mjs) and runs Next.js.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

const COMMANDS = { build: ['static', 'build'], 'build:server': ['server', 'build'], start: ['server', 'start'] }
const [name, ...rest] = process.argv.slice(2)
const [mode, command] = COMMANDS[name]

const next = createRequire(import.meta.url).resolve('next/dist/bin/next')
const { status } = spawnSync(process.execPath, [next, command, ...rest], {
  stdio: 'inherit',
  env: { ...process.env, SITE_BUILD: mode },
})
if (status) process.exit(status)
if (name === 'build') await import('./fix-export.mjs')
