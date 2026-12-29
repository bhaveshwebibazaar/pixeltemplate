import { createHmac, scrypt, timingSafeEqual } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ADMIN_DIR } from './files'

/**
 * Sign-in of the admin panel. One password, set with `npm run admin:password`; its hash is in
 * .admin/password.json. A session is a signed cookie, so nothing about it is stored.
 */
const COOKIE = 'pt_admin'
const SESSION_DAYS = 7
const WINDOW = 15 * 60 * 1000
const MAX_PER_VISITOR = 5 // wrong passwords in 15 minutes
const MAX_TOTAL = 60
const hashOf = promisify(scrypt)

async function readConfig() {
  try {
    return JSON.parse(await readFile(join(ADMIN_DIR, 'password.json'), 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}
export const hasPassword = async () => Boolean(await readConfig())

const same = (a, b) => a.length === b.length && timingSafeEqual(a, b)
const sign = (text, secret) => createHmac('sha256', secret).update(text).digest('base64url')

const failures = globalThis.__adminFailures ??= new Map() // visitor -> times of wrong passwords
function recentFailures() {
  const since = Date.now() - WINDOW
  let total = 0
  for (const [visitor, times] of failures) {
    const recent = times.filter((t) => t > since)
    if (recent.length) failures.set(visitor, recent)
    else failures.delete(visitor)
    total += recent.length
  }
  return total
}

/** Returns null when signed in, otherwise the message to show. */
export async function signIn(password) {
  const config = await readConfig()
  if (!config) return 'No password has been set yet.'
  const list = await headers()
  const visitor = (list.get('x-forwarded-for') ?? 'local').split(',').pop().trim() // last one: added by our own proxy
  if (recentFailures() >= MAX_TOTAL || (failures.get(visitor)?.length ?? 0) >= MAX_PER_VISITOR) {
    return 'Too many wrong passwords. Try again in 15 minutes.'
  }
  const attempts = failures.get(visitor) ?? []
  attempts.push(Date.now()) // counted before the slow check, so parallel tries count too
  failures.set(visitor, attempts)
  const ok = typeof password === 'string' && password.length <= 200
    && same(await hashOf(password, config.salt, 64), Buffer.from(config.hash, 'hex'))
  if (!ok) return 'Wrong password.'
  failures.delete(visitor)

  const body = String(Date.now() + SESSION_DAYS * 864e5)
  const store = await cookies()
  store.set(COOKIE, `${body}.${sign(body, config.secret)}`, {
    httpOnly: true, sameSite: 'strict', path: '/', maxAge: SESSION_DAYS * 86400,
    secure: list.get('x-forwarded-proto')?.split(',')[0] === 'https',
  })
  return null
}

export async function signOut() {
  (await cookies()).delete(COOKIE)
}

export async function isSignedIn() {
  const [body, signature] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  const config = await readConfig()
  if (!body || !signature || !config) return false
  return same(Buffer.from(signature), Buffer.from(sign(body, config.secret))) && Number(body) > Date.now()
}

/** For admin pages: visitors who are not signed in go to the sign-in page. */
export async function requireSignIn() {
  if (!(await isSignedIn())) redirect('/admin/login/')
}

/** Wraps an admin API route: checks the origin and the session, and turns errors into messages. */
export function adminRoute(handler, { open = false } = {}) {
  return async (request, context) => {
    const origin = request.headers.get('origin')
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
    let sameSite = false
    try { sameSite = new URL(origin).host === host } catch { /* no or bad origin */ }
    if (!sameSite) return Response.json({ error: 'Request from another site.' }, { status: 403 })
    if (!open && !(await isSignedIn())) return Response.json({ error: 'You are signed out. Sign in again.' }, { status: 401 })
    try {
      return Response.json((await handler(request, context)) ?? { ok: true })
    } catch (error) {
      if (error instanceof InputError) return Response.json({ error: error.message, field: error.field }, { status: 400 })
      console.error(error)
      return Response.json({ error: `Not saved: ${error.message}` }, { status: 500 })
    }
  }
}

/** A mistake in what was typed or sent; `field` is the form field to mark. */
export class InputError extends Error {
  constructor(message, field) {
    super(message)
    this.field = field
  }
}
