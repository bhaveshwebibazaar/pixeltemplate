// npm run admin:password: sets the password of the admin panel. Only a hash of it is saved.
import { randomBytes, scryptSync } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const MIN = 10
const dir = resolve(process.env.ADMIN_DIR || '.admin')

/** Asks without showing what is typed. */
function ask(question) {
  return new Promise((done) => {
    const { stdin, stdout } = process
    let text = ''
    stdout.write(question)
    stdin.setRawMode(true)
    stdin.setEncoding('utf8')
    stdin.resume()
    const onData = (data) => {
      for (const key of data) {
        if (key === '\u0003') process.exit(1) // Ctrl+C
        if (key === '\r' || key === '\n') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.off('data', onData)
          stdout.write('\n')
          return done(text)
        }
        if (key === '\u007f' || key === '\b') {
          if (text) { text = text.slice(0, -1); stdout.write('\b \b') }
        } else if (key >= ' ') { text += key; stdout.write('*') }
      }
    }
    stdin.on('data', onData)
  })
}

if (!process.stdin.isTTY) {
  console.error('Run this command in a terminal window.')
  process.exit(1)
}

const password = await ask(`New admin password (at least ${MIN} characters): `)
if (password.length < MIN) {
  console.error(`Too short: use at least ${MIN} characters. Nothing was changed.`)
  process.exit(1)
}
if (await ask('Type it again: ') !== password) {
  console.error('The two passwords are not the same. Nothing was changed.')
  process.exit(1)
}

const salt = randomBytes(16).toString('hex')
const hash = scryptSync(password, salt, 64).toString('hex')
mkdirSync(dir, { recursive: true })
// a new secret also signs out everyone who was signed in
writeFileSync(join(dir, 'password.json'), JSON.stringify({ salt, hash, secret: randomBytes(32).toString('hex') }, null, 2), { mode: 0o600 })
console.log('Saved. Open /admin and sign in with the new password.')
