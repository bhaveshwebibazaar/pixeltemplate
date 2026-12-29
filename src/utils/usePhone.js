import { useSyncExternalStore } from 'react'

// true on phone-size screens; same width as the 680px blocks in the CSS files
const QUERY = '(max-width: 680px)'
const subscribe = (cb) => {
  const phone = window.matchMedia(QUERY)
  phone.addEventListener('change', cb)
  return () => phone.removeEventListener('change', cb)
}

// the ready-made HTML is the desktop version; phones switch as soon as the page starts
export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
