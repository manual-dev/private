import { getContext } from '#context'
import { sql } from '#database'
import { Head, Icon } from '#ui'
import { getWorkspaceConfig, listSettingSections } from '../../../lib/workspace.ts'
import Shell from '../../Shell/index.tsx'
import { Window, WindowHeader, WindowSidebar } from '../../Window/index.tsx'
import * as css from './layout.css'

import type { AuthUser } from '../../../lib/auth.ts'

async function getNavCounts() {
  const now = Math.floor(Date.now() / 1000)
  const [[users], [invites], [sessions]] = await Promise.all([
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM users`,
    sql<{ c: number }>`
      SELECT COUNT(*) AS c FROM admin_invites
      WHERE revoked_at IS NULL AND uses < max_uses AND (expires_at IS NULL OR expires_at > ${now})
    `,
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM sessions WHERE expires_at > ${now}`
  ])
  return {
    users: Number(users?.[0]?.c ?? 0),
    invites: Number(invites?.[0]?.c ?? 0),
    sessions: Number(sessions?.[0]?.c ?? 0)
  }
}

export function AdminGate({ signedInUser }: { signedInUser: AuthUser | null }) {
  if (!signedInUser) {
    return (
      <Shell>
        <Head>
          <title>Admin sign in</title>
        </Head>
        <div class={css.admin}>
          <Window header={<WindowHeader title='Admin' />}>
            <div class={css.gateWrap}>
              <div class={css.gateCard}>
                <div class={`${css.iconTileLg} ${css.iconTileAccent}`}>
                  <Icon name='shield-check' size={20} />
                </div>
                <h1 class={css.gateTitle}>Sign in to Admin</h1>
                <p class={css.gateText}>
                  Workspace administration is restricted to active administrator accounts.
                </p>
                <div class={css.gateActions}>
                  <a href='/login?next=/admin' class={css.primaryBtn}>Sign in</a>
                  <a href='/' class={css.ghostBtn}>Home</a>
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
        <title>Access restricted</title>
      </Head>
      <div class={css.admin}>
        <Window header={<WindowHeader title='Admin' />}>
          <div class={css.gateWrap}>
            <div class={css.gateCard}>
              <div class={`${css.iconTileLg} ${css.iconTileWarn}`}>
                <Icon name='lock' size={20} />
              </div>
              <h1 class={css.gateTitle}>Administrator access required</h1>
              <p class={css.gateText}>
                You are signed in as {signedInUser.name} ({signedInUser.handle}),
                which does not have admin access.
              </p>
              <div class={css.gateActions}>
                <a href='/account' class={css.primaryBtn}>Account</a>
                <a href='/' class={css.ghostBtn}>Home</a>
              </div>
            </div>
          </div>
        </Window>
      </div>
    </Shell>
  )
}

export interface AdminLayoutProps {
  title: string
  parent?: { label: string; href: string }
  activePath: string
  actions?: unknown
  admin: AuthUser
  children?: unknown
}

export async function AdminLayout({
  title,
  parent,
  activePath,
  actions,
  admin: _admin,
  children
}: AdminLayoutProps) {
  const [{ config }, sections, counts] = await Promise.all([
    getWorkspaceConfig(),
    listSettingSections(),
    getNavCounts()
  ])
  const url = new URL(getContext().request.url)
  const savedMsg = url.searchParams.get('saved')
  const errorMsg = url.searchParams.get('error')

  const primaryItems = [
    { href: '/admin', label: 'Overview', icon: 'house', exact: true, count: null as number | null },
    { href: '/admin/users', label: 'Members', icon: 'users', exact: false, count: counts.users },
    { href: '/admin/invites', label: 'Invites', icon: 'user-plus', exact: false, count: counts.invites },
    { href: '/admin/sessions', label: 'Sessions', icon: 'lock', exact: false, count: counts.sessions },
    { href: '/admin/audit', label: 'Activity', icon: 'clock-counter-clockwise', exact: false, count: null }
  ]

  const sidebar = (
    <WindowSidebar
      label='Admin navigation'
      head={
        <div class={css.sideHead}>
          <span class={css.sideIcon}>
            <Icon name='shield-check' size={14} />
          </span>
          <span class={css.sideTitle}>Admin</span>
        </div>
      }
    >
      <nav class={css.nav} aria-label='Admin sections'>
        <div class={css.navSection}>
          <div class={css.navLabel}>Manage</div>
          {primaryItems.map((item) => {
            const active = item.exact
              ? activePath === item.href
              : activePath === item.href || activePath.startsWith(`${item.href}/`)
            return (
              <a
                href={item.href}
                class={active ? `${css.navItem} ${css.navItemActive}` : css.navItem}
                aria-current={active ? 'page' : undefined}
              >
                <span class={css.navIconBox}>
                  <Icon name={item.icon} size={13} />
                </span>
                <span>{item.label}</span>
                {item.count !== null ? <span class={css.navCount}>{item.count}</span> : null}
              </a>
            )
          })}
        </div>

        <div class={css.navSection}>
          <div class={css.navLabel}>Configure</div>
          <a
            href='/admin/settings'
            class={activePath === '/admin/settings' ? `${css.navItem} ${css.navItemActive}` : css.navItem}
            aria-current={activePath === '/admin/settings' ? 'page' : undefined}
          >
            <span class={css.navIconBox}>
              <Icon name='magnifying-glass' size={13} />
            </span>
            <span>Settings</span>
          </a>
          {sections.map((section) => {
            const href = `/admin/settings/${section.key}`
            const active = activePath === href
            return (
              <a
                href={href}
                class={active ? `${css.navItem} ${css.navItemActive}` : css.navItem}
                aria-current={active ? 'page' : undefined}
              >
                <span class={css.navIconBox}>
                  <Icon name={section.icon} size={13} />
                </span>
                <span>{section.title}</span>
              </a>
            )
          })}
        </div>
      </nav>
    </WindowSidebar>
  )

  return (
    <Shell>
      <Head>
        <title>{`${title} · Admin · ${config.site_name}`}</title>
      </Head>
      <div class={css.admin}>
        <Window
          sidebar={sidebar}
          header={
            <WindowHeader
              leading={
                <div class={css.headerCrumb}>
                  {parent ? (
                    <>
                      <a href={parent.href}>{parent.label}</a>
                      <Icon name='caret-right' size={12} />
                    </>
                  ) : null}
                  <span class={css.headerTitle}>{title}</span>
                </div>
              }
              actions={actions}
            />
          }
        >
          <div class={css.canvas}>
            {errorMsg ? (
              <div class={css.noticeErr} role='alert'>
                <span class={css.noticeIcon}>
                  <Icon name='warning' size={14} />
                </span>
                <span>{errorMsg}</span>
              </div>
            ) : null}
            {savedMsg ? (
              <div class={css.noticeOk} role='status'>
                <span class={css.noticeIcon}>
                  <Icon name='check-circle' size={14} />
                </span>
                <span>{savedMsg}</span>
              </div>
            ) : null}
            {children}
          </div>
        </Window>
      </div>
    </Shell>
  )
}
