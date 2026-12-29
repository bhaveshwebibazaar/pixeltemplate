/** Sends a change to the admin API. Throws an error with a message to show, and `field` for a form field. */
export async function send(method, path, body) {
  const isForm = body instanceof FormData
  let response
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      body: isForm || !body ? body : JSON.stringify(body),
      headers: isForm || !body ? undefined : { 'Content-Type': 'application/json' },
    })
  } catch {
    throw new Error('No connection to the site. Nothing was saved.')
  }
  const result = await response.json().catch(() => ({ error: `The site answered with an error (${response.status}).` }))
  if (response.status === 401) window.location.href = '/admin/login/'
  if (!response.ok) throw Object.assign(new Error(result.error), { field: result.field })
  return result
}
