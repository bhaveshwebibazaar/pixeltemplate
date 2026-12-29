'use client'

import { useEffect } from 'react'
import { usePath } from '../utils/usePath'

/** New pages open at the top (in-page #hash links are left alone). */
export default function ScrollToTop() {
  const pathname = usePath()
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}
