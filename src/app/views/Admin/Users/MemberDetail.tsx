import { Form, Icon } from '#ui'
import { formatRelativeTime, formatTimestamp } from '../shared/audit.ts'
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

export function MemberDetailView({
  member,
  sessions,
  history,
  currentAdmin,
  currentSessionHash,
  minPasswordLength,
  roleOptions
}: {
  member: MemberRow
  sessions: Array<{ id: string; created_at: number; expires_at: number }>
  history: AuditEntry[]
  currentAdmin: AuthUser
  currentSessionHash: string | null
  minPasswordLength: number
  roleOptions: string[]
}) {
  const isSelf = member.id === currentAdmin.id
  const isSuspended = member.status === 'suspended'
  const options = roleOptions.includes(member.role) ? roleOptions : [member.role, ...roleOptions]

  return (
    <>
      <header class={css.profileHead}>
        <img src={member.avatar} alt='' width={56} height={56} class={base.avatar} />

        <div class={css.headInfo}>
          <div class={css.headNameRow}>
            <h1 class={css.headName}>{member.name}</h1>
            {member.verified === 1 ? (
              <Icon name='seal-check' size={15} class={css.verifiedIcon} />
            ) : null}
          </div>
          <span class={css.headSub}>{`${member.handle} · ${member.email}`}</span>
          <div class={css.headMeta}>
            <span class={css.headStatus}>
              <span class={isSuspended ? css.dotWarn : css.dotDone} />
              <span>{isSuspended ? 'Suspended' : 'Active'}</span>
            </span>
            {member.is_admin === 1 ? (
              <span class={css.adminTag}>Admin</span>
            ) : (
              <span>{member.role}</span>
            )}
            <span>{`Joined ${member.joined} · Last seen ${formatRelativeTime(member.last_seen_at)}`}</span>
          </div>
        </div>

        <div class={css.headActions}>
          <Form action={toggleMemberAdminAction}>
            <input type='hidden' name='user_id' value={member.id} />
            <button
              type='submit'
              class={base.ghostBtn}
              disabled={isSelf && member.is_admin === 1}
              title={isSelf && member.is_admin === 1 ? 'You cannot remove your own admin access' : undefined}
            >
              {member.is_admin === 1 ? 'Remove admin' : 'Make admin'}
            </button>
          </Form>

          <Form action={toggleMemberStatusAction}>
            <input type='hidden' name='user_id' value={member.id} />
            <button
              type='submit'
              class={isSuspended ? base.primaryBtn : base.dangerBtn}
              disabled={isSelf && !isSuspended}
              title={isSelf ? 'You cannot suspend your own account' : undefined}
            >
              {isSuspended ? 'Reactivate' : 'Suspend'}
            </button>
          </Form>
        </div>
      </header>

      <div class={css.detailLayout}>
        <div class={css.detailCol}>
          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Profile & role</h2>
            </div>
            <Form action={updateMemberAction} class={base.form}>
              <input type='hidden' name='user_id' value={member.id} />
              <div class={base.fieldGrid}>
                <label class={base.field}>
                  <span class={base.label}>Display name</span>
                  <input type='text' name='name' required value={member.name} class={base.input} />
                </label>
                <label class={base.field}>
                  <span class={base.label}>Role</span>
                  <div class={base.selectWrap}>
                    <select name='role' class={base.select}>
                      {options.map((role) => (
                        <option value={role} selected={member.role === role}>{role}</option>
                      ))}
                    </select>
                    <Icon name='caret-down' size={12} class={base.selectChevron} />
                  </div>
                </label>
              </div>
              <div class={base.fieldGrid}>
                <label class={base.field}>
                  <span class={base.label}>Location</span>
                  <input type='text' name='location' value={member.location || ''} placeholder='Optional' class={base.input} />
                </label>
                <label class={base.field}>
                  <span class={base.label}>Timezone</span>
                  <input type='text' value={member.tz || 'UTC'} disabled class={base.input} />
                </label>
              </div>
              <div class={css.formFoot}>
                <label class={base.switchLabel}>
                  <input
                    type='checkbox'
                    name='verified'
                    value='true'
                    checked={member.verified === 1}
                    class={base.switch}
                  />
                  <span>Verified badge</span>
                </label>
                <button type='submit' class={base.primaryBtn}>Save profile</button>
              </div>
            </Form>
          </section>

          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Active sessions</h2>
              {sessions.length > 0 ? (
                <Form action={signOutMemberSessionsAction}>
                  <input type='hidden' name='user_id' value={member.id} />
                  <button type='submit' class={base.subtleBtn}>Sign out all</button>
                </Form>
              ) : null}
            </div>
            {sessions.length === 0 ? (
              <div class={css.emptyLine}>No active sessions.</div>
            ) : (
              <div class={css.sessionList}>
                {sessions.map((s) => {
                  const isCurrent = currentSessionHash !== null && s.id === currentSessionHash
                  return (
                    <div class={css.sessionRow}>
                      <div class={css.sessionMeta}>
                        <span class={css.sessionTitle}>
                          {isCurrent ? 'This device' : 'Signed-in session'}
                        </span>
                        <span class={css.sessionSub}>
                          {`Started ${formatTimestamp(s.created_at)} · Expires ${formatRelativeTime(s.expires_at)}`}
                        </span>
                      </div>
                      {isCurrent ? (
                        <span class={css.currentTag}>
                          <span class={css.dotAccent} />
                          <span>Current</span>
                        </span>
                      ) : (
                        <Form action={revokeSingleMemberSessionAction}>
                          <input type='hidden' name='user_id' value={member.id} />
                          <input type='hidden' name='session_id' value={s.id} />
                          <button type='submit' class={base.subtleBtn}>Sign out</button>
                        </Form>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        <div class={css.detailCol}>
          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Reset password</h2>
            </div>
            <Form action={resetMemberPasswordAction} class={base.form}>
              <input type='hidden' name='user_id' value={member.id} />
              <label class={base.field}>
                <span class={base.label}>New password</span>
                <input
                  type='password'
                  name='new_password'
                  required
                  minlength={minPasswordLength}
                  placeholder={`At least ${minPasswordLength} characters`}
                  class={base.input}
                />
              </label>
              <span class={base.hint}>
                {isSelf
                  ? 'Your current session stays signed in.'
                  : 'Existing sessions for this member will be signed out.'}
              </span>
              <div>
                <button type='submit' class={base.ghostBtn}>Update password</button>
              </div>
            </Form>
          </section>

          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>History</h2>
            </div>
            {history.length === 0 ? (
              <div class={css.emptyLine}>No recorded changes yet.</div>
            ) : (
              <div class={css.timeline}>
                {history.map((item) => (
                  <div class={css.timelineRow}>
                    <span class={item.category === 'security' ? `${css.timelineDot} ${css.timelineDotWarn}` : css.timelineDot} />
                    <div class={css.timelineBody}>
                      <span class={css.timelineSummary}>{item.summary}</span>
                      <span class={css.timelineMeta}>{item.actor_name}</span>
                    </div>
                    <span class={css.timelineTime}>{formatRelativeTime(item.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {!isSelf ? (
        <details class={css.dangerDisclosure}>
          <summary class={css.dangerSummary}>
            <Icon name='caret-right' size={12} />
            <span>Delete member permanently</span>
          </summary>
          <div class={css.dangerBody}>
            <span class={base.hint}>
              {`Removes ${member.name}'s account and sessions permanently. Type ${member.handle} to unlock deletion.`}
            </span>
            <Form action={deleteMemberAction}>
              <input type='hidden' name='user_id' value={member.id} />
              <div class={css.dangerRow}>
                <label class={base.field}>
                  <span class={base.label}>{`Confirm ${member.handle}`}</span>
                  <input
                    type='text'
                    name='confirm_handle'
                    required
                    placeholder={member.handle}
                    class={base.input}
                    data-confirm-match={member.handle}
                    data-confirm-target='btn-delete-member'
                    oninput={browser.toggleDeleteConfirm}
                  />
                </label>
                <button
                  id='btn-delete-member'
                  type='submit'
                  class={base.dangerBtn}
                  disabled
                >
                  Delete
                </button>
              </div>
            </Form>
          </div>
        </details>
      ) : null}
    </>
  )
}
