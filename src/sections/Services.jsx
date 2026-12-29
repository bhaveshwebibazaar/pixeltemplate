'use client'

import Link from '../components/Link'
import { ArrowUpRight } from 'lucide-react'
import { Layers } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { useContent } from '../components/ContentContext'

export default function Services() {
  const { services: copy } = useContent()
  return <section className="section services-section"><div className="container services-layout"><SectionHeading eyebrow={copy.eyebrow} icon={Layers} title={<>{copy.title} <span className="px-hl">{copy.titleAccent}</span></>} text={copy.text} dots/><ul className="service-list">{copy.items.map(({ label, to }, i) => <li key={label}><Link className="service-row" to={to}><span>0{i + 1}</span><h3>{label}</h3><ArrowUpRight aria-hidden="true" /></Link></li>)}</ul></div></section>
}
