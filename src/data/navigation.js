/**
 * Header navigation and mega-menu content: public/data/menu.json
 *   primary          the header; `menu` opens a big menu, `href` goes to a page
 *   themes.featured  theme ids listed in the menu, in order
 *   themes.gallery   scrolling screenshots, [theme id, preset number from 0]; `label` is its accessible name
 *   themes.banner    showcase banner with one store screenshot
 *   resources.fan    screenshots on the feature card
 */
function collectRealPaths(node, paths) {
  if (!node || typeof node !== 'object') return
  if (typeof node.to === 'string' && node.to.startsWith('/') && node.to !== '/') {
    paths.add(node.to)
  }
  const values = Array.isArray(node) ? node : Object.values(node)
  for (const value of values) collectRealPaths(value, paths)
}

function pathsForMenu(menu) {
  const paths = new Set()
  collectRealPaths(menu, paths)
  return paths
}

function pathMatches(pathname, path) {
  return pathname === path || pathname.startsWith(`${path}/`)
}

/** Returns isActive(item, pathname): true only when the address matches a real page of this menu item. "#" never matches. */
export function activeItems(menu) {
  const sectionPaths = Object.fromEntries(['themes', 'services', 'resources'].map((id) => [id, pathsForMenu(menu[id])]))
  return (item, pathname) => {
    if (!item || typeof pathname !== 'string') return false
    if (typeof item.href === 'string' && item.href.startsWith('/') && item.href !== '/') {
      return pathMatches(pathname, item.href)
    }
    const paths = item.menu ? sectionPaths[item.menu] : null
    if (!paths) return false
    for (const path of paths) {
      if (pathMatches(pathname, path)) return true
    }
    return false
  }
}
