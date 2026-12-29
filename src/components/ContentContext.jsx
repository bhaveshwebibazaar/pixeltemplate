'use client'

import { createContext, useContext, useMemo } from 'react'
import { contactLinks } from '../data/contact'

const ContentContext = createContext(null)

/** Gives texts from public/data (src/server/site.js) to client components. A page adds its own texts to the shared ones. */
export function ContentProvider({ value, children }) {
  const shared = useContext(ContentContext)
  const all = useMemo(() => ({ ...shared, ...value }), [shared, value])
  return <ContentContext value={all}>{children}</ContentContext>
}

export const useContent = () => useContext(ContentContext)

/** A hook for values made from the texts: they are made once, not on every render.
 *  const useSteps = fromContent(({ affiliate }) => …) */
export function fromContent(make) {
  const made = new WeakMap()
  return () => {
    const content = useContent()
    if (!made.has(content)) made.set(content, make(content))
    return made.get(content)
  }
}

/** Contact details with their links, and the days a visitor has to claim the free perks. */
export const useContact = fromContent(({ contact, claimDays }) => ({ ...contact, ...contactLinks(contact), CLAIM_DAYS: claimDays }))
