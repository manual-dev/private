import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { formatRelativeTime, formatTimestamp } from '../shared/audit.ts'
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

import type { SessionRow } from './data.ts'

export const route = '/admin/sessions'

function SessionCard({ session }: { session: SessionRow }) {
  const cardCls = session.is_current
    ? `${css.sessionCard} ${css.sessionCurrent}`
    : session.is_expired
      ? `${css.sessionCard} ${css.sessionExpired}`
      : css.sessionCard

  return (
    <article class={cardCls}>
      <div class={css.avatarWrap}>
        <img src={session.user_avatar} alt='' width={42} height={42} class={base.avatar} />
      </div>

      <div class={css.info}>
        <div class={css.nameRow}>
          <a href={`/admin/users?member=${encodeURIComponent(session.user_id)}`} class={css.nameLink}>
            {session.user_name}
          </a>
          <span class={css.handle}>{session.user_handle}</span>
          {session.user_is_admin === 1 ? (
            <span class={base.pillAccent}>
              <Icon name='shield-check' size={11} />
              <span>Admin</span>
            </span>
          ) : (
            <span class={base.pill}>{session.user_role}</span>
          )}
        </div>

        <div class={css.metaRow}>
          <span class={css.metaItem}>
            <Icon name='clock' size={13} />
            <span>{`Started ${formatTimestamp(session.created_at)}`}</span>
          </span>
          <span class={css.metaItem}>
            <Icon name={session.is_expired ? 'clock-countdown' : 'calendar-check'} size={13} />
            <span>
              {session.is_expired
                ? `Expired ${formatRelativeTime(session.expires_at)}`
                : `Expires ${formatRelativeTime(session.expires_at)}`}
            </span>
          </span>
        </div>
      </div>

      <div>
        {session.is_current ? (
          <span class={base.pillAccent}>
            <span class={base.dot} />
            <span>This device</span>
          </span>
        ) : (
          <Form action={revokeSessionAction}>
            <input type='hidden' name='session_id' value={session.id} />
            <button type='submit' class={session.is_expired ? base.subtleBtn : base.dangerBtn}>
              {session.is_expired ? 'Remove' : 'Sign out'}
            </button>
          </Form>
        )}
      </div>
    </article>
  )
}

export default async function AdminSessionsView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('status')?.trim() || 'active'
  const { sessions, counts } = await listSessions(filter)

  const currentSessions = sessions.filter((s) => s.is_current && !s.is_expired)
  const otherActive = sessions.filter((s) => !s.is_current && !s.is_expired)
  const expired = sessions.filter((s) => s.is_expired)

  const tabs = [
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'expired', label: 'Expired', count: counts.expired },
    { key: 'all', label: 'All', count: counts.all }
  ]

  const headerAction = counts.expired > 0 ? (
    <Form action={purgeExpiredSessionsAction}>
      <button type='submit' class={base.ghostBtn}>
        <Icon name='broom' size={13} />
        <span>Clear expired</span>
      </button>
    </Form>
  ) : counts.active > 1 ? (
    <Form action={revokeAllOtherSessionsAction}>
      <button type='submit' class={base.dangerBtn}>
        <Icon name='sign-out' size={13} />
        <span>Sign out others</span>
      </button>
    </Form>
  ) : null

  return (
    <AdminLayout
      title='Sessions'
      activePath='/admin/sessions'
      admin={admin}
      actions={headerAction}
    >
      <div class={base.toolbar}>
        <nav class={base.segBar} aria-label='Filter sessions'>
          {tabs.map((tab) => (
            <a
              href={tab.key === 'active' ? '/admin/sessions' : `/admin/sessions?status=${tab.key}`}
              class={filter === tab.key ? `${base.seg} ${base.segActive}` : base.seg}
            >
              <span>{tab.label}</span>
              <span class={base.segCount}>{tab.count}</span>
            </a>
          ))}
        </nav>

        {counts.expired > 0 && counts.active > 1 ? (
          <Form action={revokeAllOtherSessionsAction}>
            <button type='submit' class={base.dangerBtn}>Sign out others</button>
          </Form>
        ) : null}
      </div>

      {sessions.length === 0 ? (
        <div class={base.card}>
          <div class={base.empty}>
            <Icon name='devices' size={24} />
            <span class={base.emptyTitle}>
              {filter === 'expired' ? 'No expired sessions' : 'No sessions found'}
            </span>
          </div>
        </div>
      ) : (
        <div class={css.groupList}>
          {currentSessions.length > 0 ? (
            <section class={css.group}>
              <div class={css.groupHead}>
                <Icon name='laptop' size={14} class={base.eyebrow} />
                <h2 class={css.groupTitle}>This device</h2>
              </div>
              <div class={css.sessionGrid}>
                {currentSessions.map((s) => <SessionCard session={s} />)}
              </div>
            </section>
          ) : null}

          {otherActive.length > 0 ? (
            <section class={css.group}>
              <div class={css.groupHead}>
                <Icon name='devices' size={14} class={base.muted} />
                <h2 class={css.groupTitle}>{`Other active sessions (${otherActive.length})`}</h2>
              </div>
              <div class={css.sessionGrid}>
                {otherActive.map((s) => <SessionCard session={s} />)}
              </div>
            </section>
          ) : null}

          {expired.length > 0 ? (
            <section class={css.group}>
              <div class={css.groupHead}>
                <Icon name='clock-countdown' size={14} class={base.muted} />
                <h2 class={css.groupTitle}>{`Expired (${expired.length})`}</h2>
              </div>
              <div class={css.sessionGrid}>
                {expired.map((s) => <SessionCard session={s} />)}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </AdminLayout>
  )
}
