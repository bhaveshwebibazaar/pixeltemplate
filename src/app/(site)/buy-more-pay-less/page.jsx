import { ContentProvider } from '../../../components/ContentContext'
import { getPages } from '../../../server/site'
import BuyMorePayLess from '../../../views/BuyMorePayLess'

export function generateMetadata() {
  const top = Math.max(...getPages().buyMorePayLess.tiers.map((tier) => tier.cashback))
  return {
    title: `Buy More Pay Less — up to ${top}% cashback on theme licenses | Pixel Template`,
    description: `Special pricing for multi-store brands. Buy Pixel Template theme licenses for several Shopify stores and get up to ${top}% cashback.`,
  }
}

export default function BuyMorePayLessPage() {
  return <ContentProvider value={{ buyMorePayLess: getPages().buyMorePayLess }}><BuyMorePayLess /></ContentProvider>
}
