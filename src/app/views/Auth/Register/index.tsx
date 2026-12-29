import { getContext } from '#context'
import { sql } from '#database'
import { Form, Head } from '#ui'
import Shell from '../../Shell/index.tsx'
import { Window, WindowHeader } from '../../Window/index.tsx'
import { registerAction } from './api.ts'
import * as css from '../style.css'

export const route = '/register'

export default async function RegisterView() {
  const { request } = getContext()
  const url = new URL(request.url)
  const error = url.searchParams.get('error')
  const inviteParam = (url.searchParams.get('invite') ?? '').trim()

  const [settingRows] = await sql<{ key: string; value: string }>`
    SELECT key, value FROM admin_settings
    WHERE key IN ('allow_registration', 'require_invite_code', 'min_password_length')
  `
  const settings = new Map((settingRows ?? []).map((r) => [r.key, r.value]))
  const allowRegistration = settings.get('allow_registration') !== 'false'
  const requireInvite = settings.get('require_invite_code') === 'true'
  const minPasswordLen = Math.max(
    6,
    Math.min(64, Number(settings.get('min_password_length') ?? 8) || 8)
  )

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
                {!allowRegistration
                  ? 'New registrations are currently paused by an administrator.'
                  : requireInvite
                    ? 'An invite code is required to join right now.'
                    : 'Join with a local email, handle, and password.'}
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
                  minLength={minPasswordLen}
                  autoComplete='new-password'
                  placeholder={`At least ${minPasswordLen} characters`}
                  class={css.input}
                />
              </div>
              {requireInvite || inviteParam ? (
                <div class={css.field}>
                  <label class={css.label} htmlFor='reg-invite'>
                    Invite code{requireInvite ? '' : ' (optional)'}
                  </label>
                  <input
                    id='reg-invite'
                    name='invite_code'
                    type='text'
                    required={requireInvite}
                    value={inviteParam}
                    placeholder='XXXX-XXXX'
                    class={css.input}
                    autocomplete='off'
                  />
                </div>
              ) : null}
              <button type='submit' class={css.btnPrimary} disabled={!allowRegistration}>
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
