import { redirect } from 'next/navigation'
import { hasPassword, isSignedIn } from '../../../admin/auth'
import LoginForm from '../../../admin/LoginForm'

export default async function LoginPage() {
  if (await isSignedIn()) redirect('/admin/')
  return (
    <main className="adm-login">
      <div className="adm-login-box">
        <img src="/brand/pixel-template-logo.svg" width="466" height="80" alt="Pixel Template" />
        <h1>Admin panel</h1>
        {await hasPassword() ? <LoginForm /> : (
          <>
            <p>No password has been set yet. Run this command in the project folder, then refresh this page:</p>
            <code>npm run admin:password</code>
          </>
        )}
      </div>
    </main>
  )
}
