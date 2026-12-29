import { requireSignIn } from '../../../../admin/auth'
import { readAllLogs } from '../../../../admin/files'
import HistoryList from '../../../../admin/HistoryList'

export const metadata = { title: 'History | Admin' }

export default async function HistoryPage() {
  await requireSignIn()
  return <HistoryList log={await readAllLogs()} />
}
