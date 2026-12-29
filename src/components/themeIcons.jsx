import {
  Gem, Headphones, HeartPulse, Shirt, ShoppingBasket, Tv,
} from 'lucide-react'

// Line icons lucide doesn't have, drawn to match its 24px / round-stroke style.
function makeIcon(paths) {
  return function Icon({ size = 24, strokeWidth = 2, ...rest }) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth={strokeWidth}
        strokeLinecap="round" strokeLinejoin="round" {...rest}
      >
        {paths.map((d) => <path key={d} d={d} />)}
      </svg>
    )
  }
}
const Lingerie = makeIcon([
  'M7 3.5 8.6 9', 'M17 3.5 15.4 9',
  'M3 15c0-3.5 2.4-6 5.6-6 2 0 3.4 2.6 3.4 6 0-3.4 1.4-6 3.4-6 3.2 0 5.6 2.5 5.6 6',
  'M3 15v3h18v-3',
])
const Dress = makeIcon([
  'M9 2v3.5L7.5 9 9.5 11 4.5 22h15l-5-11 2-2L15 5.5V2', 'M9.5 11h5', 'M9 5.5h6',
])
const Hanger = makeIcon([
  'M10 5a2 2 0 1 1 2 2v1.5', 'M12 8.5 3.2 15.4A1.5 1.5 0 0 0 4.1 18h15.8a1.5 1.5 0 0 0 .9-2.6L12 8.5',
])

// One icon per store niche (see `icon` in public/data/themes.json).
export const THEME_ICONS = {
  health: HeartPulse, grocery: ShoppingBasket, lingerie: Lingerie, jewellery: Gem,
  shirt: Shirt, dress: Dress, headphones: Headphones, electronics: Tv, hanger: Hanger,
}

// Each theme's main colour, taken from its live demo store (icon tiles in menus, news, etc.).
// `from` is the lighter end where a tile is a gradient; `icon` is set when white is unreadable on `main`.
const THEME_COLORS = {
  tenor: { main: '#003027', from: '#14594b' },
  poco: { main: '#fed700', from: '#ffe34d', icon: '#1f1c08' },
  flute: { main: '#202020', from: '#4a4a4a' },
  lyra: { main: '#d8b98e', from: '#e8d2b0', icon: '#111111' },
  koto: { main: '#11195c', from: '#2f3a94' },
  piano: { main: '#100c08', from: '#4a3b2f' },
  cello: { main: '#00296b', from: '#1f55a8' },
  veena: { main: '#0062ee', from: '#4a93ff' },
  viola: { main: '#121212', from: '#45464a' },
}

/** CSS variables for a theme's icon tile: --c (solid), --from / --to (gradient), --ci (icon). */
export function themeTile(id) {
  const { main, from, icon = '#ffffff' } = THEME_COLORS[id] ?? { main: '#1c1d22', from: '#3b3d44' }
  return { '--c': main, '--from': from, '--to': main, '--ci': icon }
}
