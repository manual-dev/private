import { getContext } from '#context'
import { Form, Head } from '#ui'
import Shell from '../../Shell/index.tsx'
import { Window, WindowHeader } from '../../Window/index.tsx'
import { registerAction } from './api.ts'
import * as css from '../style.css'

export const route = '/register'

export default function RegisterView() {
  const { request } = getContext()
  const url = new URL(request.url)
  const error = url.searchParams.get('error')

  return (
    <Shell>
      <Head>
        <title>Create account · dforum</title>
      </Head>
      <Window header={<WindowHeader title='Create account' />}>
        <div class={css.authPage}>
          <div class={css.authCard}>
            <div class={css.authHead}>
              <h1 class={css.title}>Create account</h1>
              <p class={css.subtitle}>
                Join with a local email, handle, and password.
              </p>
            </div>
            {error ? (
              <p class={css.alertError} role='alert'>
                {error}
              </p>
            ) : null}
            <Form action={registerAction} class={css.form}>
              <div class={css.fieldGrid}>
                <div class={css.field}>
                  <label class={css.label} htmlFor='reg-name'>
                    Name
                  </label>
                  <input
                    id='reg-name'
                    name='name'
                    type='text'
                    required
                    autoComplete='name'
                    placeholder='Alex Rivera'
                    class={css.input}
                  />
                </div>
                <div class={css.field}>
                  <label class={css.label} htmlFor='reg-handle'>
                    Handle
                  </label>
                  <input
                    id='reg-handle'
                    name='handle'
                    type='text'
                    required
                    autoComplete='username'
                    placeholder='alexr'
                    class={css.input}
                  />
                </div>
              </div>
              <div class={css.field}>
                <label class={css.label} htmlFor='reg-email'>
                  Email
                </label>
                <input
                  id='reg-email'
                  name='email'
                  type='email'
                  required
                  autoComplete='email'
                  placeholder='alex@example.com'
                  class={css.input}
                />
              </div>
              <div class={css.field}>
                <label class={css.label} htmlFor='reg-password'>
                  Password
                </label>
                <input
                  id='reg-password'
                  name='password'
                  type='password'
                  required
                  minLength={8}
                  autoComplete='new-password'
                  placeholder='At least 8 characters'
                  class={css.input}
                />
              </div>
              <button type='submit' class={css.btnPrimary}>
                Create account
              </button>
            </Form>
            <p class={css.footer}>
              Already have an account? <a href='/login'>Sign in</a>
            </p>
          </div>
        </div>
      </Window>
    </Shell>
  )
}
