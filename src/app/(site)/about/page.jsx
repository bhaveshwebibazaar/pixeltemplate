import { ContentProvider } from '../../../components/ContentContext'
import { readContent } from '../../../server/content'
import About from '../../../views/About'

export const generateMetadata = () => ({
  title: 'About us | Pixel Template',
  description: readContent('about').hero.text,
})

export default function AboutPage() {
  return <ContentProvider value={{ mission: readContent('site').mission }}><About /></ContentProvider>
}
