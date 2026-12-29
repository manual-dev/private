import { getContext } from '#context'
import { Avatar, Form, Icon } from '#ui'
import { WindowContext } from '../../Window/index.tsx'
import { getAdminUserDetail, getAdminUsersData } from '../api.ts'
import * as browser from '../browser.ts'
import { AdminGate, AdminLayout, resolveAdminGate } from '../layout.tsx'
import { formatRelativeTime, formatTimestamp, ROLE_OPTIONS } from '../types.ts'
import {
  createMemberAction,
  deleteMemberAction,
  resetMemberPasswordAction,
  signOutMemberSessionsAction,
  toggleMemberAdminAction,
  toggleMemberStatusAction,
  updateMemberAction
} from './api.ts'
import * as css from '../style.css'

export const route = '/admin/users'

export default async function AdminUsersView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const q = url.searchParams.get('q') ?? ''
  const status = url.searchParams.get('status') ?? 'all'
  const sort = url.searchParams.get('sort') ?? 'name'
  const selectedId = url.searchParams.get('selected') ?? ''

  const [{ users, counts }, detail] = await Promise.all([
    getAdminUsersData({ q, status, sort }),
    selectedId ? getAdminUserDetail(selectedId) : Promise.resolve(null)
  ])

  const buildFilterHref = (nextStatus: string) => {
    const params = new URLSearchParams()
    if (nextStatus !== 'all') params.set('status', nextStatus)
    if (q) params.set('q', q)
    if (sort !== 'name') params.set('sort', sort)
    const qs = params.toString()
    return qs ? `/admin/users?${qs}` : '/admin/users'
  }

  const buildSelectHref = (userId: string) => {
    const params = new URLSearchParams()
    if (status !== 'all') params.set('status', status)
    if (q) params.set('q', q)
    if (sort !== 'name') params.set('sort', sort)
    params.set('selected', userId)
    return `/admin/users?${params.toString()}`
  }

  const selected = detail?.user ?? null
  const isSelf = selected ? selected.id === admin.id : false

  const context = selected ? (
    <WindowContext title='Member Inspector' label='Member inspector'>
      <div class={css.asideBody}>
        <div class={css.asideSection}>
          <div class={css.personCell}>
            <Avatar src={selected.avatar} alt={selected.name} size={40} class={css.avatar} />
            <div class={css.personMeta}>
              <span class={css.personName}>{selected.name}</span>
              <span class={css.personSub}>{selected.handle} · {selected.email}</span>
            </div>
          </div>
          <div class={css.inlineBadges}>
            <span class={selected.status === 'active' ? css.badgeOk : css.badgeDanger}>
              {selected.status}
            </span>
            {selected.is_admin === 1 ? (
              <span class={css.badgeAccent}>Admin</span>
            ) : (
              <span class={css.badge}>{selected.role}</span>
            )}
            {isSelf ? <span class={css.badgeWarn}>You</span> : null}
          </div>
          <div class={css.kvList}>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Joined</span>
              <span class={css.kvVal}>{selected.joined}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Last seen</span>
              <span class={css.kvVal}>{formatRelativeTime(selected.last_seen_at)}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Active sessions</span>
              <span class={css.kvVal}>{selected.active_sessions}</span>
            </div>
            <div class={css.kvRow}>
              <span class={css.kvKey}>Timezone</span>
              <span class={css.kvVal}>{selected.tz}</span>
            </div>
          </div>
        </div>

        <div class={css.asideSection}>
          <div class={css.asideLabel}>Edit profile & role</div>
          <Form action={updateMemberAction} class={css.form}>
            <input type='hidden' name='user_id' value={selected.id} />
            <div class={css.field}>
              <label class={css.label} htmlFor='insp-name'>Display name</label>
              <input id='insp-name' name='name' type='text' value={selected.name} class={css.input} required />
            </div>
            <div class={css.field}>
              <label class={css.label} htmlFor='insp-role'>Role</label>
              <select id='insp-role' name='role' class={css.select}>
                {ROLE_OPTIONS.map((r) => (
                  <option value={r} selected={selected.role === r}>{r}</option>
                ))}
              </select>
            </div>
            <div class={css.field}>
              <label class={css.label} htmlFor='insp-loc'>Location</label>
              <input id='insp-loc' name='location' type='text' value={selected.location} class={css.input} placeholder='City or region' />
            </div>
            <label class={css.toggleRow}>
              <input
                type='checkbox'
                name='verified'
                class={css.checkbox}
                checked={selected.verified === 1}
              />
              <span class={css.hint}>Verified member badge</span>
            </label>
            <button type='submit' class={`${css.primaryBtn} ${css.fullWidth}`}>
              Save changes
            </button>
          </Form>
        </div>

        <div class={css.asideSection}>
          <div class={css.asideLabel}>Access controls</div>
          <div class={css.actionRow}>
            <Form action={toggleMemberAdminAction}>
              <input type='hidden' name='user_id' value={selected.id} />
              <button
                type='submit'
                class={`${css.ghostBtn} ${css.fullWidth}`}
                disabled={isSelf && selected.is_admin === 1}
              >
                <Icon name='shield-check' size={13} />
                <span>{selected.is_admin === 1 ? 'Revoke admin' : 'Make admin'}</span>
              </button>
            </Form>

            <Form action={toggleMemberStatusAction}>
              <input type='hidden' name='user_id' value={selected.id} />
              <button
                type='submit'
                class={`${css.ghostBtn} ${css.fullWidth}`}
                disabled={isSelf}
              >
                <Icon name={selected.status === 'suspended' ? 'check-circle' : 'prohibit'} size={13} />
                <span>{selected.status === 'suspended' ? 'Reactivate' : 'Suspend'}</span>
              </button>
            </Form>
          </div>

          <Form action={signOutMemberSessionsAction}>
            <input type='hidden' name='user_id' value={selected.id} />
            <button
              type='submit'
              class={`${css.ghostBtn} ${css.fullWidth}`}
              disabled={selected.active_sessions === 0}
            >
              <Icon name='sign-out' size={13} />
              <span>Sign out all sessions ({selected.active_sessions})</span>
            </button>
          </Form>
        </div>

        <div class={css.asideSection}>
          <div class={css.asideLabel}>Reset password</div>
          <Form action={resetMemberPasswordAction} class={css.form}>
            <input type='hidden' name='user_id' value={selected.id} />
            <input
              type='password'
              name='new_password'
              placeholder='New temporary password'
              minLength={6}
              required
              autoComplete='new-password'
              class={css.input}
            />
            <button type='submit' class={`${css.ghostBtn} ${css.fullWidth}`}>
              Set new password
            </button>
          </Form>
        </div>

        {!isSelf ? (
          <div class={css.asideSection}>
            <div class={css.asideLabel}>Danger zone</div>
            <Form action={deleteMemberAction} class={css.dangerBox}>
              <input type='hidden' name='user_id' value={selected.id} />
              <span class={css.hint}>
                Type <strong class={css.mono}>{selected.handle}</strong> to permanently delete this account.
              </span>
              <input
                type='text'
                name='confirm_handle'
                placeholder={selected.handle}
                class={css.input}
                data-confirm-match={selected.handle}
                data-confirm-target='btn-delete-member'
                oninput={browser.toggleDeleteConfirm}
                autocomplete='off'
              />
              <button
                id='btn-delete-member'
                type='submit'
                class={`${css.dangerBtn} ${css.fullWidth}`}
                disabled
              >
                <Icon name='trash' size={13} />
                <span>Delete account</span>
              </button>
            </Form>
          </div>
        ) : null}

        {detail && detail.recentAudit.length > 0 ? (
          <div class={css.asideSection}>
            <div class={css.asideLabel}>Recent activity</div>
            <div class={css.kvList}>
              {detail.recentAudit.map((entry) => (
                <div class={css.personMeta}>
                  <span class={css.hint}>{entry.summary}</span>
                  <span class={css.mono}>{formatTimestamp(entry.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </WindowContext>
  ) : undefined

  return (
    <AdminLayout
      title='Members'
      subtitle={`${counts.all} total accounts`}
      activePath='/admin/users'
      admin={admin}
      context={context}
      wide
      headerActions={
        <button
          type='button'
          class={css.primaryBtn}
          data-dialog='new-member-dialog'
          onclick={browser.openDialog}
        >
          <Icon name='user-plus' size={14} />
          <span>Add member</span>
        </button>
      }
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Members</h1>
          <p class={css.pageSubtitle}>
            Search local accounts, adjust roles and administrator privileges, manage sessions, or reset credentials.
          </p>
        </div>
      </div>

      <div class={css.toolbar}>
        <nav class={css.tabBar} aria-label='Member filters'>
          {[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'active', label: 'Active', count: counts.active },
            { id: 'admins', label: 'Admins', count: counts.admins },
            { id: 'suspended', label: 'Suspended', count: counts.suspended }
          ].map((tab) => (
            <a
              href={buildFilterHref(tab.id)}
              class={status === tab.id ? `${css.tab} ${css.tabActive}` : css.tab}
            >
              <span>{tab.label}</span>
              <span class={css.tabCount}>{tab.count}</span>
            </a>
          ))}
        </nav>

        <form method='get' action='/admin/users' class={css.searchForm}>
          {status !== 'all' ? <input type='hidden' name='status' value={status} /> : null}
          <label class={css.searchWrap}>
            <Icon name='magnifying-glass' size={14} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Search name, email, handle...'
              class={css.searchInput}
            />
          </label>
          <select name='sort' class={css.select} aria-label='Sort members'>
            <option value='name' selected={sort === 'name'}>Sort: Name</option>
            <option value='newest' selected={sort === 'newest'}>Sort: Newest</option>
            <option value='seen' selected={sort === 'seen'}>Sort: Last seen</option>
            <option value='sessions' selected={sort === 'sessions'}>Sort: Sessions</option>
          </select>
          <button type='submit' class={css.ghostBtn}>Apply</button>
        </form>
      </div>

      <section class={css.card}>
        <div class={`${css.listHead} ${css.userRowCols}`}>
          <span>Member</span>
          <span class={css.hideMd}>Role</span>
          <span>Status</span>
          <span class={css.hideMd}>Sessions</span>
          <span class={css.hideMd}>Last seen</span>
          <span />
        </div>
        <div class={css.list}>
          {users.length === 0 ? (
            <div class={css.empty}>
              <Icon name='users' size={22} />
              <div class={css.emptyTitle}>No members match this filter</div>
              <span class={css.hint}>Try clearing your search or switching tabs.</span>
            </div>
          ) : (
            users.map((member) => {
              const active = selected?.id === member.id
              return (
                <a
                  href={buildSelectHref(member.id)}
                  class={active ? `${css.listRow} ${css.listRowActive} ${css.userRowCols}` : `${css.listRow} ${css.userRowCols}`}
                >
                  <div class={css.personCell}>
                    <Avatar src={member.avatar} alt={member.name} size={32} class={css.avatar} />
                    <div class={css.personMeta}>
                      <span class={css.personName}>{member.name}</span>
                      <span class={css.personSub}>{member.handle} · {member.email}</span>
                    </div>
                  </div>
                  <span class={css.hideMd}>{member.role}</span>
                  <div class={css.inlineBadges}>
                    <span class={member.status === 'active' ? css.badgeOk : css.badgeDanger}>
                      {member.status}
                    </span>
                    {member.is_admin === 1 ? (
                      <span class={css.badgeAccent}>Admin</span>
                    ) : null}
                  </div>
                  <span class={`${css.mono} ${css.hideMd}`}>{member.active_sessions}</span>
                  <span class={`${css.mono} ${css.hideMd}`}>
                    {formatRelativeTime(member.last_seen_at)}
                  </span>
                  <Icon name='caret-right' size={13} />
                </a>
              )
            })
          )}
        </div>
      </section>

      <dialog id='new-member-dialog' class={css.dialog} onclick={browser.dismissDialog}>
        <div class={css.dialogHead}>
          <h2 class={css.dialogTitle}>Add member</h2>
          <button
            type='button'
            class={css.iconClose}
            data-dialog='new-member-dialog'
            aria-label='Close dialog'
            onclick={browser.closeDialog}
          >
            <Icon name='x' size={15} />
          </button>
        </div>
        <Form action={createMemberAction}>
          <div class={css.dialogBody}>
            <div class={css.fieldGrid}>
              <div class={css.field}>
                <label class={css.label} htmlFor='new-name'>Name</label>
                <input id='new-name' name='name' type='text' required placeholder='Alex Rivera' class={css.input} />
              </div>
              <div class={css.field}>
                <label class={css.label} htmlFor='new-handle'>Handle</label>
                <input id='new-handle' name='handle' type='text' required placeholder='alexr' class={css.input} />
              </div>
            </div>
            <div class={css.field}>
              <label class={css.label} htmlFor='new-email'>Email</label>
              <input id='new-email' name='email' type='email' required placeholder='alex@example.com' class={css.input} />
            </div>
            <div class={css.fieldGrid}>
              <div class={css.field}>
                <label class={css.label} htmlFor='new-role'>Role</label>
                <select id='new-role' name='role' class={css.select}>
                  {ROLE_OPTIONS.map((r) => (
                    <option value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div class={css.field}>
                <label class={css.label} htmlFor='new-pass'>Password</label>
                <input id='new-pass' name='password' type='password' required minLength={6} autoComplete='new-password' placeholder='Initial password' class={css.input} />
              </div>
            </div>
            <label class={css.toggleRow}>
              <input type='checkbox' name='is_admin' class={css.checkbox} />
              <span class={css.hint}>Grant administrator access to this account</span>
            </label>
          </div>
          <div class={css.dialogFoot}>
            <button type='button' class={css.ghostBtn} data-dialog='new-member-dialog' onclick={browser.closeDialog}>
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>Create member</button>
          </div>
        </Form>
      </dialog>
    </AdminLayout>
  )
}
