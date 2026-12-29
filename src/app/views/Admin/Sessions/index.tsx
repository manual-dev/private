import { getContext } from '#context'
import { Avatar, Form, Icon } from '#ui'
import { getAdminSessionsData } from '../api.ts'
import { AdminGate, AdminLayout, resolveAdminGate } from '../layout.tsx'
import { formatRelativeTime } from '../types.ts'
import {
  purgeExpiredSessionsAction,
  revokeAllOtherSessionsAction,
  revokeSessionAction
} from './api.ts'
import * as css from '../style.css'

export const route = '/admin/sessions'

export default async function AdminSessionsView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('filter') ?? 'active'
  const { sessions, counts } = await getAdminSessionsData(filter)

  return (
    <AdminLayout
      title='Sessions'
      subtitle={`${counts.active} active`}
      activePath='/admin/sessions'
      admin={admin}
      headerActions={
        <Form action={purgeExpiredSessionsAction}>
          <button type='submit' class={css.ghostBtn} disabled={counts.expired === 0}>
            <Icon name='trash' size={13} />
            <span>Purge expired ({counts.expired})</span>
          </button>
        </Form>
      }
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Sessions</h1>
          <p class={css.pageSubtitle}>
            Inspect signed-in sessions across local accounts and revoke access immediately when needed.
          </p>
        </div>
        <div class={css.pageActions}>
          <Form action={revokeAllOtherSessionsAction}>
            <button type='submit' class={css.dangerBtn} disabled={counts.all <= 1}>
              <Icon name='sign-out' size={13} />
              <span>Revoke all other sessions</span>
            </button>
          </Form>
        </div>
      </div>

      <div class={css.toolbar}>
        <nav class={css.tabBar} aria-label='Session filters'>
          {[
            { id: 'active', label: 'Active', count: counts.active },
            { id: 'admins', label: 'Admins', count: counts.admins },
            { id: 'expired', label: 'Expired', count: counts.expired },
            { id: 'all', label: 'All', count: counts.all }
          ].map((tab) => (
            <a
              href={`/admin/sessions?filter=${tab.id}`}
              class={filter === tab.id ? `${css.tab} ${css.tabActive}` : css.tab}
            >
              <span>{tab.label}</span>
              <span class={css.tabCount}>{tab.count}</span>
            </a>
          ))}
        </nav>
      </div>

      <section class={css.card}>
        <div class={`${css.listHead} ${css.sessionRowCols}`}>
          <span>Account</span>
          <span class={css.hideMd}>Session ID</span>
          <span class={css.hideMd}>Created</span>
          <span class={css.hideMd}>Expires</span>
          <span />
        </div>
        <div class={css.list}>
          {sessions.length === 0 ? (
            <div class={css.empty}>
              <Icon name='lock' size={22} />
              <div class={css.emptyTitle}>No sessions in this view</div>
              <span class={css.hint}>Everything is clean for the selected filter.</span>
            </div>
          ) : (
            sessions.map((session) => (
              <div class={`${css.listRow} ${css.sessionRowCols}`}>
                <a
                  href={`/admin/users?selected=${encodeURIComponent(session.user_id)}`}
                  class={css.personCell}
                >
                  <Avatar src={session.user_avatar} alt={session.user_name} size={32} class={css.avatar} />
                  <div class={css.personMeta}>
                    <span class={css.personName}>{session.user_name}</span>
                    <span class={css.personSub}>{session.user_handle} · {session.user_role}</span>
                  </div>
                </a>
                <span class={`${css.mono} ${css.hideMd}`}>{session.id.slice(0, 10)}…</span>
                <span class={`${css.mono} ${css.hideMd}`}>{formatRelativeTime(session.created_at)}</span>
                <span class={`${css.mono} ${css.hideMd}`}>
                  {session.is_expired ? 'Expired' : formatRelativeTime(session.expires_at)}
                </span>
                <div class={css.rowActions}>
                  {session.is_current ? (
                    <span class={css.badgeAccent}>Current</span>
                  ) : (
                    <Form action={revokeSessionAction}>
                      <input type='hidden' name='session_id' value={session.id} />
                      <button type='submit' class={`${css.ghostBtn} ${css.btnSm}`}>
                        Revoke
                      </button>
                    </Form>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </AdminLayout>
  )
}
