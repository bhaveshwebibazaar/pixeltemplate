import { redirect } from 'next/navigation'
import { requireSignIn } from '../../../../../admin/auth'
import ContentForm from '../../../../../admin/ContentForm'
import { loadDoc, readChoices } from '../../../../../admin/content'
import { findDoc } from '../../../../../admin/docs'
import { readLog } from '../../../../../admin/files'

export async function generateMetadata({ params }) {
  return { title: `${findDoc((await params).doc)?.title ?? 'Not found'} | Admin` }
}

export default async function DocPage({ params }) {
  await requireSignIn()
  const { menu, doc: id } = await params
  const doc = findDoc(id)
  if (doc?.menu !== menu) redirect('/admin/')
  const choices = readChoices()
  return <ContentForm key={id} id={id} data={loadDoc(doc, choices)} choices={choices} changes={(await readLog(doc.file)).slice(0, 3)} />
}
