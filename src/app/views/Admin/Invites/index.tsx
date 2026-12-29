import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { getAdminInvitesData } from '../api.ts'
import * as browser from '../browser.ts'
import { AdminGate, AdminLayout, resolveAdminGate } from '../layout.tsx'
import { formatRelativeTime, ROLE_OPTIONS } from '../types.ts'
import { createInviteAction, revokeInviteAction } from './api.ts'
import * as css from '../style.css'

export const route = '/admin/invites'

export default async function AdminInvitesView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('filter') ?? 'all'
  const { invites, counts, now, requireInviteCode, allowRegistration } =
    await getAdminInvitesData(filter)

  const getStatus = (inv: (typeof invites)[number]) => {
    if (inv.revoked_at !== null) return { label: 'Revoked', cls: css.badgeDanger }
    if (inv.expires_at !== null && inv.expires_at <= now) {
      return { label: 'Expired', cls: css.badgeWarn }
    }
    if (inv.uses >= inv.max_uses) return { label: 'Used up', cls: css.badge }
    return { label: 'Active', cls: css.badgeOk }
  }

  return (
    <AdminLayout
      title='Invites'
      subtitle={`${counts.active} active codes`}
      activePath='/admin/invites'
      admin={admin}
      headerActions={
        <button
          type='button'
          class={css.primaryBtn}
          data-dialog='new-invite-dialog'
          onclick={browser.openDialog}
        >
          <Icon name='plus' size={14} />
          <span>Create invite</span>
        </button>
      }
    >
      <div class={css.pageHead}>
        <div class={css.pageHeadText}>
          <h1 class={css.pageTitle}>Invites</h1>
          <p class={css.pageSubtitle}>
            Issue single-use or multi-use onboarding codes, lock codes to specific emails, and revoke unused links.
          </p>
        </div>
        <div class={css.pageActions}>
          <a href='/admin/settings/access' class={css.ghostBtn}>
            <Icon name='key' size={14} />
            <span>Access policy</span>
          </a>
        </div>
      </div>

      {!allowRegistration ? (
        <div class={css.noticeWarn}>
          <Icon name='warning' size={15} />
          <span>New account registration is currently disabled in Access settings.</span>
        </div>
      ) : requireInviteCode ? (
        <div class={css.noticeOk}>
          <Icon name='shield-check' size={15} />
          <span>Invite-only mode is active. New members must provide an active code when registering.</span>
        </div>
      ) : null}

      <div class={css.toolbar}>
        <nav class={css.tabBar} aria-label='Invite filters'>
          {[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'active', label: 'Active', count: counts.active },
            { id: 'exhausted', label: 'Used up', count: counts.exhausted },
            { id: 'expired', label: 'Expired', count: counts.expired },
            { id: 'revoked', label: 'Revoked', count: counts.revoked }
          ].map((tab) => (
            <a
              href={tab.id === 'all' ? '/admin/invites' : `/admin/invites?filter=${tab.id}`}
              class={filter === tab.id ? `${css.tab} ${css.tabActive}` : css.tab}
            >
              <span>{tab.label}</span>
              <span class={css.tabCount}>{tab.count}</span>
            </a>
          ))}
        </nav>
      </div>

      <section class={css.card}>
        <div class={`${css.listHead} ${css.inviteRowCols}`}>
          <span>Code</span>
          <span class={css.hideMd}>Role</span>
          <span class={css.hideMd}>Usage</span>
          <span class={css.hideMd}>Expires</span>
          <span>Status</span>
          <span />
        </div>
        <div class={css.list}>
          {invites.length === 0 ? (
            <div class={css.empty}>
              <Icon name='user-plus' size={22} />
              <div class={css.emptyTitle}>No invite codes here</div>
              <span class={css.hint}>Create an invite code to share onboarding links.</span>
            </div>
          ) : (
            invites.map((inv) => {
              const st = getStatus(inv)
              const pct = Math.min(100, Math.round((inv.uses / Math.max(1, inv.max_uses)) * 100))
              const registerPath = `/register?invite=${encodeURIComponent(inv.code)}`
              const isActive = st.label === 'Active'
              return (
                <div class={`${css.listRow} ${css.inviteRowCols}`}>
                  <div class={css.personMeta}>
                    <span class={css.mono}>{inv.code}</span>
                    <span class={css.personSub}>
                      {inv.email ? `Locked to ${inv.email}` : inv.note || 'Open invite'}
                    </span>
                  </div>
                  <span class={css.hideMd}>{inv.role}</span>
                  <div class={css.hideMd}>
                    <div class={css.mono}>{inv.uses} / {inv.max_uses}</div>
                    <div class={css.meter}>
                      <div class={css.meterFill} style={`width:${pct}%`} />
                    </div>
                  </div>
                  <span class={`${css.mono} ${css.hideMd}`}>
                    {inv.expires_at ? formatRelativeTime(inv.expires_at) : 'Never'}
                  </span>
                  <span class={st.cls}>{st.label}</span>
                  <div class={css.rowActions}>
                    <button
                      type='button'
                      class={css.subtleBtn}
                      data-copy={registerPath}
                      data-copy-mode='origin-path'
                      onclick={browser.copyValue}
                    >
                      Copy link
                    </button>
                    {isActive ? (
                      <Form action={revokeInviteAction}>
                        <input type='hidden' name='invite_id' value={inv.id} />
                        <button type='submit' class={`${css.dangerBtn} ${css.btnSm}`}>
                          Revoke
                        </button>
                      </Form>
                    ) : null}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      <dialog id='new-invite-dialog' class={css.dialog} onclick={browser.dismissDialog}>
        <div class={css.dialogHead}>
          <h2 class={css.dialogTitle}>Create invite code</h2>
          <button
            type='button'
            class={css.iconClose}
            data-dialog='new-invite-dialog'
            aria-label='Close dialog'
            onclick={browser.closeDialog}
          >
            <Icon name='x' size={15} />
          </button>
        </div>
        <Form action={createInviteAction}>
          <div class={css.dialogBody}>
            <div class={css.fieldGrid}>
              <div class={css.field}>
                <label class={css.label} htmlFor='inv-code'>Custom code (optional)</label>
                <input id='inv-code' name='code' type='text' placeholder='Auto-generated' class={css.input} />
              </div>
              <div class={css.field}>
                <label class={css.label} htmlFor='inv-role'>Assigned role</label>
                <select id='inv-role' name='role' class={css.select}>
                  {ROLE_OPTIONS.map((r) => (
                    <option value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>
            <div class={css.fieldGrid}>
              <div class={css.field}>
                <label class={css.label} htmlFor='inv-max'>Max uses</label>
                <input id='inv-max' name='max_uses' type='number' min={1} max={500} value='1' class={css.input} />
              </div>
              <div class={css.field}>
                <label class={css.label} htmlFor='inv-exp'>Expires in (days)</label>
                <input id='inv-exp' name='expires_days' type='number' min={0} max={3650} value='30' class={css.input} />
              </div>
            </div>
            <div class={css.field}>
              <label class={css.label} htmlFor='inv-email'>Restrict to email (optional)</label>
              <input id='inv-email' name='email' type='email' placeholder='guest@example.com' class={css.input} />
            </div>
            <div class={css.field}>
              <label class={css.label} htmlFor='inv-note'>Internal note</label>
              <input id='inv-note' name='note' type='text' placeholder='Workshop guests, founding editors...' class={css.input} />
            </div>
          </div>
          <div class={css.dialogFoot}>
            <button type='button' class={css.ghostBtn} data-dialog='new-invite-dialog' onclick={browser.closeDialog}>
              Cancel
            </button>
            <button type='submit' class={css.primaryBtn}>Create invite</button>
          </div>
        </Form>
      </dialog>
    </AdminLayout>
  )
}
