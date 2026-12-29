import { getContext } from '#context'
import { Form, Icon } from '#ui'
import { getSettingOptionsFromDb } from '../../../lib/workspace.ts'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import { createInviteAction, revokeInviteAction } from './api.ts'
import { classifyInvite, listInvites } from './data.ts'
import * as css from './style.css'

import type { InviteStatus } from './data.ts'

export const route = '/admin/invites'

const STATUS_META: Record<InviteStatus, { label: string; pill: string; fill: string }> = {
  active: { label: 'Open', pill: base.pillDone, fill: css.progressFillDone },
  exhausted: { label: 'Used up', pill: base.pill, fill: css.progressFill },
  expired: { label: 'Expired', pill: base.pillWarn, fill: css.progressFillWarn },
  revoked: { label: 'Revoked', pill: base.pillDel, fill: css.progressFillWarn }
}

export default async function AdminInvitesView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('status')?.trim() || 'all'
  const [{ invites, counts, now, config }, roleOptions] = await Promise.all([
    listInvites(filter),
    getSettingOptionsFromDb('default_role')
  ])

  const modeInfo = config.maintenance_mode
    ? { title: 'Maintenance mode', sub: 'New sign-ups are paused while maintenance is active.', pill: base.pillWarn, tile: base.iconTileWarn, icon: 'warning' }
    : !config.allow_registration
      ? { title: 'Sign-ups paused', sub: 'Registration is closed. Existing invite codes are saved for later.', pill: base.pillDel, tile: base.iconTileDel, icon: 'lock' }
      : config.require_invite_code
        ? { title: 'Invite-only registration', sub: 'Visitors must enter an open invite code to create an account.', pill: base.pillAccent, tile: base.iconTileAccent, icon: 'ticket' }
        : { title: 'Open registration', sub: 'Anyone can register. Invite codes still assign roles automatically.', pill: base.pillDone, tile: base.iconTileDone, icon: 'globe' }

  const tabs = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Open', count: counts.active },
    { key: 'exhausted', label: 'Used up', count: counts.exhausted },
    { key: 'expired', label: 'Expired', count: counts.expired },
    { key: 'revoked', label: 'Revoked', count: counts.revoked }
  ]

  return (
    <AdminLayout
      title='Invites'
      activePath='/admin/invites'
      admin={admin}
      actions={
        <button
          type='button'
          class={base.primaryBtn}
          data-dialog='dlg-new-invite'
          onclick={browser.openDialog}
        >
          <Icon name='plus' size={13} />
          <span>New invite</span>
        </button>
      }
    >
      <section class={css.modeBanner}>
        <span class={`${base.iconTile} ${modeInfo.tile}`}>
          <Icon name={modeInfo.icon} size={17} />
        </span>
        <div class={css.modeBody}>
          <div class={css.modeTitleRow}>
            <span class={css.modeTitle}>{modeInfo.title}</span>
            <span class={modeInfo.pill}>
              <span class={base.dot} />
              <span>{config.require_invite_code ? 'Code required' : config.allow_registration ? 'Optional' : 'Closed'}</span>
            </span>
          </div>
          <span class={css.modeSub}>{modeInfo.sub}</span>
        </div>
        <a href='/admin/settings/access' class={base.ghostBtn}>
          <Icon name='sliders-horizontal' size={13} />
          <span>Access settings</span>
        </a>
      </section>

      <div class={base.toolbar}>
        <nav class={base.segBar} aria-label='Filter invites'>
          {tabs.map((tab) => (
            <a
              href={tab.key === 'all' ? '/admin/invites' : `/admin/invites?status=${tab.key}`}
              class={filter === tab.key ? `${base.seg} ${base.segActive}` : base.seg}
            >
              <span>{tab.label}</span>
              <span class={base.segCount}>{tab.count}</span>
            </a>
          ))}
        </nav>
      </div>

      {invites.length === 0 ? (
        <div class={base.card}>
          <div class={base.empty}>
            <Icon name='ticket' size={24} />
            <span class={base.emptyTitle}>No invites in this view</span>
            <button
              type='button'
              class={base.primaryBtn}
              data-dialog='dlg-new-invite'
              onclick={browser.openDialog}
            >
              Create invite code
            </button>
          </div>
        </div>
      ) : (
        <section class={css.cardGrid}>
          {invites.map((inv) => {
            const status = classifyInvite(inv, now)
            const meta = STATUS_META[status]
            const pct = inv.max_uses > 0 ? Math.min(100, Math.round((inv.uses / inv.max_uses) * 100)) : 0
            const joinPath = `/register?invite=${encodeURIComponent(inv.code)}`
            return (
              <article class={status === 'active' ? css.inviteCard : `${css.inviteCard} ${css.inviteCardMuted}`}>
                <div class={css.inviteTop}>
                  <div class={css.codeBlock}>
                    <span class={css.codeValue}>{inv.code}</span>
                    <div class={css.tagRow}>
                      <span class={base.pill}>{inv.role}</span>
                      {inv.email ? (
                        <span class={base.pillAccent}>
                          <Icon name='envelope-simple' size={11} />
                          <span>Locked</span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span class={meta.pill}>
                    <span class={base.dot} />
                    <span>{meta.label}</span>
                  </span>
                </div>

                <div class={css.progressWrap}>
                  <div class={css.progressMeta}>
                    <span>Redemptions</span>
                    <span class={css.progressCount}>{`${inv.uses} / ${inv.max_uses}`}</span>
                  </div>
                  <div class={css.progressTrack} role='progressbar' aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div class={`${css.progressFill} ${meta.fill}`} style={`width: ${pct}%`} />
                  </div>
                </div>

                <div class={css.metaList}>
                  {inv.email ? (
                    <div class={css.metaLine}>
                      <Icon name='envelope-simple' size={13} />
                      <span>{inv.email}</span>
                    </div>
                  ) : null}
                  {inv.note ? (
                    <div class={css.metaLine}>
                      <Icon name='note' size={13} />
                      <span>{inv.note}</span>
                    </div>
                  ) : null}
                  <div class={css.metaLine}>
                    <Icon name='clock' size={13} />
                    <span>{inv.expires_at ? `Expires ${formatRelativeTime(inv.expires_at)}` : 'No expiry'}</span>
                  </div>
                </div>

                <div class={css.inviteFoot}>
                  <div class={css.footActions}>
                    <button
                      type='button'
                      class={base.ghostBtn}
                      data-copy={inv.code}
                      onclick={browser.copyValue}
                    >
                      Copy code
                    </button>
                    {status === 'active' ? (
                      <button
                        type='button'
                        class={base.subtleBtn}
                        data-copy={joinPath}
                        data-copy-mode='origin-path'
                        onclick={browser.copyValue}
                      >
                        Copy link
                      </button>
                    ) : null}
                  </div>
                  {status === 'active' ? (
                    <Form action={revokeInviteAction}>
                      <input type='hidden' name='invite_id' value={inv.id} />
                      <button type='submit' class={base.dangerBtn}>Revoke</button>
                    </Form>
                  ) : null}
                </div>
              </article>
            )
          })}
        </section>
      )}

      <dialog id='dlg-new-invite' class={base.dialog} onclick={browser.dismissDialog}>
        <div class={base.dialogHead}>
          <span class={`${base.iconTileSm} ${base.iconTileDone}`}>
            <Icon name='ticket' size={14} />
          </span>
          <h2 class={base.dialogTitle}>New invite code</h2>
          <button type='button' class={base.iconBtn} aria-label='Close' onclick={browser.closeDialog}>
            <Icon name='x' size={16} />
          </button>
        </div>
        <Form action={createInviteAction}>
          <div class={base.dialogBody}>
            <div class={base.fieldGrid}>
              <label class={base.field}>
                <span class={base.label}>Code (optional)</span>
                <input type='text' name='code' placeholder='Auto-generated' class={base.input} />
              </label>
              <label class={base.field}>
                <span class={base.label}>Assigned role</span>
                <div class={base.selectWrap}>
                  <select name='role' class={base.select}>
                    {roleOptions.map((role) => (
                      <option value={role} selected={role === config.default_role}>{role}</option>
                    ))}
                  </select>
                  <Icon name='caret-down' size={12} class={base.selectChevron} />
                </div>
              </label>
            </div>
            <div class={base.fieldGrid}>
              <label class={base.field}>
                <span class={base.label}>Max uses</span>
                <input type='number' name='max_uses' min={1} max={500} value='5' class={base.input} />
              </label>
              <label class={base.field}>
                <span class={base.label}>Expires in days</span>
                <input type='number' name='expires_days' min={1} max={3650} placeholder='Never' class={base.input} />
              </label>
            </div>
            <label class={base.field}>
              <span class={base.label}>Restrict to email (optional)</span>
              <input type='email' name='email' placeholder='Leave blank for anyone with code' class={base.input} />
            </label>
            <label class={base.field}>
              <span class={base.label}>Note</span>
              <input type='text' name='note' placeholder='e.g. Spring studio cohort' class={base.input} />
            </label>
          </div>
          <div class={base.dialogFoot}>
            <button type='button' class={base.ghostBtn} onclick={browser.closeDialog}>Cancel</button>
            <button type='submit' class={base.primaryBtn}>Create invite</button>
          </div>
        </Form>
      </dialog>
    </AdminLayout>
  )
}
