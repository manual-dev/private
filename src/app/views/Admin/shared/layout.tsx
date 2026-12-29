import { getContext } from '#context'
import { Avatar, Head, Icon } from '#ui'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'
import Shell from '../../Shell/index.tsx'
import { Window, WindowHeader, WindowSidebar } from '../../Window/index.tsx'
import { SETTINGS_SECTIONS } from './settings.ts'
import * as css from './layout.css'

import type { AuthUser } from '../../../lib/auth.ts'

interface NavGroup {
  label: string
  items: Array<{ href: string; label: string; icon: string; exact?: boolean }>
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/admin', label: 'Overview', icon: 'house', exact: true },
      { href: '/admin/users', label: 'Members', icon: 'users' },
      { href: '/admin/invites', label: 'Invites', icon: 'user-plus' },
      { href: '/admin/sessions', label: 'Sessions', icon: 'lock' },
      { href: '/admin/audit', label: 'Activity', icon: 'clock-counter-clockwise' }
    ]
  },
  {
    label: 'Settings',
    items: SETTINGS_SECTIONS.map((s) => ({
      href: s.href,
      label: s.label,
      icon: s.icon,
      exact: s.key === 'general'
    }))
  }
]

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
                <h1 class={css.gateTitle}>Sign in to Admin</h1>
                <p class={css.gateText}>
                  Workspace administration is restricted to active administrator accounts.
                </p>
                <div class={css.gateActions}>
                  <a href='/login?next=/admin' class={css.primaryBtn}>Sign in</a>
                  <a href='/' class={css.ghostBtn}>Back to app</a>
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
              <h1 class={css.gateTitle}>Administrator access required</h1>
              <p class={css.gateText}>
                You are signed in as {signedInUser.name} ({signedInUser.handle}),
                which does not have admin access for this workspace.
              </p>
              <div class={css.gateActions}>
                <a href='/account' class={css.primaryBtn}>Account</a>
                <a href='/' class={css.ghostBtn}>Back to app</a>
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
  wide?: boolean
  admin: AuthUser
  children?: unknown
}

export async function AdminLayout({
  title,
  parent,
  activePath,
  actions,
  wide = false,
  admin,
  children
}: AdminLayoutProps) {
  const [{ config }, url] = await Promise.all([
    getWorkspaceConfig(),
    Promise.resolve(new URL(getContext().request.url))
  ])
  const savedMsg = url.searchParams.get('saved')
  const errorMsg = url.searchParams.get('error')

  const sidebar = (
    <WindowSidebar
      label='Admin navigation'
      head={
        <div class={css.sidebarTitle}>
          <Icon name='shield-check' size={15} />
          <span>Admin</span>
        </div>
      }
      footer={
        <div class={css.sidebarFoot}>
          <div class={css.footUser}>
            <Avatar src={admin.avatar} alt={admin.name} size={26} class={css.avatar} />
            <span class={css.footUserName}>{admin.name}</span>
          </div>
          <a href='/' class={css.backLink}>
            <Icon name='arrow-left' size={13} />
            <span>Back to {config.site_name}</span>
          </a>
        </div>
      }
    >
      <nav class={css.nav} aria-label='Admin sections'>
        {NAV_GROUPS.map((group) => (
          <div class={css.navGroup}>
            <div class={css.navLabel}>{group.label}</div>
            {group.items.map((item) => {
              const active = item.exact
                ? activePath === item.href
                : activePath === item.href || activePath.startsWith(`${item.href}/`)
              return (
                <a
                  href={item.href}
                  class={active ? `${css.navLink} ${css.navLinkActive}` : css.navLink}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon name={item.icon} size={15} />
                  <span>{item.label}</span>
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
                      <span aria-hidden='true'>/</span>
                    </>
                  ) : null}
                  <span class={css.headerTitle}>{title}</span>
                </div>
              }
              actions={actions}
            />
          }
        >
          <div class={wide ? `${css.canvas} ${css.canvasWide}` : css.canvas}>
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
            {children}
          </div>
        </Window>
      </div>
    </Shell>
  )
}
