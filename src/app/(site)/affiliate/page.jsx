import { ContentProvider } from '../../../components/ContentContext'
import { getPages } from '../../../server/site'
import Affiliate from '../../../views/Affiliate'

export function generateMetadata() {
  const { commission } = getPages().affiliate
  return {
    title: `Affiliate Program — Earn ${commission}% commission | Pixel Template`,
    description: `Join the free Pixel Template affiliate program and earn ${commission}% commission on every theme sale you bring in.`,
  }
}

export default function AffiliatePage() {
  return <ContentProvider value={{ affiliate: getPages().affiliate }}><Affiliate /></ContentProvider>
}
