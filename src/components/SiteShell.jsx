import Script from 'next/script'
import ScrollToTop from './ScrollToTop'
import AnnouncementBar from './AnnouncementBar'
import Header from './Header'
import Footer from './Footer'
import OfferPopup from './OfferPopup'
import { ContentProvider } from './ContentContext'
import { ThemesProvider } from './ThemesContext'
import { getShared } from '../server/site'
import { getThemes } from '../server/themes'
import '../app/styles'

const ZOHO = 'https://salesiq.zohopublic.in/widget?wc=siq93f38201da244cbe219b2cab71813c85342abc57dd769c6885e2bde57d2b90da'

/** Everything around a page of the public site. The admin panel does not use it. */
export default function SiteShell({ children }) {
  return (
    <ThemesProvider value={getThemes()}>
      <ContentProvider value={getShared()}>
        <div id="root">
          <ScrollToTop />
          <AnnouncementBar />
          <Header />
          {children}
          <Footer />
          <OfferPopup />
        </div>
      </ContentProvider>
      {/* Zoho SalesIQ live chat; its position is set in src/components/BackToTop.css */}
      <script dangerouslySetInnerHTML={{ __html: 'window.$zoho=window.$zoho||{};$zoho.salesiq=$zoho.salesiq||{ready:function(){}}' }} />
      <Script id="zsiqscript" src={ZOHO} strategy="afterInteractive" />
    </ThemesProvider>
  )
}
