import { getContext } from '#context'
import { sql } from '#database'
import {
  Breadcrumb,
  Button,
  GateScreen,
  NavGroup,
  NavItem,
  Notice,
  PaneNav
} from '#sense'
import { Head } from '#ui'
import {
  getWorkspaceConfig,
  listSettingSections
} from '../../../lib/workspace.ts'
import Shell from '../../Shell/index.tsx'
import {
  Window,
  WindowHeader,
  WindowSidebar
} from '../../Window/index.tsx'
import * as css from './style.css'

import type { AuthUser } from '../../../lib/auth.ts'

async function getNavCounts() {
  const now = Math.floor(Date.now() / 1000)
  const [[users], [invites], [sessions]] = await Promise.all([
    sql<{ c: number }>`SELECT COUNT(*) AS c FROM users`,
    sql<{ c: number }>`
      SELECT COUNT(*) AS c FROM admin_invites
      WHERE revoked_at IS NULL AND uses < max_uses AND (expires_at IS NULL OR expires_at > ${now})
    `,
    sql<{
      c: number
    }>`SELECT COUNT(*) AS c FROM sessions WHERE expires_at > ${now}`
  ])
  return {
    users: Number(users?.[0]?.c ?? 0),
    invites: Number(invites?.[0]?.c ?? 0),
    sessions: Number(sessions?.[0]?.c ?? 0)
  }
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
          <title>Admin sign in</title>
        </Head>
        <Window header={<WindowHeader title='Admin' />}>
          <GateScreen
            icon='shield-check'
            title='Sign in to Admin'
            description='Workspace administration is restricted to active administrator accounts.'
            actions={
              <>
                <Button
                  primary
                  href='/login?next=/admin'
                >
                  Sign in
                </Button>
                <Button
                  ghost
                  href='/'
                >
                  Home
                </Button>
              </>
            }
          />
        </Window>
      </Shell>
    )
  }

  return (
    <Shell>
      <Head>
        <title>Access restricted</title>
      </Head>
      <Window header={<WindowHeader title='Admin' />}>
        <GateScreen
          icon='lock'
          title='Administrator access required'
          description={`You are signed in as ${signedInUser.name} (${signedInUser.handle}), which does not have admin access.`}
          actions={
            <>
              <Button
                primary
                href='/account'
              >
                Account
              </Button>
              <Button
                ghost
                href='/'
              >
                Home
              </Button>
            </>
          }
        />
      </Window>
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
    {
      href: '/admin',
      label: 'Overview',
      icon: 'house',
      exact: true,
      count: undefined as number | undefined
    },
    {
      href: '/admin/users',
      label: 'Members',
      icon: 'users',
      exact: false,
      count: counts.users
    },
    {
      href: '/admin/invites',
      label: 'Invites',
      icon: 'user-plus',
      exact: false,
      count: counts.invites
    },
    {
      href: '/admin/sessions',
      label: 'Sessions',
      icon: 'lock',
      exact: false,
      count: counts.sessions
    },
    {
      href: '/admin/audit',
      label: 'Activity',
      icon: 'clock-counter-clockwise',
      exact: false,
      count: undefined
    }
  ]

  const crumbs = parent
    ? [{ label: parent.label, href: parent.href }, { label: title }]
    : [{ label: title }]

  const sidebar = (
    <WindowSidebar
      label='Admin navigation'
      title='Admin'
    >
      <PaneNav ariaLabel='Admin sections'>
        <NavGroup label='Manage'>
          {primaryItems.map((item) => {
            const active = item.exact
              ? activePath === item.href
              : activePath === item.href ||
                activePath.startsWith(`${item.href}/`)
            return (
              <NavItem
                href={item.href}
                icon={item.icon}
                count={item.count}
                active={active}
              >
                {item.label}
              </NavItem>
            )
          })}
        </NavGroup>

        <NavGroup label='Configure'>
          <NavItem
            href='/admin/settings'
            icon='magnifying-glass'
            active={activePath === '/admin/settings'}
          >
            Settings
          </NavItem>
          {sections.map((section) => {
            const href = `/admin/settings/${section.key}`
            return (
              <NavItem
                href={href}
                icon={section.icon}
                active={activePath === href}
              >
                {section.title}
              </NavItem>
            )
          })}
        </NavGroup>
      </PaneNav>
    </WindowSidebar>
  )

  return (
    <Shell>
      <Head>
        <title>{`${title} · Admin · ${config.site_name}`}</title>
      </Head>
      <Window
        sidebar={sidebar}
        header={
          <WindowHeader
            leading={<Breadcrumb items={crumbs} />}
            actions={actions}
          />
        }
      >
        <div class={css.canvas}>
          {errorMsg ? <Notice del>{errorMsg}</Notice> : null}
          {savedMsg ? <Notice done>{savedMsg}</Notice> : null}
          {children}
        </div>
      </Window>
    </Shell>
  )
}
