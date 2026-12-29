import { getContext } from '#context'
import { Avatar, Form, Icon } from '#ui'
import { getWorkspaceConfig } from '../../../lib/workspace.ts'
import { formatRelativeTime, ROLE_OPTIONS } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { createMemberAction } from './api.ts'
import { getMemberDetail, listMembers } from './data.ts'
import { MemberDetail } from './MemberDetail.tsx'
import * as css from './style.css'

export const route = '/admin/users'

export default async function AdminUsersView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const memberId = (url.searchParams.get('member') ?? url.searchParams.get('selected') ?? '').trim()

  if (memberId) {
    const [detail, { config }] = await Promise.all([
      getMemberDetail(memberId),
      getWorkspaceConfig()
    ])
    if (detail) {
      return (
        <AdminLayout
          title={detail.member.name}
          parent={{ label: 'Members', href: '/admin/users' }}
          activePath='/admin/users'
          admin={admin}
        >
          <MemberDetail
            member={detail.member}
            sessions={detail.sessions}
            history={detail.history}
            admin={admin}
            minPasswordLength={config.min_password_length}
          />
        </AdminLayout>
      )
    }
  }

  const q = url.searchParams.get('q') ?? ''
  const status = url.searchParams.get('status') ?? 'all'
  const sort = url.searchParams.get('sort') ?? 'name'
  const [{ members, counts }, { config }] = await Promise.all([
    listMembers({ q, status, sort }),
    getWorkspaceConfig()
  ])

  const tabHref = (nextStatus: string) => {
    const params = new URLSearchParams()
    if (nextStatus !== 'all') params.set('status', nextStatus)
    if (q) params.set('q', q)
    if (sort !== 'name') params.set('sort', sort)
    const qs = params.toString()
    return qs ? `/admin/users?${qs}` : '/admin/users'
  }

  return (
    <AdminLayout
      title='Members'
      activePath='/admin/users'
      admin={admin}
      wide
      actions={
        <button
          type='button'
          class={base.primaryBtn}
          data-dialog='new-member-dialog'
          onclick={browser.openDialog}
        >
          <Icon name='plus' size={13} />
          <span>Add member</span>
        </button>
      }
    >
      <div class={base.toolbar}>
        <nav class={base.filterTabs} aria-label='Filter members'>
          {[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'active', label: 'Active', count: counts.active },
            { id: 'admins', label: 'Admins', count: counts.admins },
            { id: 'suspended', label: 'Suspended', count: counts.suspended }
          ].map((tab) => (
            <a
              href={tabHref(tab.id)}
              class={status === tab.id ? `${base.filterTab} ${base.filterTabActive}` : base.filterTab}
            >
              <span>{tab.label}</span>
              <span class={base.filterCount}>{tab.count}</span>
            </a>
          ))}
        </nav>

        <form method='get' action='/admin/users' class={base.searchForm}>
          {status !== 'all' ? <input type='hidden' name='status' value={status} /> : null}
          <label class={base.searchWrap}>
            <Icon name='magnifying-glass' size={13} />
            <input
              type='search'
              name='q'
              value={q}
              placeholder='Search members…'
              class={base.searchInput}
            />
          </label>
          <select name='sort' class={base.select} aria-label='Sort members'>
            <option value='name' selected={sort === 'name'}>Name</option>
            <option value='newest' selected={sort === 'newest'}>Newest</option>
            <option value='seen' selected={sort === 'seen'}>Last seen</option>
          </select>
          <button type='submit' class={base.ghostBtn}>Apply</button>
        </form>
      </div>

      <section class={base.ledger}>
        <div class={`${base.ledgerHead} ${css.rowCols}`}>
          <span>Member</span>
          <span class={base.hideSm}>Role</span>
          <span>Status</span>
          <span class={base.hideSm}>Last seen</span>
        </div>
        {members.length === 0 ? (
          <div class={base.empty}>
            <span class={base.emptyTitle}>No matching members</span>
            <span>Try another search or switch filters.</span>
          </div>
        ) : (
          members.map((member) => (
            <a
              href={`/admin/users?member=${encodeURIComponent(member.id)}`}
              class={`${base.ledgerRow} ${css.rowCols}`}
            >
              <div class={base.personCell}>
                <Avatar src={member.avatar} alt={member.name} size={32} class={base.avatar} />
                <div class={base.personMeta}>
                  <span class={base.personName}>{member.name}</span>
                  <span class={base.personSub}>{member.handle} · {member.email}</span>
                </div>
              </div>
              <span class={`${base.muted} ${base.hideSm}`}>
                {member.is_admin === 1 ? 'Admin' : member.role}
              </span>
              <span class={member.status === 'active' ? base.statusOk : base.statusDanger}>
                <span class={base.dot} aria-hidden='true' />
                {member.status === 'active' ? 'Active' : 'Suspended'}
              </span>
              <span class={`${base.mono} ${base.hideSm}`}>
                {formatRelativeTime(member.last_seen_at)}
              </span>
            </a>
          ))
        )}
      </section>

      <dialog id='new-member-dialog' class={base.dialog} onclick={browser.dismissDialog}>
        <div class={base.dialogHead}>
          <h2 class={base.dialogTitle}>Add member</h2>
          <button
            type='button'
            class={base.iconBtn}
            data-dialog='new-member-dialog'
            aria-label='Close'
            onclick={browser.closeDialog}
          >
            <Icon name='x' size={15} />
          </button>
        </div>
        <Form action={createMemberAction}>
          <div class={base.dialogBody}>
            <div class={base.fieldGrid}>
              <div class={base.field}>
                <label class={base.label} htmlFor='new-name'>Name</label>
                <input id='new-name' name='name' type='text' required placeholder='Alex Rivera' class={base.input} />
              </div>
              <div class={base.field}>
                <label class={base.label} htmlFor='new-handle'>Handle</label>
                <input id='new-handle' name='handle' type='text' required placeholder='alexr' class={base.input} />
              </div>
            </div>
            <div class={base.field}>
              <label class={base.label} htmlFor='new-email'>Email</label>
              <input id='new-email' name='email' type='email' required placeholder='alex@example.com' class={base.input} />
            </div>
            <div class={base.fieldGrid}>
              <div class={base.field}>
                <label class={base.label} htmlFor='new-role'>Role</label>
                <select id='new-role' name='role' class={base.select}>
                  {ROLE_OPTIONS.map((r) => (
                    <option value={r} selected={r === config.default_role}>{r}</option>
                  ))}
                </select>
              </div>
              <div class={base.field}>
                <label class={base.label} htmlFor='new-pass'>Password</label>
                <input
                  id='new-pass'
                  name='password'
                  type='password'
                  required
                  minLength={config.min_password_length}
                  autoComplete='new-password'
                  placeholder={`At least ${config.min_password_length} chars`}
                  class={base.input}
                />
              </div>
            </div>
            <label class={base.checkboxRow}>
              <input type='checkbox' name='is_admin' class={base.checkbox} />
              <span>Grant administrator access</span>
            </label>
          </div>
          <div class={base.dialogFoot}>
            <button type='button' class={base.ghostBtn} data-dialog='new-member-dialog' onclick={browser.closeDialog}>
              Cancel
            </button>
            <button type='submit' class={base.primaryBtn}>Add member</button>
          </div>
        </Form>
      </dialog>
    </AdminLayout>
  )
}
