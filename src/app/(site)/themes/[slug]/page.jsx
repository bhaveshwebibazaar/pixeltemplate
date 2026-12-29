import { notFound } from 'next/navigation'
import ThemePage from '../../../../views/ThemePage'
import { readContent } from '../../../../server/content'
import { getThemes } from '../../../../server/themes'

// one page per theme that has an entry in public/data/theme-details.json; any other address is a 404
const findTheme = async (params) => {
  const { slug } = await params
  return getThemes().themes.find((theme) => theme.id === slug && theme.path) ?? notFound()
}
export const generateStaticParams = () => getThemes().themes.filter((theme) => theme.path).map(({ id }) => ({ slug: id }))

export async function generateMetadata({ params }) {
  const theme = await findTheme(params)
  return { title: `${theme.name} Shopify theme | Pixel Template`, description: theme.description }
}

export default async function ThemeDetailsPage({ params }) {
  const { id } = await findTheme(params)
  return <ThemePage key={id} id={id} details={readContent('theme-details')[id]} />
}
