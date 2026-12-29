'use client'

import { useEffect, useRef, useState } from 'react'
import Link from './Link'
import { usePath } from '../utils/usePath'
import { ChevronDown, Menu } from 'lucide-react'
import { activeItems } from '../data/navigation'
import { fromContent } from './ContentContext'
import MegaPanel from './MegaMenus'
import MobileMenu from './MobileMenu'

const useNav = fromContent(({ menu }) => ({ primaryNav: menu.primary, isPrimaryItemActive: activeItems(menu) }))

export default function Header() {
  const { primaryNav, isPrimaryItemActive } = useNav()
  const headerRef = useRef(null)
  const triggers = useRef({})
  const closeTimer = useRef(null)
  const openedAt = useRef(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [open, setOpen] = useState(null)
  const [canHover, setCanHover] = useState(false)
  const pathname = usePath()

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setCanHover(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    setOpen(null)
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return undefined
    function onPointerDown(event) {
      if (!headerRef.current?.contains(event.target)) {
        setOpen(null)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  function showMenu(id) {
    clearTimeout(closeTimer.current)
    openedAt.current = performance.now()
    setOpen(id)
  }

  function hideSoon() {
    if (!canHover) return
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      const panel = headerRef.current?.querySelector('.mm')
      if (panel?.contains(document.activeElement)) return
      setOpen(null)
    }, 140)
  }

  function onBlur(event) {
    if (headerRef.current?.contains(event.relatedTarget)) return
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      if (headerRef.current?.contains(document.activeElement)) return
      setOpen(null)
    }, 80)
  }

  function closeAll() {
    clearTimeout(closeTimer.current)
    setOpen(null)
    setMenuOpen(false)
  }

  function onKeyDown(event) {
    if (event.key !== 'Escape' || !open) return
    const id = open
    setOpen(null)
    triggers.current[id]?.focus()
  }

  return (
    <header
      className="site-header"
      ref={headerRef}
      onMouseLeave={hideSoon}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div className="container header-inner">
        <Link to="/" className="brand" onClick={closeAll}>
          <img src="/brand/pixel-template-logo.svg" width="466" height="80" alt="Pixel Template – Every Pixel Matters" fetchPriority="high" />
        </Link>
        <nav className="main-nav" aria-label="Primary">
          {primaryNav.map((item) => {
            const active = isPrimaryItemActive(item, pathname)
            return item.menu ? (
              <div
                className={`nav-item${open === item.menu ? ' is-open' : ''}`}
                key={item.id}
                onMouseEnter={() => { if (canHover) showMenu(item.menu) }}
              >
                <button
                  type="button"
                  className={`nav-trigger${active ? ' active' : ''}`}
                  aria-expanded={open === item.menu}
                  aria-current={active ? 'page' : undefined}
                  aria-controls={`mm-${item.menu}`}
                  ref={(node) => { triggers.current[item.id] = node }}
                  onClick={() => {
                    setOpen((current) => {
                      if (current === item.menu && performance.now() - openedAt.current < 450) return current
                      return current === item.menu ? null : item.menu
                    })
                  }}
                >
                  {item.label}
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
                {open === item.menu && <MegaPanel id={item.menu} onNavigate={closeAll} />}
              </div>
            ) : (
              <div className="nav-item" key={item.id}>
                {item.href?.startsWith('/') ? (
                  <Link
                    className={`nav-static${active ? ' active' : ''}`}
                    to={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={closeAll}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    className={`nav-static${active ? ' active' : ''}`}
                    href={item.href || '#'}
                    aria-current={active ? 'page' : undefined}
                    onClick={closeAll}
                  >
                    {item.label}
                  </a>
                )}
              </div>
            )
          })}
        </nav>
        <Link className="header-cta" to="/contact">Let's Talk <span>↗</span></Link>
        <button
          className="menu-toggle"
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => {
            setMenuOpen(true)
            setOpen(null)
          }}
        >
          <Menu />
        </button>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} isActive={isPrimaryItemActive} />
    </header>
  )
}
