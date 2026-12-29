'use client'

import { useSyncExternalStore } from 'react'

const never = () => () => {}

/** A moment in the visitor's own time zone (the server may be in another one). */
export default function LocalTime({ at }) {
  const text = useSyncExternalStore(
    never,
    () => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    () => at.slice(0, 10),
  )
  return <time dateTime={at}>{text}</time>
}
