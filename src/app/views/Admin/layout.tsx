import { getContext } from '#context'
import { Avatar, Head, Icon } from '#ui'
import { getCurrentUser, isAdmin } from '../../lib/auth.ts'
import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowHeader,
  WindowSidebar
} from '../Window/index.tsx'
import { ADMIN_NAV_GROUPS } from './types.ts'
import * as css from './style.css'

import type { AuthUser } from '../../lib/auth.ts'

export interface AdminLayoutProps {
  title: string
  subtitle?: string
  activePath?: string
  headerActions?: unknown
  context?: unknown
  asideCollapsed?: boolean
  wide?: boolean
  notice?: { saved?: string | null; error?: string | null; warning?: string | null }
  admin: AuthUser | null
  signedInUser?: AuthUser | null
  children?: unknown
}

export async function resolveAdminGate(): Promise<{
  admin: AuthUser | null
  signedInUser: AuthUser | null
}> {
  const user = await getCurrentUser()
  if (isAdmin(user)) {
    return { admin: user, signedInUser: user }
  }
  return { admin: null, signedInUser: user }
}

export function AdminGate({
  signedInUser
}: {
  signedInUser: AuthUser | null
}) {
  if (!signedInUser) {
    return (
      <Shell>
        <Head>
          <title>Admin sign in · dforum</title>
        </Head>
        <div class={css.admin}>
          <Window header={<WindowHeader title='Admin' />}>
            <div class={css.gateWrap}>
              <div class={css.gateCard}>
                <div class={css.gateIcon}>
                  <Icon name='shield-check' size={20} />
                </div>
                <h1 class={css.gateTitle}>Sign in to access Admin</h1>
                <p class={css.gateText}>
                  Workspace administration is restricted to active admin accounts.
                  Sign in with an administrator account to continue.
                </p>
                <div class={css.gateActions}>
                  <a href='/login?next=/admin' class={css.primaryBtn}>
                    Sign in
                  </a>
                  <a href='/' class={css.ghostBtn}>
                    Back to app
                  </a>
                </div>
              </div>
            </div>
          </Window>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <Head>
        <title>Access restricted · dforum</title>
      </Head>
      <div class={css.admin}>
        <Window header={<WindowHeader title='Admin' />}>
          <div class={css.gateWrap}>
            <div class={css.gateCard}>
              <div class={css.gateIcon}>
                <Icon name='lock' size={20} />
              </div>
              <h1 class={css.gateTitle}>Administrator access required</h1>
              <p class={css.gateText}>
                You are signed in as {signedInUser.name} ({signedInUser.handle}),
                which does not have administrator privileges for this workspace.
              </p>
              <div class={css.gateActions}>
                <a href='/account' class={css.primaryBtn}>
                  Open account
                </a>
                <a href='/' class={css.ghostBtn}>
                  Back to app
                </a>
              </div>
            </div>
          </div>
        </Window>
      </div>
    </Shell>
  )
}

export function AdminLayout({
  title,
  subtitle,
  activePath,
  headerActions,
  context,
  asideCollapsed = false,
  wide = false,
  notice,
  admin,
  signedInUser = null,
  children
}: AdminLayoutProps) {
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const pathname = activePath ?? new URL(getContext().request.url).pathname
  const url = new URL(getContext().request.url)
  const savedMsg = notice?.saved ?? url.searchParams.get('saved')
  const errorMsg = notice?.error ?? url.searchParams.get('error')
  const warnMsg = notice?.warning

  const sidebar = (
    <WindowSidebar
      label='Admin navigation'
      head={
        <div class={css.headerBar}>
          <Icon name='shield-check' size={16} />
          <span class={css.navAdminName}>Admin</span>
        </div>
      }
      footer={
        <div class={css.navFoot}>
          <div class={css.navAdminCard}>
            <Avatar
              src={admin.avatar}
              alt={admin.name}
              size={30}
              class={css.avatar}
            />
            <div class={css.navAdminMeta}>
              <span class={css.navAdminName}>{admin.name}</span>
              <span class={css.navAdminRole}>{admin.role} · Admin</span>
            </div>
          </div>
          <a href='/' class={css.navBackLink}>
            <Icon name='arrow-left' size={13} />
            <span>Back to workspace</span>
          </a>
        </div>
      }
    >
      <nav class={css.navGroups} aria-label='Admin sections'>
        {ADMIN_NAV_GROUPS.map((group) => (
          <div class={css.navGroup}>
            <div class={css.navLabel}>{group.label}</div>
            {group.items.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <a
                  href={item.href}
                  class={isActive ? `${css.navLink} ${css.navLinkActive}` : css.navLink}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon name={item.icon} size={15} />
                  <span>{item.label}</span>
                  {isActive ? <Icon name='caret-right' size={12} /> : null}
                </a>
              )
            })}
          </div>
        ))}
      </nav>
    </WindowSidebar>
  )

  return (
    <Shell>
      <Head>
        <title>{`${title} · Admin · dforum`}</title>
      </Head>
      <div class={css.admin}>
        <Window
          sidebar={sidebar}
          context={context}
          asideCollapsed={asideCollapsed}
          header={
            <WindowHeader
              title={title}
              leading={<span class={css.headerBadge}>Admin</span>}
              actions={headerActions}
            >
              {subtitle ? <span class={css.headerSub}>{subtitle}</span> : null}
            </WindowHeader>
          }
        >
          <div class={wide ? `${css.page} ${css.pageWide}` : css.page}>
            {errorMsg ? (
              <div class={css.noticeErr} role='alert'>
                <Icon name='warning' size={15} />
                <span>{errorMsg}</span>
              </div>
            ) : null}
            {savedMsg ? (
              <div class={css.noticeOk} role='status'>
                <Icon name='check-circle' size={15} />
                <span>{savedMsg}</span>
              </div>
            ) : null}
            {warnMsg ? (
              <div class={css.noticeWarn} role='status'>
                <Icon name='info' size={15} />
                <span>{warnMsg}</span>
              </div>
            ) : null}
            {children}
          </div>
        </Window>
      </div>
    </Shell>
  )
}
