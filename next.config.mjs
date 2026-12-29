/**
 * Two ways to build the site:
 *   npm run build         ready HTML files in `out/`, for any web host. Without the admin panel.
 *   npm run build:server  then `npm start`: for hosting with Node.js. With the admin panel on /admin.
 * `npm run dev` always has the admin panel.
 *
 * Admin pages and routes are named *.admin.jsx / *.admin.js, so the first way leaves them out.
 */
const isStatic = process.env.SITE_BUILD === 'static'
const isServer = process.env.SITE_BUILD === 'server'

export default {
  ...(isStatic && { output: 'export' }),
  ...(isServer && { distDir: '.next-server' }),
  pageExtensions: isStatic ? ['jsx', 'js'] : ['admin.jsx', 'admin.js', 'jsx', 'js'],
  trailingSlash: true, // about/index.html, so /about opens on every host without server rules
  images: { unoptimized: true },
  serverExternalPackages: ['sharp'],
  poweredByHeader: false,
  // no AGENTS.md in the project folder
  agentRules: false,
  experimental: { agentUpgrade: false },
}
