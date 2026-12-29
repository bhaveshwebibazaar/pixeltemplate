import { ContentProvider } from '../../../components/ContentContext'
import { getPages } from '../../../server/site'
import FreePerks from '../../../views/FreePerks'

export const generateMetadata = () => ({
  title: 'Free Perks Hub — 3 free services with every theme | Pixel Template',
  description: `Every Pixel Template theme comes with three free services from our team. Buy your theme, then claim your perks within ${getPages().claimDays} days.`,
})

export default function FreePerksPage() {
  return <ContentProvider value={{ freePerks: getPages().freePerks }}><FreePerks /></ContentProvider>
}
