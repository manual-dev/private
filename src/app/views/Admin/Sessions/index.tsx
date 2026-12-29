import { getContext } from '#context'
import { Avatar, Form } from '#ui'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import {
  purgeExpiredSessionsAction,
  revokeAllOtherSessionsAction,
  revokeSessionAction
} from './api.ts'
import { listSessions } from './data.ts'
import * as css from './style.css'

export const route = '/admin/sessions'

export default async function AdminSessionsView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('filter') ?? 'active'
  const { sessions, counts } = await listSessions(filter)

  return (
    <AdminLayout
      title='Sessions'
      activePath='/admin/sessions'
      admin={admin}
      wide
      actions={
        counts.expired > 0 ? (
          <Form action={purgeExpiredSessionsAction}>
            <button type='submit' class={base.ghostBtn}>
              Clear expired ({counts.expired})
            </button>
          </Form>
        ) : counts.active > 1 ? (
          <Form action={revokeAllOtherSessionsAction}>
            <button type='submit' class={base.dangerBtn}>
              Sign out others
            </button>
          </Form>
        ) : undefined
      }
    >
      <div class={base.toolbar}>
        <nav class={base.filterTabs} aria-label='Filter sessions'>
          {[
            { id: 'active', label: 'Active', count: counts.active },
            { id: 'expired', label: 'Expired', count: counts.expired },
            { id: 'all', label: 'All', count: counts.all }
          ].map((tab) => (
            <a
              href={`/admin/sessions?filter=${tab.id}`}
              class={filter === tab.id ? `${base.filterTab} ${base.filterTabActive}` : base.filterTab}
            >
              <span>{tab.label}</span>
              <span class={base.filterCount}>{tab.count}</span>
            </a>
          ))}
        </nav>
      </div>

      <section class={base.ledger}>
        <div class={`${base.ledgerHead} ${css.rowCols}`}>
          <span>Member</span>
          <span class={base.hideSm}>Signed in</span>
          <span class={base.hideSm}>Expires</span>
          <span />
        </div>
        {sessions.length === 0 ? (
          <div class={base.empty}>
            <span class={base.emptyTitle}>No sessions found</span>
            <span>Nothing matches this view right now.</span>
          </div>
        ) : (
          sessions.map((session) => (
            <div class={`${base.ledgerRow} ${css.rowCols}`}>
              <a
                href={`/admin/users?member=${encodeURIComponent(session.user_id)}`}
                class={base.personCell}
              >
                <Avatar src={session.user_avatar} alt={session.user_name} size={32} class={base.avatar} />
                <div class={base.personMeta}>
                  <span class={base.personName}>{session.user_name}</span>
                  <span class={base.personSub}>
                    {session.user_handle} · {session.user_is_admin === 1 ? 'Admin' : session.user_role}
                  </span>
                </div>
              </a>
              <span class={`${base.mono} ${base.hideSm}`}>
                {formatRelativeTime(session.created_at)}
              </span>
              <span class={`${base.mono} ${base.hideSm}`}>
                {session.is_expired ? 'Expired' : formatRelativeTime(session.expires_at)}
              </span>
              <div class={base.rowActions}>
                {session.is_current ? (
                  <span class={base.statusOk}>
                    <span class={base.dot} aria-hidden='true' />
                    This device
                  </span>
                ) : (
                  <Form action={revokeSessionAction}>
                    <input type='hidden' name='session_id' value={session.id} />
                    <button type='submit' class={base.textBtn}>Sign out</button>
                  </Form>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </AdminLayout>
  )
}
