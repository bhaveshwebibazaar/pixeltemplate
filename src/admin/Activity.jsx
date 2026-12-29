'use client'

import { useSyncExternalStore } from 'react'

const WEEKS = 14
const DAY = 86400000
const never = () => () => {}
const keyOf = (date) => date.toLocaleDateString('en-CA') // 2026-12-28

/** Changes per day in the last weeks, one square for a day; in the visitor's own time zone. `times`: when changes were made. */
export default function Activity({ times }) {
  const ready = useSyncExternalStore(never, () => true, () => false) // the server does not know the visitor's day
  const counts = {}
  const days = []
  if (ready) {
    for (const time of times) counts[keyOf(new Date(time))] = (counts[keyOf(new Date(time))] ?? 0) + 1
    const noon = new Date()
    noon.setHours(12, 0, 0, 0)
    const back = (WEEKS - 1) * 7 + ((noon.getDay() + 6) % 7) // weeks start on Monday
    for (let i = back; i >= 0; i -= 1) days.push(new Date(noon.getTime() - i * DAY))
  }
  const nameOf = (day) => day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const countOf = (day) => counts[keyOf(day)] ?? 0
  const sum = days.reduce((all, day) => all + countOf(day), 0)

  return (
    <div className="adm-activity">
      <div className="adm-days" role="img" aria-label={`${sum} changes in the last ${WEEKS} weeks`} style={{ '--weeks': WEEKS }}>
        {days.map((day) => {
          const count = countOf(day)
          return <i key={keyOf(day)} data-level={count && Math.min(3, Math.ceil(count / 3))} title={`${nameOf(day)}: ${count} ${count === 1 ? 'change' : 'changes'}`} />
        })}
      </div>
      <p><span>{days[0] ? `${nameOf(days[0])} to today` : ' '}</span><span aria-hidden="true">Less <i data-level="0" /><i data-level="1" /><i data-level="2" /><i data-level="3" /> More</span></p>
    </div>
  )
}
