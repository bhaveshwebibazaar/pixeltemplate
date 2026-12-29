import { requireSignIn } from '../../../../admin/auth'
import ShopifyUpdate from '../../../../admin/ShopifyUpdate'
import { readContent } from '../../../../server/content'

export const metadata = { title: 'Update from Shopify | Admin' }

export default async function ShopifyPage() {
  await requireSignIn()
  return <ShopifyUpdate themes={readContent('themes').themes.map(({ id, name }) => ({ id, name }))} />
}
