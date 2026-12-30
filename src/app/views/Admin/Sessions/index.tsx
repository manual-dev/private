import { getContext } from '#context'
import { Avatar, Button, EmptyState, Form } from '#sense'
import {
  formatRelativeTime,
  formatTimestamp
} from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as api from './api.ts'
import * as css from './style.css'

import type { SessionRow } from './api.ts'

export const route = '/admin/sessions'

function renderSessionHeaderAction(counts: {
  active: number
  expired: number
}) {
  if (counts.expired > 0) {
    return (
      <Form action={api.purgeExpiredSessionsAction}>
        <Button
          type='submit'
          ghost
          sm
        >
          Clear expired
        </Button>
      </Form>
    )
  }
  if (counts.active > 1) {
    return (
      <Form action={api.revokeAllOtherSessionsAction}>
        <Button
          type='submit'
          danger
          sm
        >
          Sign out others
        </Button>
      </Form>
    )
  }
  return null
}

function SessionLine({ session }: { session: SessionRow }) {
  return (
    <div
      class={css.row}
      data-expired={session.is_expired ? 'true' : undefined}
    >
      <Avatar
        src={session.user_avatar}
        alt={session.user_name}
        md
      />

      <div class={css.identity}>
        <div class={css.nameLine}>
          <a
            href={`/admin/users?member=${encodeURIComponent(session.user_id)}`}
            class={css.nameLink}
          >
            {session.user_name}
          </a>
          {session.user_is_admin === 1 ? (
            <span class={css.adminTag}>Admin</span>
          ) : null}
        </div>
        <span class={css.sub}>
          {`${session.user_handle} · ${session.user_role}`}
        </span>
      </div>

      <div class={css.times}>
        <span>{`Started ${formatTimestamp(session.created_at)}`}</span>
        <span>
          {session.is_expired
            ? `Expired ${formatRelativeTime(session.expires_at)}`
            : `Expires ${formatRelativeTime(session.expires_at)}`}
        </span>
      </div>

      <div>
        {session.is_current ? (
          <span class={css.currentTag}>
            <span class={css.dotAccent} />
            <span>This device</span>
          </span>
        ) : (
          <Form action={api.revokeSessionAction}>
            <input
              type='hidden'
              name='session_id'
              value={session.id}
            />
            <Button
              type='submit'
              subtle={session.is_expired}
              danger={!session.is_expired}
              sm
            >
              {session.is_expired ? 'Remove' : 'Sign out'}
            </Button>
          </Form>
        )}
      </div>
    </div>
  )
}

export default async function AdminSessionsView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('status')?.trim() || 'active'
  const { sessions, counts } = await api.listSessions(filter)

  const currentSessions = sessions.filter(
    (s) => s.is_current && !s.is_expired
  )
  const otherActive = sessions.filter(
    (s) => !s.is_current && !s.is_expired
  )
  const expired = sessions.filter((s) => s.is_expired)

  const tabs = [
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'expired', label: 'Expired', count: counts.expired },
    { key: 'all', label: 'All', count: counts.all }
  ]

  const headerAction = renderSessionHeaderAction(counts)

  return (
    <AdminLayout
      title='Sessions'
      activePath='/admin/sessions'
      admin={admin}
      actions={headerAction}
    >
      <div class={css.toolbar}>
        <nav
          class={css.tabRow}
          aria-label='Filter sessions'
        >
          {tabs.map((tab) => (
            <a
              href={
                tab.key === 'active'
                  ? '/admin/sessions'
                  : `/admin/sessions?status=${tab.key}`
              }
              class={css.tab}
              data-active={filter === tab.key ? 'true' : undefined}
            >
              <span>{tab.label}</span>
              <span class={css.tabCount}>{tab.count}</span>
            </a>
          ))}
        </nav>

        {counts.expired > 0 && counts.active > 1 ? (
          <Form action={api.revokeAllOtherSessionsAction}>
            <Button
              type='submit'
              danger
              sm
            >
              Sign out others
            </Button>
          </Form>
        ) : null}
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          title={
            filter === 'expired'
              ? 'No expired sessions'
              : 'No active sessions'
          }
        />
      ) : (
        <div class={css.groups}>
          {currentSessions.length > 0 ? (
            <section class={css.group}>
              <h2 class={css.groupTitle}>This device</h2>
              <div class={css.list}>
                {currentSessions.map((s) => (
                  <SessionLine session={s} />
                ))}
              </div>
            </section>
          ) : null}

          {otherActive.length > 0 ? (
            <section class={css.group}>
              <h2
                class={css.groupTitle}
              >{`Other active (${otherActive.length})`}</h2>
              <div class={css.list}>
                {otherActive.map((s) => (
                  <SessionLine session={s} />
                ))}
              </div>
            </section>
          ) : null}

          {expired.length > 0 ? (
            <section class={css.group}>
              <h2
                class={css.groupTitle}
              >{`Expired (${expired.length})`}</h2>
              <div class={css.list}>
                {expired.map((s) => (
                  <SessionLine session={s} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </AdminLayout>
  )
}
