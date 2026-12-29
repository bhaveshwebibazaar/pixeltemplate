import { InputError } from './auth'

/** Checks for what is typed in the forms. Every function returns the clean value or throws an InputError. */
export function text(value, label, field, { max = 200, optional = false, spaces = false } = {}) {
  const clean = String(value ?? '').replace(spaces ? /[\r\n\t]+/g : /\s+/g, ' ').trim() // spaces: double ones stay
  if (!clean && !optional) throw new InputError(`Fill in: ${label}.`, field)
  if (clean.length > max) throw new InputError(`${label} is too long: ${max} characters at most.`, field)
  return clean
}

/** A text box with one item per line. */
export function lines(value, label, field, { max = 200, most = 60 } = {}) {
  const list = [...new Set(String(value ?? '').split('\n').map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean))]
  if (!list.length) throw new InputError(`Fill in: ${label}.`, field)
  if (list.length > most) throw new InputError(`${label}: ${most} lines at most.`, field)
  const long = list.find((line) => line.length > max)
  if (long) throw new InputError(`${label}: a line can have ${max} characters at most (“${long.slice(0, 30)}…”).`, field)
  return list
}

export function link(value, label, field, { optional = false } = {}) {
  const typed = text(value, label, field, { max: 500, optional })
  if (!typed) return ''
  let url
  try {
    url = new URL(/^[a-z]+:\/\//i.test(typed) ? typed : `https://${typed}`)
  } catch { /* checked below */ }
  if (!url || !/^https?:$/.test(url.protocol) || !url.hostname.includes('.') || url.username || url.password) {
    throw new InputError(`${label} is not a web address. Example: https://store.com`, field)
  }
  return url.href === `${url.origin}/` ? url.origin : url.href
}

/** A page of the demo store: "/pages/about". A full link is shortened. */
export function pagePath(value, label, field, options) {
  const typed = text(value, label, field, { max: 300, ...options })
  if (!typed) return ''
  const path = typed.replace(/^https?:\/\/[^/]+/i, '') || '/'
  if (!/^\/(?![/\\])/.test(path)) throw new InputError(`${label} has to start with a slash. Example: /pages/about`, field)
  return path
}

export const rows = (value, label, field, { most = 30, least = 0 } = {}) => {
  const list = Array.isArray(value) ? value : []
  if (list.length < least) throw new InputError(`${label}: add at least ${least === 1 ? 'one' : least}.`, field)
  if (list.length > most) throw new InputError(`${label}: ${most} at most.`, field)
  return list
}

export function noTwins(names, label, field) {
  const at = names.findIndex((name, i) => names.findIndex((other) => other.toLowerCase() === name.toLowerCase()) !== i)
  if (at >= 0) throw new InputError(`${label} “${names[at]}” is there twice.`, field(at))
}
