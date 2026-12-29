import Themes from '../../../views/Themes'
import { getThemes } from '../../../server/themes'

export function generateMetadata() {
  const { themes } = getThemes()
  const demos = themes.reduce((sum, theme) => sum + theme.presets.length, 0)
  return {
    title: `Shopify Themes — ${themes.length} themes, ${demos} demos | Pixel Template`,
    description: `${themes.length} themes, ${demos} ready-made store designs. Open a live demo to see how your store could look.`,
  }
}

export default Themes
