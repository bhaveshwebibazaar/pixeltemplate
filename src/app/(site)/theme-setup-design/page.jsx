import { ContentProvider } from '../../../components/ContentContext'
import { readContent } from '../../../server/content'
import { getPages, getTestimonials } from '../../../server/site'
import ThemeSetup from '../../../views/ThemeSetup'

export const metadata = {
  title: 'Free Theme Design & Setup — 3 pages free | Pixel Template',
  description: 'Buy any Pixel Template theme and our certified Shopify experts customize three pages of your store for free, shaped around your brand.',
}

// reviews about the team's work come first; others fill in when one of these is gone
const FIRST = ['Te Clean Snc', 'Herb Shuttles', 'Halamama.com']

export default function ThemeSetupPage() {
  const { reviews } = getTestimonials()
  const picked = FIRST.map((store) => reviews.find((review) => review.store === store)).filter(Boolean)
  return (
    <ContentProvider value={{ themeSetup: getPages().themeSetup }}>
      <ThemeSetup stores={readContent('showcase').slice(0, 4)} reviews={[...picked, ...reviews.filter((review) => !picked.includes(review))].slice(0, 3)} />
    </ContentProvider>
  )
}
