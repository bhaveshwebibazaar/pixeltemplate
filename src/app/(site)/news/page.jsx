import News from '../../../views/News'
import { getThemes } from '../../../server/themes'

export const generateMetadata = () => ({
  title: 'News — Theme updates and releases | Pixel Template',
  description: `New features, fixes and improvements across all ${getThemes().themes.length} Pixel Template themes. Updates are free for everyone who owns the theme.`,
})

export default News
