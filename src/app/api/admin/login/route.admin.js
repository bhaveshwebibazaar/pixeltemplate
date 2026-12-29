import { InputError, adminRoute, signIn } from '../../../../admin/auth'

export const POST = adminRoute(async (request) => {
  const { password } = await request.json().catch(() => ({}))
  const problem = await signIn(password)
  if (problem) throw new InputError(problem, 'password')
}, { open: true })
