import { adminRoute } from '../../../../admin/auth'
import { checkTheme, saveFromShopify } from '../../../../admin/shopify'

/** POST ?theme=poco looks at one theme and saves nothing; PUT saves the chosen changes. */
export const POST = adminRoute(async (request) => checkTheme(new URL(request.url).searchParams.get('theme')))
export const PUT = adminRoute(async (request) => saveFromShopify(await request.json()))
