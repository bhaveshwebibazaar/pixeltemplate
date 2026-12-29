'use client'

import { createContext, useContext } from 'react'

const ThemesContext = createContext(null)

/** Gives the theme content (getThemes() in src/server/themes.js) to all client components of the site. */
export function ThemesProvider({ value, children }) {
  return <ThemesContext value={value}>{children}</ThemesContext>
}

export const useThemes = () => useContext(ThemesContext)

/** A hook for lists made from the theme content: they are made once, not on every render.
 *  const useDemos = fromThemes(({ themes }) => …) */
export function fromThemes(make) {
  const made = new WeakMap()
  return () => {
    const content = useThemes()
    if (!made.has(content)) made.set(content, make(content))
    return made.get(content)
  }
}
