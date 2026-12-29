import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { formatRelativeTime, ROLE_OPTIONS } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { createInviteAction, revokeInviteAction } from './api.ts'
import { classifyInvite, listInvites } from './data.ts'
import * as css from './style.css'

export const route = '/admin/invites'

const STATUS_META = {
  active: { label: 'Active', cls: base.statusOk },
  exhausted: { label: 'Used up', cls: base.statusNeutral },
  expired: { label: 'Expired', cls: base.statusWarn },
  revoked: { label: 'Revoked', cls: base.statusDanger }
} as const

export default async function AdminInvitesView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('filter') ?? 'all'
  const { invites, counts, now, config } = await listInvites(filter)

  const modeSummary = config.maintenance_mode
    ? 'Sign-ups are paused while maintenance mode is enabled.'
    : !config.allow_registration
      ? 'Registration is currently closed.'
      : config.require_invite_code
        ? 'Invite-only mode is on — new members must use an active code.'
        : 'Registration is open. Invite codes can still assign specific roles.'

  return (
    <AdminLayout
      title='Invites'
      activePath='/admin/invites'
      admin={admin}
      wide
      actions={
        <button
          type='button'
          class={base.primaryBtn}
          data-dialog='new-invite-dialog'
          onclick={browser.openDialog}
        >
          <Icon name='plus' size={13} />
          <span>New invite</span>
        </button>
      }
    >
      <div class={css.policyLine}>
        <span>{modeSummary}</span>
        <a href='/admin/settings/access' class={base.sectionLink}>Access settings →</a>
      </div>

      <div class={base.toolbar}>
        <nav class={base.filterTabs} aria-label='Filter invites'>
          {[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'active', label: 'Active', count: counts.active },
            { id: 'exhausted', label: 'Used up', count: counts.exhausted },
            { id: 'expired', label: 'Expired', count: counts.expired },
            { id: 'revoked', label: 'Revoked', count: counts.revoked }
          ].map((tab) => (
            <a
              href={tab.id === 'all' ? '/admin/invites' : `/admin/invites?filter=${tab.id}`}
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
          <span>Code</span>
          <span class={base.hideSm}>Role</span>
          <span class={base.hideSm}>Uses</span>
          <span class={base.hideSm}>Expires</span>
          <span>Status</span>
          <span />
        </div>
        {invites.length === 0 ? (
          <div class={base.empty}>
            <span class={base.emptyTitle}>No invites here</span>
            <span>Create a code when you are ready to invite someone.</span>
          </div>
        ) : (
          invites.map((inv) => {
            const state = classifyInvite(inv, now)
            const meta = STATUS_META[state]
            const registerPath = `/register?invite=${encodeURIComponent(inv.code)}`
            return (
              <div class={`${base.ledgerRow} ${css.rowCols}`}>
                <div class={base.personMeta}>
                  <span class={base.mono}>{inv.code}</span>
                  <span class={base.personSub}>
                    {inv.email ? `For ${inv.email}` : inv.note || 'Open link'}
                  </span>
                </div>
                <span class={`${base.muted} ${base.hideSm}`}>{inv.role}</span>
                <span class={`${base.mono} ${base.hideSm}`}>{inv.uses} / {inv.max_uses}</span>
                <span class={`${base.mono} ${base.hideSm}`}>
                  {inv.expires_at ? formatRelativeTime(inv.expires_at) : 'Never'}
                </span>
                <span class={meta.cls}>
                  <span class={base.dot} aria-hidden='true' />
                  {meta.label}
                </span>
                <div class={base.rowActions}>
                  <button
                    type='button'
                    class={base.textBtn}
                    data-copy={registerPath}
                    data-copy-mode='origin-path'
                    onclick={browser.copyValue}
                  >
                    Copy link
                  </button>
                  {state === 'active' ? (
                    <Form action={revokeInviteAction}>
                      <input type='hidden' name='invite_id' value={inv.id} />
                      <button type='submit' class={base.textBtn}>Revoke</button>
                    </Form>
                  ) : null}
                </div>
              </div>
            )
          })
        )}
      </section>

      <dialog id='new-invite-dialog' class={base.dialog} onclick={browser.dismissDialog}>
        <div class={base.dialogHead}>
          <h2 class={base.dialogTitle}>New invite</h2>
          <button
            type='button'
            class={base.iconBtn}
            data-dialog='new-invite-dialog'
            aria-label='Close'
            onclick={browser.closeDialog}
          >
            <Icon name='x' size={15} />
          </button>
        </div>
        <Form action={createInviteAction}>
          <div class={base.dialogBody}>
            <div class={base.fieldGrid}>
              <div class={base.field}>
                <label class={base.label} htmlFor='inv-code'>Code (optional)</label>
                <input id='inv-code' name='code' type='text' placeholder='Auto-generated' class={base.input} />
              </div>
              <div class={base.field}>
                <label class={base.label} htmlFor='inv-role'>Assigned role</label>
                <select id='inv-role' name='role' class={base.select}>
                  {ROLE_OPTIONS.map((r) => (
                    <option value={r} selected={r === config.default_role}>{r}</option>
                  ))}
                </select>
              </div>
            </div>
            <div class={base.fieldGrid}>
              <div class={base.field}>
                <label class={base.label} htmlFor='inv-max'>Max uses</label>
                <input id='inv-max' name='max_uses' type='number' min={1} max={500} value='1' class={base.input} />
              </div>
              <div class={base.field}>
                <label class={base.label} htmlFor='inv-exp'>Expires in (days)</label>
                <input id='inv-exp' name='expires_days' type='number' min={0} max={3650} value='30' class={base.input} />
              </div>
            </div>
            <div class={base.field}>
              <label class={base.label} htmlFor='inv-email'>Restrict to email (optional)</label>
              <input id='inv-email' name='email' type='email' placeholder='guest@example.com' class={base.input} />
            </div>
            <div class={base.field}>
              <label class={base.label} htmlFor='inv-note'>Note</label>
              <input id='inv-note' name='note' type='text' placeholder='Who is this invite for?' class={base.input} />
            </div>
          </div>
          <div class={base.dialogFoot}>
            <button type='button' class={base.ghostBtn} data-dialog='new-invite-dialog' onclick={browser.closeDialog}>
              Cancel
            </button>
            <button type='submit' class={base.primaryBtn}>Create invite</button>
          </div>
        </Form>
      </dialog>
    </AdminLayout>
  )
}
