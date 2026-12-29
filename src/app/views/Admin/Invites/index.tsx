import { getContext } from '#context'
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  EmptyState,
  Form,
  Input,
  NumberInput,
  Select
} from '#sense'
import { Icon } from '#ui'
import { getSettingOptionsFromDb } from '../../../lib/workspace.ts'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import { createInviteAction, revokeInviteAction } from './api.ts'
import { classifyInvite, listInvites } from './data.ts'
import * as css from './style.css'

import type { InviteStatus } from './data.ts'

export const route = '/admin/invites'

const STATUS_META: Record<InviteStatus, { label: string; dot: string; fill: string }> = {
  active: { label: 'Open', dot: css.dotDone, fill: css.fillDone },
  exhausted: { label: 'Used up', dot: css.dotMuted, fill: css.fill },
  expired: { label: 'Expired', dot: css.dotWarn, fill: css.fillWarn },
  revoked: { label: 'Revoked', dot: css.dotDel, fill: css.fillWarn }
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

  const strip = config.maintenance_mode
    ? { dot: css.dotWarn, text: 'Maintenance mode is active — sign-ups are paused.' }
    : !config.allow_registration
      ? { dot: css.dotDel, text: 'Sign-ups are paused. Codes are kept ready for when registration reopens.' }
      : config.require_invite_code
        ? { dot: css.dotAccent, text: 'Invite-only: visitors must enter an open code to create an account.' }
        : { dot: css.dotDone, text: 'Open registration: invite codes are optional and assign the specified role.' }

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
        <Button
          variant='primary'
          size='sm'
          leading={<Icon name='plus' size={13} />}
          data-dialog='dlg-new-invite'
          onclick={browser.openDialog}
        >
          New invite
        </Button>
      }
    >
      <div class={css.statusStrip}>
        <span class={strip.dot} />
        <span>{strip.text}</span>
        <a href='/admin/settings/access' class={css.stripLink}>Access settings</a>
      </div>

      <nav class={css.tabBar} aria-label='Filter invites'>
        {tabs.map((tab) => (
          <a
            href={tab.key === 'all' ? '/admin/invites' : `/admin/invites?status=${tab.key}`}
            class={filter === tab.key ? `${css.tab} ${css.tabActive}` : css.tab}
          >
            <span>{tab.label}</span>
            <span class={css.tabCount}>{tab.count}</span>
          </a>
        ))}
      </nav>

      {invites.length === 0 ? (
        <EmptyState
          title='No invites in this view'
          action={
            <Button
              variant='primary'
              size='sm'
              data-dialog='dlg-new-invite'
              onclick={browser.openDialog}
            >
              Create invite code
            </Button>
          }
        />
      ) : (
        <div class={css.ledger}>
          {invites.map((inv) => {
            const status = classifyInvite(inv, now)
            const meta = STATUS_META[status]
            const pct = inv.max_uses > 0 ? Math.min(100, Math.round((inv.uses / inv.max_uses) * 100)) : 0
            const joinPath = `/register?invite=${encodeURIComponent(inv.code)}`
            const metaParts = [
              inv.email ? `Locked to ${inv.email}` : '',
              inv.note || '',
              inv.expires_at ? `Expires ${formatRelativeTime(inv.expires_at)}` : 'No expiry'
            ].filter(Boolean)

            return (
              <div class={status === 'active' ? css.row : `${css.row} ${css.rowMuted}`}>
                <div class={css.codeCol}>
                  <div class={css.codeLine}>
                    <span class={css.codeValue}>{inv.code}</span>
                    <span class={css.roleText}>{inv.role}</span>
                  </div>
                  <span class={css.metaText}>{metaParts.join(' · ')}</span>
                </div>

                <div class={css.usageCol}>
                  <div class={css.usageMeta}>
                    <span>{`${inv.uses} of ${inv.max_uses}`}</span>
                    <span>{`${pct}%`}</span>
                  </div>
                  <div class={css.track} role='progressbar' aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div class={`${css.fill} ${meta.fill}`} style={`width: ${pct}%`} />
                  </div>
                </div>

                <span class={css.statusCol}>
                  <span class={meta.dot} />
                  <span>{meta.label}</span>
                </span>

                <div class={css.actions}>
                  <Button
                    variant='subtle'
                    size='sm'
                    data-copy={inv.code}
                    onclick={browser.copyValue}
                  >
                    Copy
                  </Button>
                  {status === 'active' ? (
                    <>
                      <Button
                        variant='subtle'
                        size='sm'
                        data-copy={joinPath}
                        data-copy-mode='origin-path'
                        onclick={browser.copyValue}
                      >
                        Link
                      </Button>
                      <Form action={revokeInviteAction}>
                        <input type='hidden' name='invite_id' value={inv.id} />
                        <Button type='submit' variant='danger' size='sm'>Revoke</Button>
                      </Form>
                    </>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Dialog id='dlg-new-invite' labelledBy='dlg-new-invite-title' size='md'>
        <DialogHeader titleId='dlg-new-invite-title' title='New invite code' />
        <Form action={createInviteAction}>
          <DialogBody>
            <div class={css.fieldRow}>
              <div class={css.field}>
                <label class={css.fieldLabel} for='inv-code'>Code (optional)</label>
                <Input id='inv-code' name='code' placeholder='Auto-generated' />
              </div>
              <div class={css.field}>
                <label class={css.fieldLabel} for='inv-role'>Assigned role</label>
                <Select
                  id='inv-role'
                  name='role'
                  value={config.default_role}
                  options={roleOptions.map((role) => ({ value: role, label: role }))}
                />
              </div>
            </div>
            <div class={css.fieldRow}>
              <div class={css.field}>
                <label class={css.fieldLabel} for='inv-max'>Max uses</label>
                <NumberInput id='inv-max' name='max_uses' min={1} max={500} value={5} />
              </div>
              <div class={css.field}>
                <label class={css.fieldLabel} for='inv-exp'>Expires in days</label>
                <NumberInput id='inv-exp' name='expires_days' min={1} max={3650} placeholder='Never' />
              </div>
            </div>
            <div class={css.field}>
              <label class={css.fieldLabel} for='inv-email'>Restrict to email (optional)</label>
              <Input id='inv-email' type='email' name='email' placeholder='Leave blank for anyone with code' />
            </div>
            <div class={css.field}>
              <label class={css.fieldLabel} for='inv-note'>Note</label>
              <Input id='inv-note' name='note' placeholder='e.g. Spring studio cohort' />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant='ghost' onclick={browser.closeDialog}>Cancel</Button>
            <Button type='submit' variant='primary'>Create invite</Button>
          </DialogFooter>
        </Form>
      </Dialog>
    </AdminLayout>
  )
}
