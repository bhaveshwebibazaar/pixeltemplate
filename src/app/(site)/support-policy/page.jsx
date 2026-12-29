import { getPolicy } from '../../../server/site'
import Policy from '../../../views/Policy'

export function generateMetadata() {
  const { title, titleAccent, intro } = getPolicy('support')
  return { title: `${title} ${titleAccent} | Pixel Template`, description: intro }
}

export default function SupportPolicyPage() {
  return <Policy id="support" />
}
