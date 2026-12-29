'use client'

import { useState } from 'react'
import { send } from './api'

export default function LoginForm() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event) {
    event.preventDefault()
    const password = new FormData(event.currentTarget).get('password')
    setBusy(true)
    setError('')
    try {
      await send('POST', 'login/', { password })
      window.location.href = '/admin/'
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <form method="post" onSubmit={onSubmit}>
      <label className="adm-field">
        <span>Password</span>
        <input type="password" name="password" autoComplete="current-password" required autoFocus aria-invalid={Boolean(error)} aria-describedby="login-error" />
      </label>
      <p className="adm-error" id="login-error" role="alert">{error}</p>
      <button className="adm-btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}
