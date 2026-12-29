import { getContext } from '#context'
import { Form, Head } from '#ui'
import { getCurrentUser } from '../../../lib/auth.ts'
import Shell from '../../Shell/index.tsx'
import { Window, WindowHeader } from '../../Window/index.tsx'
import { loginAction } from './api.ts'
import * as css from '../style.css'

export const route = '/login'

export default async function LoginView() {
  const { request } = getContext()
  const url = new URL(request.url)
  const hasError = url.searchParams.get('error') === 'invalid'
  const rawNext = (url.searchParams.get('next') ?? '').trim()
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') && !rawNext.includes('\\')
    ? rawNext
    : ''
  const currentUser = await getCurrentUser()

  return (
    <Shell>
      <Head>
        <title>Sign in · dforum</title>
      </Head>
      <Window header={<WindowHeader title='Sign in' />}>
        <div class={css.authPage}>
          <div class={css.authCard}>
            <div class={css.authHead}>
              <h1 class={css.title}>Sign in</h1>
              <p class={css.subtitle}>
                {currentUser
                  ? `Signed in as ${currentUser.name} (${currentUser.handle}).`
                  : 'Use your local account email and password.'}
              </p>
            </div>
            {hasError ? (
              <p class={css.alertError} role='alert'>
                Invalid email or password. Please try again.
              </p>
            ) : null}
            <Form action={loginAction} class={css.form}>
              {safeNext ? <input type='hidden' name='next' value={safeNext} /> : null}
              <div class={css.field}>
                <label class={css.label} htmlFor='login-email'>
                  Email
                </label>
                <input
                  id='login-email'
                  name='email'
                  type='email'
                  required
                  autoComplete='email'
                  placeholder='maya@example.com'
                  class={css.input}
                />
              </div>
              <div class={css.field}>
                <label class={css.label} htmlFor='login-password'>
                  Password
                </label>
                <input
                  id='login-password'
                  name='password'
                  type='password'
                  required
                  autoComplete='current-password'
                  placeholder='••••••••'
                  class={css.input}
                />
              </div>
              <button type='submit' class={css.btnPrimary}>
                Sign in
              </button>
            </Form>
            <p class={css.hint}>
              Seeded accounts: maya@example.com, daniel@example.com,
              hana@example.com, claire@example.com, tomas@example.com,
              nina@example.com (password: <code>password123</code>).
            </p>
            <p class={css.footer}>
              Need an account? <a href='/register'>Create one</a>
            </p>
          </div>
        </div>
      </Window>
    </Shell>
  )
}
