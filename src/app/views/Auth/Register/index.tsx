import { getContext } from '#context'
import { Form, Head } from '#ui'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'
import Shell from '../../Shell/index.tsx'
import { Window, WindowHeader } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as css from '../style.css'

export const route = '/register'

export default async function RegisterView() {
  const { request } = getContext()
  const url = new URL(request.url)
  const error = url.searchParams.get('error')
  const inviteParam = (url.searchParams.get('invite') ?? '').trim()

  const { config } = await getWorkspaceConfig()
  const canRegister =
    config.allow_registration && !config.maintenance_mode
  const legalLinks = [
    config.terms_url
      ? { href: config.terms_url, label: 'Terms' }
      : null,
    config.privacy_url
      ? { href: config.privacy_url, label: 'Privacy' }
      : null,
    config.code_of_conduct_url
      ? { href: config.code_of_conduct_url, label: 'Code of conduct' }
      : null
  ].filter(Boolean) as Array<{ href: string; label: string }>

  let subtitle =
    config.site_description || `Join ${config.site_name}.`
  if (config.maintenance_mode) {
    subtitle = config.maintenance_message
  } else if (!config.allow_registration) {
    subtitle =
      'New registrations are currently paused by an administrator.'
  } else if (config.require_invite_code) {
    subtitle = 'An invite code is required to join right now.'
  }

  return (
    <Shell>
      <Head>
        <title>{`Create account · ${config.site_name}`}</title>
      </Head>
      <Window header={<WindowHeader title='Create account' />}>
        <div class={css.authPage}>
          <div class={css.authCard}>
            <div class={css.authHead}>
              <h1 class={css.title}>Create account</h1>
              <p class={css.subtitle}>{subtitle}</p>
            </div>
            {error ? (
              <p
                class={css.alertError}
                role='alert'
              >
                {error}
              </p>
            ) : null}
            <Form
              action={api.registerAction}
              class={css.form}
            >
              <div class={css.fieldGrid}>
                <div class={css.field}>
                  <label
                    class={css.label}
                    htmlFor='reg-name'
                  >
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
                  <label
                    class={css.label}
                    htmlFor='reg-handle'
                  >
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
                <label
                  class={css.label}
                  htmlFor='reg-email'
                >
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
                <label
                  class={css.label}
                  htmlFor='reg-password'
                >
                  Password
                </label>
                <input
                  id='reg-password'
                  name='password'
                  type='password'
                  required
                  minLength={config.min_password_length}
                  autoComplete='new-password'
                  placeholder={`At least ${config.min_password_length} characters`}
                  class={css.input}
                />
              </div>
              {config.require_invite_code || inviteParam ? (
                <div class={css.field}>
                  <label
                    class={css.label}
                    htmlFor='reg-invite'
                  >
                    Invite code
                    {config.require_invite_code ? '' : ' (optional)'}
                  </label>
                  <input
                    id='reg-invite'
                    name='invite_code'
                    type='text'
                    required={config.require_invite_code}
                    value={inviteParam}
                    placeholder='XXXX-XXXX'
                    class={css.input}
                    autocomplete='off'
                  />
                </div>
              ) : null}
              <button
                type='submit'
                class={css.btnPrimary}
                disabled={!canRegister}
              >
                Create account
              </button>
            </Form>
            <p class={css.footer}>
              Already have an account? <a href='/login'>Sign in</a>
              {config.support_email ? (
                <>
                  {' · '}
                  <a href={`mailto:${config.support_email}`}>
                    Support
                  </a>
                </>
              ) : null}
            </p>
            {legalLinks.length > 0 ? (
              <p class={css.hint}>
                {legalLinks.map((item, idx) => (
                  <>
                    {idx > 0 ? ' · ' : null}
                    <a href={item.href}>{item.label}</a>
                  </>
                ))}
              </p>
            ) : null}
          </div>
        </div>
      </Window>
    </Shell>
  )
}
