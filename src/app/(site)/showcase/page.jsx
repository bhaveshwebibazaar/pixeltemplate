import Showcase from '../../../views/Showcase'
import { readContent } from '../../../server/content'

export function generateMetadata() {
  return {
    title: 'Showcase — Stores built with Pixel Template themes',
    description: `${readContent('showcase').length} live Shopify stores built with Pixel Template themes, with the theme each store uses.`,
  }
}

export default function ShowcasePage() {
  return <Showcase stores={readContent('showcase')} />
}
