import { adminRoute, signOut } from '../../../../admin/auth'

export const POST = adminRoute(() => signOut(), { open: true })
