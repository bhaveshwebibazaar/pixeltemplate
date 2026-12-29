import { requireSignIn } from '../../../../admin/auth'
import ThemeList from '../../../../admin/ThemeList'
import { presetThumb } from '../../../../data/themeShowcase'
import { getThemes } from '../../../../server/themes'

export const metadata = { title: 'Themes | Admin' }

export default async function ThemesAdminPage() {
  await requireSignIn()
  const themes = getThemes().themes.map(({ id, name, path, category, price, badge, presets }) => (
    { id, name, path, category, price, badge, presets: presets.length, img: presetThumb(presets[0].img).src }
  ))
  return <ThemeList themes={themes} />
}
