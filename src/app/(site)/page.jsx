import { ContentProvider } from '../../components/ContentContext'
import { readContent } from '../../server/content'
import { getHome } from '../../server/site'
import { getThemeReviews } from '../../server/themes'
import Home from '../../views/Home'

// title and description: src/app/layout.jsx
export default function HomePage() {
  const stores = readContent('showcase').map(({ slug, name, url, category, img }) => ({ slug, name, url, category, img }))
  const { whyUs, portfolio, showcase, ...clientTexts } = getHome()
  return <ContentProvider value={clientTexts}><Home texts={{ whyUs, portfolio, showcase }} stores={stores} reviews={getThemeReviews()} /></ContentProvider>
}
