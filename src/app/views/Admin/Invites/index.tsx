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
  ProgressBar,
  Select
} from '#sense'
import { Icon } from '#ui'
import { getSettingOptionsFromDb } from '../../../lib/workspace.ts'
import { formatRelativeTime } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import * as sharedBrowser from '../shared/browser.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as api from './api.ts'
import * as css from './style.css'

import type { InviteStatus } from './api.ts'

export const route = '/admin/invites'

function inviteStatusLabel(status: InviteStatus): string {
  if (status === 'active') {
    return 'Open'
  }
  if (status === 'exhausted') {
    return 'Used up'
  }
  if (status === 'expired') {
    return 'Expired'
  }
  return 'Revoked'
}

function registrationStrip(config: {
  maintenance_mode: boolean
  allow_registration: boolean
  require_invite_code: boolean
}): { tone: 'warn' | 'del' | 'accent' | 'done'; text: string } {
  if (config.maintenance_mode) {
    return {
      tone: 'warn',
      text: 'Maintenance mode is active — sign-ups are paused.'
    }
  }
  if (!config.allow_registration) {
    return {
      tone: 'del',
      text: 'Sign-ups are paused. Codes are kept ready for when registration reopens.'
    }
  }
  if (config.require_invite_code) {
    return {
      tone: 'accent',
      text: 'Invite-only: visitors must enter an open code to create an account.'
    }
  }
  return {
    tone: 'done',
    text: 'Open registration: invite codes are optional and assign the specified role.'
  }
}

export default async function AdminInvitesView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('status')?.trim() || 'all'
  const [{ invites, counts, now, config }, roleOptions] =
    await Promise.all([
      api.listInvites(filter),
      getSettingOptionsFromDb('default_role')
    ])

  const strip = registrationStrip(config)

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
          primary
          sm
          leading={
            <Icon
              name='plus'
              size={13}
            />
          }
          data-dialog='dlg-new-invite'
          onclick={sharedBrowser.openDialog}
        >
          New invite
        </Button>
      }
    >
      <div class={css.statusStrip}>
        <span
          class={css.dot}
          data-tone={strip.tone}
        />
        <span>{strip.text}</span>
        <a
          href='/admin/settings/access'
          class={css.stripLink}
        >
          Access settings
        </a>
      </div>

      <nav
        class={css.tabBar}
        aria-label='Filter invites'
      >
        {tabs.map((tab) => (
          <a
            href={
              tab.key === 'all'
                ? '/admin/invites'
                : `/admin/invites?status=${tab.key}`
            }
            class={css.tab}
            data-active={filter === tab.key ? 'true' : undefined}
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
              primary
              sm
              data-dialog='dlg-new-invite'
              onclick={sharedBrowser.openDialog}
            >
              Create invite code
            </Button>
          }
        />
      ) : (
        <div class={css.ledger}>
          {invites.map((inv) => {
            const status = api.classifyInvite(inv, now)
            const pct =
              inv.max_uses > 0
                ? Math.min(
                    100,
                    Math.round((inv.uses / inv.max_uses) * 100)
                  )
                : 0
            const joinPath = `/register?invite=${encodeURIComponent(inv.code)}`
            const metaParts = [
              inv.email ? `Locked to ${inv.email}` : '',
              inv.note || '',
              inv.expires_at
                ? `Expires ${formatRelativeTime(inv.expires_at)}`
                : 'No expiry'
            ].filter(Boolean)

            return (
              <div
                class={css.row}
                data-muted={status !== 'active' ? 'true' : undefined}
              >
                <div class={css.codeCol}>
                  <div class={css.codeLine}>
                    <span class={css.codeValue}>{inv.code}</span>
                    <span class={css.roleText}>{inv.role}</span>
                  </div>
                  <span class={css.metaText}>
                    {metaParts.join(' · ')}
                  </span>
                </div>

                <div class={css.usageCol}>
                  <div class={css.usageMeta}>
                    <span>{`${inv.uses} of ${inv.max_uses}`}</span>
                    <span>{`${pct}%`}</span>
                  </div>
                  <ProgressBar
                    value={pct}
                    max={100}
                    done={status === 'active'}
                    warn={
                      status === 'expired' || status === 'revoked'
                    }
                  />
                </div>

                <span class={css.statusCol}>
                  <span
                    class={css.dot}
                    data-status={status}
                  />
                  <span>{inviteStatusLabel(status)}</span>
                </span>

                <div class={css.actions}>
                  <Button
                    subtle
                    sm
                    data-copy={inv.code}
                    onclick={sharedBrowser.copyValue}
                  >
                    Copy
                  </Button>
                  {status === 'active' ? (
                    <>
                      <Button
                        subtle
                        sm
                        data-copy={joinPath}
                        data-copy-mode='origin-path'
                        onclick={sharedBrowser.copyValue}
                      >
                        Link
                      </Button>
                      <Form action={api.revokeInviteAction}>
                        <input
                          type='hidden'
                          name='invite_id'
                          value={inv.id}
                        />
                        <Button
                          type='submit'
                          danger
                          sm
                        >
                          Revoke
                        </Button>
                      </Form>
                    </>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Dialog
        id='dlg-new-invite'
        labelledBy='dlg-new-invite-title'
        md
      >
        <DialogHeader
          titleId='dlg-new-invite-title'
          title='New invite code'
        />
        <Form action={api.createInviteAction}>
          <DialogBody>
            <div class={css.fieldRow}>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='inv-code'
                >
                  Code (optional)
                </label>
                <Input
                  id='inv-code'
                  name='code'
                  placeholder='Auto-generated'
                />
              </div>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='inv-role'
                >
                  Assigned role
                </label>
                <Select
                  id='inv-role'
                  name='role'
                  value={config.default_role}
                  options={roleOptions.map((role) => ({
                    value: role,
                    label: role
                  }))}
                />
              </div>
            </div>
            <div class={css.fieldRow}>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='inv-max'
                >
                  Max uses
                </label>
                <NumberInput
                  id='inv-max'
                  name='max_uses'
                  min={1}
                  max={500}
                  value={5}
                />
              </div>
              <div class={css.field}>
                <label
                  class={css.fieldLabel}
                  for='inv-exp'
                >
                  Expires in days
                </label>
                <NumberInput
                  id='inv-exp'
                  name='expires_days'
                  min={1}
                  max={3650}
                  placeholder='Never'
                />
              </div>
            </div>
            <div class={css.field}>
              <label
                class={css.fieldLabel}
                for='inv-email'
              >
                Restrict to email (optional)
              </label>
              <Input
                id='inv-email'
                type='email'
                name='email'
                placeholder='Leave blank for anyone with code'
              />
            </div>
            <div class={css.field}>
              <label
                class={css.fieldLabel}
                for='inv-note'
              >
                Note
              </label>
              <Input
                id='inv-note'
                name='note'
                placeholder='e.g. Spring studio cohort'
              />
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
              Create invite
            </Button>
          </DialogFooter>
        </Form>
      </Dialog>
    </AdminLayout>
  )
}
