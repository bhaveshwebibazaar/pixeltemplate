import { getPolicy } from '../../../server/site'
import Policy from '../../../views/Policy'

export function generateMetadata() {
  const { title, titleAccent, intro } = getPolicy('refund')
  return { title: `${title} ${titleAccent} | Pixel Template`, description: intro }
}

export default function RefundPolicyPage() {
  return <Policy id="refund" />
}
