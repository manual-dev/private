import { Avatar, Form } from '#ui'
import { formatRelativeTime, formatTimestamp, ROLE_OPTIONS } from '../shared/audit.ts'
import { getCurrentSessionIdHash } from '../shared/auth.ts'
import * as browser from '../shared/browser.ts'
import * as base from '../shared/layout.css'
import {
  deleteMemberAction,
  resetMemberPasswordAction,
  revokeSingleMemberSessionAction,
  signOutMemberSessionsAction,
  toggleMemberAdminAction,
  toggleMemberStatusAction,
  updateMemberAction
} from './api.ts'
import * as css from './style.css'

import type { AuthUser } from '../../../lib/auth.ts'
import type { AuditEntry } from '../shared/audit.ts'
import type { MemberRow } from './data.ts'

export function MemberDetail({
  member,
  sessions,
  history,
  admin,
  minPasswordLength
}: {
  member: MemberRow
  sessions: Array<{ id: string; created_at: number; expires_at: number }>
  history: AuditEntry[]
  admin: AuthUser
  minPasswordLength: number
}) {
  const isSelf = member.id === admin.id
  const currentSessionHash = getCurrentSessionIdHash()

  return (
    <>
      <header class={css.detailHeader}>
        <Avatar src={member.avatar} alt={member.name} size={56} class={base.avatar} />
        <div class={css.detailMeta}>
          <h1 class={css.detailName}>{member.name}</h1>
          <div class={css.detailSub}>
            {member.handle} · {member.email}
          </div>
          <div class={css.detailFacts}>
            <span class={member.status === 'active' ? base.statusOk : base.statusDanger}>
              <span class={base.dot} aria-hidden='true' />
              {member.status === 'active' ? 'Active' : 'Suspended'}
            </span>
            <span>{member.is_admin === 1 ? 'Administrator' : member.role}</span>
            <span>Joined {member.joined}</span>
            <span>Last seen {formatRelativeTime(member.last_seen_at)}</span>
            {isSelf ? <span>You</span> : null}
          </div>
        </div>
      </header>

      <section class={base.section}>
        <header class={base.sectionHead}>
          <h2 class={base.sectionTitle}>Profile & role</h2>
        </header>
        <Form action={updateMemberAction} class={base.form}>
          <input type='hidden' name='user_id' value={member.id} />
          <div class={base.fieldGrid}>
            <div class={base.field}>
              <label class={base.label} htmlFor='m-name'>Display name</label>
              <input id='m-name' name='name' type='text' required value={member.name} class={base.input} />
            </div>
            <div class={base.field}>
              <label class={base.label} htmlFor='m-role'>Role</label>
              <select id='m-role' name='role' class={base.select}>
                {ROLE_OPTIONS.map((role) => (
                  <option value={role} selected={member.role === role}>{role}</option>
                ))}
              </select>
            </div>
          </div>
          <div class={base.fieldGrid}>
            <div class={base.field}>
              <label class={base.label} htmlFor='m-location'>Location</label>
              <input id='m-location' name='location' type='text' value={member.location} placeholder='City or region' class={base.input} />
            </div>
            <div class={base.field}>
              <span class={base.label}>Timezone</span>
              <span class={`${base.hint}`}>{member.tz}</span>
            </div>
          </div>
          <label class={base.checkboxRow}>
            <input type='checkbox' name='verified' class={base.checkbox} checked={member.verified === 1} />
            <span>Show verified member mark</span>
          </label>
          <div class={css.saveRow}>
            <button type='submit' class={base.primaryBtn}>Save profile</button>
          </div>
        </Form>
      </section>

      <section class={base.section}>
        <header class={base.sectionHead}>
          <h2 class={base.sectionTitle}>Access & security</h2>
        </header>
        <div>
          <div class={css.controlRow}>
            <div class={css.controlCopy}>
              <span class={css.controlTitle}>Administrator access</span>
              <span class={css.controlDesc}>
                {member.is_admin === 1
                  ? 'Can view and manage workspace settings, members, invites, and sessions.'
                  : 'Grant full access to the Admin console.'}
              </span>
            </div>
            <Form action={toggleMemberAdminAction}>
              <input type='hidden' name='user_id' value={member.id} />
              <button
                type='submit'
                class={base.ghostBtn}
                disabled={isSelf && member.is_admin === 1}
              >
                {member.is_admin === 1 ? 'Remove admin' : 'Make admin'}
              </button>
            </Form>
          </div>

          <div class={css.controlRow}>
            <div class={css.controlCopy}>
              <span class={css.controlTitle}>Account status</span>
              <span class={css.controlDesc}>
                {member.status === 'suspended'
                  ? 'Suspended members cannot sign in until reactivated.'
                  : 'Suspending immediately signs out all active sessions.'}
              </span>
            </div>
            <Form action={toggleMemberStatusAction}>
              <input type='hidden' name='user_id' value={member.id} />
              <button type='submit' class={base.ghostBtn} disabled={isSelf}>
                {member.status === 'suspended' ? 'Reactivate' : 'Suspend'}
              </button>
            </Form>
          </div>

          <div class={css.controlRow}>
            <div class={css.controlCopy}>
              <span class={css.controlTitle}>Set a new password</span>
              <span class={css.controlDesc}>
                Minimum {minPasswordLength} characters. Other members will be signed out automatically.
              </span>
            </div>
          </div>
          <Form action={resetMemberPasswordAction} class={css.passwordForm}>
            <input type='hidden' name='user_id' value={member.id} />
            <input
              type='password'
              name='new_password'
              required
              minLength={minPasswordLength}
              autoComplete='new-password'
              placeholder='New temporary password'
              class={base.input}
            />
            <button type='submit' class={base.ghostBtn}>Update password</button>
          </Form>
        </div>
      </section>

      <section class={base.section}>
        <header class={base.sectionHead}>
          <h2 class={base.sectionTitle}>Active sessions ({sessions.length})</h2>
          {sessions.length > 0 ? (
            <Form action={signOutMemberSessionsAction}>
              <input type='hidden' name='user_id' value={member.id} />
              <button type='submit' class={base.textBtn}>Sign out all</button>
            </Form>
          ) : null}
        </header>
        {sessions.length === 0 ? (
          <p class={base.hint}>No active signed-in devices right now.</p>
        ) : (
          <div class={base.ledger}>
            {sessions.map((s) => {
              const isCurrent = currentSessionHash !== null && s.id === currentSessionHash
              return (
                <div class={`${base.ledgerRow} ${css.sessionCols}`}>
                  <span class={base.muted}>
                    {isCurrent ? 'Current session' : 'Signed-in session'}
                  </span>
                  <span class={base.mono}>Started {formatRelativeTime(s.created_at)}</span>
                  <span class={base.mono}>Expires {formatRelativeTime(s.expires_at)}</span>
                  <div class={base.rowActions}>
                    {isCurrent ? (
                      <span class={base.statusOk}>
                        <span class={base.dot} aria-hidden='true' />
                        This device
                      </span>
                    ) : (
                      <Form action={revokeSingleMemberSessionAction}>
                        <input type='hidden' name='user_id' value={member.id} />
                        <input type='hidden' name='session_id' value={s.id} />
                        <button type='submit' class={base.textBtn}>Sign out</button>
                      </Form>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {history.length > 0 ? (
        <section class={base.section}>
          <header class={base.sectionHead}>
            <h2 class={base.sectionTitle}>Recent changes</h2>
          </header>
          <div class={base.ledger}>
            {history.map((entry) => (
              <div class={`${base.ledgerRow} ${css.historyCols}`}>
                <span>{entry.summary}</span>
                <span class={base.mono}>{formatTimestamp(entry.created_at)}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {!isSelf ? (
        <details class={css.dangerDetails}>
          <summary class={css.dangerSummary}>Delete account…</summary>
          <Form action={deleteMemberAction} class={css.dangerBody}>
            <input type='hidden' name='user_id' value={member.id} />
            <span class={base.hint}>
              This permanently removes {member.name} ({member.handle}) and cannot be undone.
              Type <strong class={base.mono}>{member.handle}</strong> to confirm.
            </span>
            <input
              type='text'
              name='confirm_handle'
              placeholder={member.handle}
              class={base.input}
              data-confirm-match={member.handle}
              data-confirm-target='btn-delete-member'
              oninput={browser.toggleDeleteConfirm}
              autocomplete='off'
            />
            <div>
              <button
                id='btn-delete-member'
                type='submit'
                class={base.dangerBtn}
                disabled
              >
                Permanently delete account
              </button>
            </div>
          </Form>
        </details>
      ) : null}
    </>
  )
}
