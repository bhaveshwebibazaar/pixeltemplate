'use client'

import { useState, useSyncExternalStore } from 'react'
import { Maximize, Minimize, Moon, Sun } from 'lucide-react'
import { MODE_COOKIE } from './mode'

const onFullScreen = (changed) => {
  document.addEventListener('fullscreenchange', changed)
  return () => document.removeEventListener('fullscreenchange', changed)
}
const never = () => () => {}

/** Dark mode and full screen. The mode is kept in a cookie, so the server sends the page in the right colours at once. */
export default function ScreenTools({ dark: before }) {
  const [dark, setDark] = useState(before)
  const full = useSyncExternalStore(onFullScreen, () => Boolean(document.fullscreenElement), () => false)
  const canFill = useSyncExternalStore(never, () => document.fullscreenEnabled, () => true) // not on an iPhone

  function changeMode(event) {
    event.currentTarget.closest('.adm').dataset.mode = dark ? 'light' : 'dark'
    document.cookie = `${MODE_COOKIE}=${dark ? 'light' : 'dark'}; path=/admin; max-age=31536000; samesite=lax`
    setDark(!dark)
  }
  // refused by the browser: nothing changes
  const fill = () => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})
  const fullName = full ? 'Leave full screen' : 'Full screen'
  const modeName = dark ? 'Light mode' : 'Dark mode'

  return (
    <div className="adm-screen">
      {canFill && <button type="button" title={fullName} aria-label={fullName} onClick={fill}>{full ? <Minimize size={20} /> : <Maximize size={20} />}</button>}
      <button type="button" title={modeName} aria-label={modeName} onClick={changeMode}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
    </div>
  )
}
