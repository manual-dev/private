import { getContext } from '#context'
import {
  Avatar,
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  EmptyState,
  Form,
  Input,
  PasswordInput,
  SearchPill,
  Select,
  Switch
} from '#sense'
import { Icon } from '#ui'
import {
  getSettingOptionsFromDb,
  getWorkspaceConfig
} from '../../../lib/workspace.ts'
import { formatRelativeTime } from '../shared/audit.ts'
import {
  getCurrentSessionIdHash,
  resolveAdminGate
} from '../shared/auth.ts'
import * as sharedBrowser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as api from './api.ts'
import { MemberDetailView } from './MemberDetail.tsx'
import * as css from './style.css'

export const route = '/admin/users'

function nextSortOrder(current: string): string {
  if (current === 'name') {
    return 'newest'
  }
  if (current === 'newest') {
    return 'seen'
  }
  return 'name'
}

function sortOrderLabel(current: string): string {
  if (current === 'newest') {
    return 'Newest'
  }
  if (current === 'seen') {
    return 'Last seen'
  }
  return 'Name'
}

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
    const detail = await api.getMemberDetail(memberId)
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
  const { members, counts } = await api.listMembers({
    q,
    status,
    sort
  })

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
        <Button
          primary
          sm
          leading={
            <Icon
              name='plus'
              size={13}
            />
          }
          data-dialog='dlg-add-member'
          onclick={sharedBrowser.openDialog}
        >
          Add member
        </Button>
      }
    >
      <div class={css.filterBar}>
        <form
          method='get'
          action='/admin/users'
        >
          {status !== 'all' ? (
            <input
              type='hidden'
              name='status'
              value={status}
            />
          ) : null}
          {sort !== 'name' ? (
            <input
              type='hidden'
              name='sort'
              value={sort}
            />
          ) : null}
          <SearchPill
            name='q'
            value={q}
            placeholder='Search members…'
            ariaLabel='Search members'
          />
        </form>

        <nav
          class={css.tabRow}
          aria-label='Filter members'
        >
          {tabs.map((tab) => (
            <a
              href={filterHref(tab.key)}
              class={css.tab}
              data-active={status === tab.key ? 'true' : undefined}
            >
              <span>{tab.label}</span>
              <span class={css.tabCount}>{tab.count}</span>
            </a>
          ))}
        </nav>

        <div>
          <a
            href={filterHref(status, nextSortOrder(sort))}
            class={css.sortBtn}
            title='Cycle sort order'
          >
            <Icon
              name='arrows-down-up'
              size={12}
            />
            <span>{sortOrderLabel(sort)}</span>
          </a>
        </div>
      </div>

      {members.length === 0 ? (
        <EmptyState
          title='No matching members'
          action={
            q || status !== 'all' ? (
              <Button
                ghost
                sm
                href='/admin/users'
              >
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div class={css.dirList}>
          {members.map((member) => (
            <a
              href={`/admin/users?member=${encodeURIComponent(member.id)}`}
              class={css.dirRow}
            >
              <Avatar
                src={member.avatar}
                alt={member.name}
                md
              />

              <div class={css.rowIdentity}>
                <div class={css.rowNameLine}>
                  <span class={css.rowName}>{member.name}</span>
                  {member.verified === 1 ? (
                    <Icon
                      name='seal-check'
                      size={12}
                      class={css.verifiedIcon}
                    />
                  ) : null}
                </div>
                <span
                  class={css.rowMeta}
                >{`${member.handle} · ${member.email}`}</span>
              </div>

              <div class={css.roleCol}>
                {member.is_admin === 1 ? (
                  <span class={css.adminTag}>Admin</span>
                ) : (
                  <span class={css.roleText}>{member.role}</span>
                )}
              </div>

              <div class={css.statusCol}>
                {member.active_sessions > 0 ? (
                  <span
                    class={css.sessionBadge}
                  >{`${member.active_sessions} active`}</span>
                ) : null}
                {member.status === 'suspended' ? (
                  <span class={css.statusSuspended}>
                    <span class={css.dotWarn} />
                    <span>Suspended</span>
                  </span>
                ) : null}
              </div>

              <span class={css.rowSeen}>
                {formatRelativeTime(member.last_seen_at)}
              </span>

              <Icon
                name='caret-right'
                size={13}
                class={css.rowCaret}
              />
            </a>
          ))}
        </div>
      )}

      <Dialog
        id='dlg-add-member'
        labelledBy='dlg-add-member-title'
        md
      >
        <DialogHeader
          titleId='dlg-add-member-title'
          title='Add member'
        />
        <Form action={api.createMemberAction}>
          <DialogBody>
            <div class={css.fieldRow}>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='mbr-name'
                >
                  Full name
                </label>
                <Input
                  id='mbr-name'
                  name='name'
                  required
                  placeholder='Alex Rivera'
                />
              </div>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='mbr-handle'
                >
                  Handle
                </label>
                <Input
                  id='mbr-handle'
                  name='handle'
                  required
                  placeholder='alex'
                />
              </div>
            </div>
            <div class={css.field}>
              <label
                class={css.fieldLabel}
                for='mbr-email'
              >
                Email address
              </label>
              <Input
                id='mbr-email'
                type='email'
                name='email'
                required
                placeholder='alex@example.com'
              />
            </div>
            <div class={css.fieldRow}>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='mbr-role'
                >
                  Role
                </label>
                <Select
                  id='mbr-role'
                  name='role'
                  value={config.default_role}
                  options={roleOptions.map((role) => ({
                    value: role,
                    label: role
                  }))}
                />
              </div>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='mbr-pw'
                >
                  Password
                </label>
                <PasswordInput
                  id='mbr-pw'
                  name='password'
                  required
                  minlength={config.min_password_length}
                  placeholder={`${config.min_password_length}+ characters`}
                />
              </div>
            </div>
            <div class={css.switchRow}>
              <Switch
                id='mbr-admin'
                name='is_admin'
                value='true'
                ariaLabel='Grant administrator access'
              />
              <label for='mbr-admin'>
                Grant administrator access
              </label>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button
              ghost
              onclick={sharedBrowser.closeDialog}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              primary
            >
              Create member
            </Button>
          </DialogFooter>
        </Form>
      </Dialog>
    </AdminLayout>
  )
}
