import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { getSettingOptionsFromDb, getWorkspaceConfig } from '../../../lib/workspace.ts'
import { formatRelativeTime } from '../shared/audit.ts'
import { getCurrentSessionIdHash, resolveAdminGate } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { createMemberAction } from './api.ts'
import { getMemberDetail, listMembers } from './data.ts'
import { MemberDetailView } from './MemberDetail.tsx'
import * as css from './style.css'

export const route = '/admin/users'

export default async function AdminUsersView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const memberId = url.searchParams.get('member')?.trim() ?? ''
  const [{ config }, roleOptions] = await Promise.all([
    getWorkspaceConfig(),
    getSettingOptionsFromDb('default_role')
  ])

  if (memberId) {
    const detail = await getMemberDetail(memberId)
    if (detail) {
      return (
        <AdminLayout
          title={detail.member.name}
          parent={{ label: 'Members', href: '/admin/users' }}
          activePath='/admin/users'
          admin={admin}
        >
          <MemberDetailView
            member={detail.member}
            sessions={detail.sessions}
            history={detail.history}
            currentAdmin={admin}
            currentSessionHash={getCurrentSessionIdHash()}
            minPasswordLength={config.min_password_length}
            roleOptions={roleOptions}
          />
        </AdminLayout>
      )
    }
  }

  const q = url.searchParams.get('q')?.trim() ?? ''
  const status = url.searchParams.get('status')?.trim() || 'all'
  const sort = url.searchParams.get('sort')?.trim() || 'name'
  const { members, counts } = await listMembers({ q, status, sort })

  const filterHref = (nextStatus: string, nextSort = sort) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (nextStatus !== 'all') params.set('status', nextStatus)
    if (nextSort !== 'name') params.set('sort', nextSort)
    const qs = params.toString()
    return qs ? `/admin/users?${qs}` : '/admin/users'
  }

  const tabs = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'admins', label: 'Admins', count: counts.admins },
    { key: 'suspended', label: 'Suspended', count: counts.suspended }
  ]

  return (
    <AdminLayout
      title='Members'
      activePath='/admin/users'
      admin={admin}
      actions={
        <button
          type='button'
          class={base.primaryBtn}
          data-dialog='dlg-add-member'
          onclick={browser.openDialog}
        >
          <Icon name='plus' size={13} />
          <span>Add member</span>
        </button>
      }
    >
      <div class={base.card}>
        <div class={css.cardBar}>
          <form method='get' action='/admin/users'>
            {status !== 'all' ? <input type='hidden' name='status' value={status} /> : null}
            {sort !== 'name' ? <input type='hidden' name='sort' value={sort} /> : null}
            <label class={base.searchPill}>
              <Icon name='magnifying-glass' size={14} />
              <input
                type='search'
                name='q'
                value={q}
                placeholder='Search members…'
                aria-label='Search members'
              />
            </label>
          </form>

          <nav class={base.segBar} aria-label='Filter members'>
            {tabs.map((tab) => (
              <a
                href={filterHref(tab.key)}
                class={status === tab.key ? `${base.seg} ${base.segActive}` : base.seg}
              >
                <span>{tab.label}</span>
                <span class={base.segCount}>{tab.count}</span>
              </a>
            ))}
          </nav>

          <div class={base.hideSm}>
            <a
              href={filterHref(status, sort === 'name' ? 'newest' : sort === 'newest' ? 'seen' : 'name')}
              class={base.ghostBtn}
              title='Cycle sort order'
            >
              <Icon name='arrows-down-up' size={13} />
              <span>{sort === 'newest' ? 'Newest' : sort === 'seen' ? 'Last seen' : 'Name'}</span>
            </a>
          </div>
        </div>

        {members.length === 0 ? (
          <div class={base.empty}>
            <Icon name='users' size={24} />
            <span class={base.emptyTitle}>No matching members</span>
            {q || status !== 'all' ? (
              <a href='/admin/users' class={base.ghostBtn}>Reset filters</a>
            ) : null}
          </div>
        ) : (
          <div class={css.dirList}>
            {members.map((member) => (
              <a
                href={`/admin/users?member=${encodeURIComponent(member.id)}`}
                class={css.dirRow}
              >
                <img src={member.avatar} alt='' width={40} height={40} class={base.avatar} />

                <div class={css.rowIdentity}>
                  <div class={css.rowNameLine}>
                    <span class={css.rowName}>{member.name}</span>
                    {member.verified === 1 ? (
                      <Icon name='seal-check' size={13} class={base.eyebrow} />
                    ) : null}
                  </div>
                  <span class={css.rowMeta}>{`${member.handle} · ${member.email}`}</span>
                </div>

                <div class={`${css.rowBadges} ${base.hideSm}`}>
                  {member.is_admin === 1 ? (
                    <span class={base.pillAccent}>
                      <Icon name='shield-check' size={11} />
                      <span>Admin</span>
                    </span>
                  ) : (
                    <span class={base.pill}>{member.role}</span>
                  )}
                  {member.active_sessions > 0 ? (
                    <span class={base.pill}>
                      <Icon name='laptop' size={11} />
                      <span>{member.active_sessions}</span>
                    </span>
                  ) : null}
                </div>

                <span class={member.status === 'suspended' ? base.pillWarn : base.pillDone}>
                  <span class={base.dot} />
                  <span>{member.status === 'suspended' ? 'Suspended' : 'Active'}</span>
                </span>

                <span class={`${css.rowSeen} ${base.hideSm}`}>
                  {formatRelativeTime(member.last_seen_at)}
                </span>

                <Icon name='caret-right' size={14} class={css.rowCaret} />
              </a>
            ))}
          </div>
        )}
      </div>

      <dialog id='dlg-add-member' class={base.dialog} onclick={browser.dismissDialog}>
        <div class={base.dialogHead}>
          <span class={`${base.iconTileSm} ${base.iconTileAccent}`}>
            <Icon name='user-plus' size={14} />
          </span>
          <h2 class={base.dialogTitle}>Add member</h2>
          <button
            type='button'
            class={base.iconBtn}
            aria-label='Close'
            onclick={browser.closeDialog}
          >
            <Icon name='x' size={16} />
          </button>
        </div>
        <Form action={createMemberAction}>
          <div class={base.dialogBody}>
            <div class={base.fieldGrid}>
              <label class={base.field}>
                <span class={base.label}>Full name</span>
                <input type='text' name='name' required placeholder='Alex Rivera' class={base.input} />
              </label>
              <label class={base.field}>
                <span class={base.label}>Handle</span>
                <input type='text' name='handle' required placeholder='alex' class={base.input} />
              </label>
            </div>
            <label class={base.field}>
              <span class={base.label}>Email address</span>
              <input type='email' name='email' required placeholder='alex@example.com' class={base.input} />
            </label>
            <div class={base.fieldGrid}>
              <label class={base.field}>
                <span class={base.label}>Role</span>
                <div class={base.selectWrap}>
                  <select name='role' class={base.select}>
                    {roleOptions.map((role) => (
                      <option value={role} selected={role === config.default_role}>{role}</option>
                    ))}
                  </select>
                  <Icon name='caret-down' size={12} class={base.selectChevron} />
                </div>
              </label>
              <label class={base.field}>
                <span class={base.label}>Password</span>
                <input
                  type='password'
                  name='password'
                  required
                  minlength={config.min_password_length}
                  placeholder={`${config.min_password_length}+ characters`}
                  class={base.input}
                />
              </label>
            </div>
            <label class={base.switchLabel}>
              <input type='checkbox' name='is_admin' value='true' class={base.switch} />
              <span>Grant administrator access</span>
            </label>
          </div>
          <div class={base.dialogFoot}>
            <button type='button' class={base.ghostBtn} onclick={browser.closeDialog}>Cancel</button>
            <button type='submit' class={base.primaryBtn}>Create member</button>
          </div>
        </Form>
      </dialog>
    </AdminLayout>
  )
}
