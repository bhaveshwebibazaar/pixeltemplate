'use client'

import { useState } from 'react'

/** Showcase stores per theme or per category, as columns of pixels (rows on a phone, or when there are many). `groups`: { name: [[label, count], …] } */
export default function StoreChart({ groups, total }) {
  const names = Object.keys(groups)
  const [group, setGroup] = useState(names[0])
  const [at, setAt] = useState(null)
  const rows = groups[group]
  const most = Math.max(...rows.map(([, count]) => count), 1)
  const share = (count) => `${Math.round((count / Math.max(total, 1)) * 100)}% of all stores`

  return (
    <section className="adm-card adm-chart-card" data-part={group === names[0] ? 'themes' : 'showcase'}>
      <header className="adm-card-head">
        <h2>Showcase stores</h2>
        <div className="adm-switch" role="group" aria-label="Count stores per">
          {names.map((name) => <button key={name} type="button" aria-pressed={group === name} onClick={() => { setGroup(name); setAt(null) }}>{name}</button>)}
        </div>
      </header>
      <ul className={rows.length > 10 ? 'adm-chart is-rows' : 'adm-chart'} key={group} onMouseLeave={() => setAt(null)}>
        {rows.map(([label, count], i) => (
          <li key={label} style={{ '--part': count / most }} tabIndex={0} aria-label={`${label}: ${count} stores, ${share(count)}`}
            onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}>
            <span className="adm-chart-label">{label}</span>
            <span className="adm-chart-mark"><strong>{count}</strong>{count > 0 && <i />}</span>
            {at === i && <span className="adm-tip"><strong>{share(count)}</strong>{label}</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}
