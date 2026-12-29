import { ContentProvider } from '../../../components/ContentContext'
import { readContent } from '../../../server/content'
import Services from '../../../views/Services'

export const metadata = {
  title: 'Shopify services | Pixel Template',
  description: 'Creative thinking. Thoughtful development. Ecommerce expertise to help your business take the next step.',
}

export default function ServicesPage() {
  return <ContentProvider value={{ services: readContent('site').services }}><Services /></ContentProvider>
}
