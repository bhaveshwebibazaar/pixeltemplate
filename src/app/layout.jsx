// Shared by the site and the admin panel. The site's own header, footer and CSS: src/components/SiteShell.jsx
export const metadata = {
  title: 'Pixel Template — Premium Shopify Themes',
  description: 'Premium Shopify themes and digital commerce experiences.',
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: '16x16 32x32 48x48 64x64' },
      { url: '/favicon-32.png?v=2', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png?v=2', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon.png?v=2',
  },
}

export const viewport = { themeColor: '#ffffff' }

const FONT = 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,500&display=swap'

export default function RootLayout({ children }) {
  return (
    // data-scroll-behavior: a new page opens at the top at once, without the smooth scroll of the #links
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://cdn.shopify.com" crossOrigin="" />
        <link rel="preconnect" href="https://cdn.shopify.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONT} />
      </head>
      {/* browser extensions (e.g. ColorZilla) add attributes to <body>; without this, React reports them as an error */}
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
