import { getContext } from '#context'
import { Form, Head } from '#ui'
import { getCurrentUser } from '../../../lib/auth.ts'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'
import Shell from '../../Shell/index.tsx'
import { Window, WindowHeader } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as css from '../style.css'

export const route = '/login'

export default async function LoginView() {
  const { request } = getContext()
  const url = new URL(request.url)
  const hasError = url.searchParams.get('error') === 'invalid'
  const rawNext = (url.searchParams.get('next') ?? '').trim()
  const safeNext =
    rawNext.startsWith('/') &&
    !rawNext.startsWith('//') &&
    !rawNext.includes('\\')
      ? rawNext
      : ''
  const [currentUser, { config }] = await Promise.all([
    getCurrentUser(),
    getWorkspaceConfig()
  ])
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

  return (
    <Shell>
      <Head>
        <title>{`Sign in · ${config.site_name}`}</title>
      </Head>
      <Window header={<WindowHeader title='Sign in' />}>
        <div class={css.authPage}>
          <div class={css.authCard}>
            <div class={css.authHead}>
              <h1 class={css.title}>Sign in</h1>
              <p class={css.subtitle}>
                {currentUser
                  ? `Signed in as ${currentUser.name} (${currentUser.handle}).`
                  : config.site_tagline ||
                    `Sign in to ${config.site_name}.`}
              </p>
            </div>
            {config.maintenance_mode ? (
              <p
                class={css.alertError}
                role='status'
              >
                {config.maintenance_message}
              </p>
            ) : null}
            {hasError ? (
              <p
                class={css.alertError}
                role='alert'
              >
                Invalid email or password. Please try again.
              </p>
            ) : null}
            <Form
              action={api.loginAction}
              class={css.form}
            >
              {safeNext ? (
                <input
                  type='hidden'
                  name='next'
                  value={safeNext}
                />
              ) : null}
              <div class={css.field}>
                <label
                  class={css.label}
                  htmlFor='login-email'
                >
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
                <label
                  class={css.label}
                  htmlFor='login-password'
                >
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
              <button
                type='submit'
                class={css.btnPrimary}
              >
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
