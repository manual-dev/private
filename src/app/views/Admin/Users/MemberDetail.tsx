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
      <section class={css.profileHero}>
        <img src={member.avatar} alt='' width={72} height={72} class={base.avatar} />

        <div class={css.heroInfo}>
          <div class={css.heroNameRow}>
            <h1 class={css.heroName}>{member.name}</h1>
            {member.verified === 1 ? (
              <span class={base.pillAccent} title='Verified member'>
                <Icon name='seal-check' size={12} />
                <span>Verified</span>
              </span>
            ) : null}
          </div>
          <span class={css.heroHandle}>{`${member.handle} · ${member.email}`}</span>
          <div class={css.heroChips}>
            <span class={isSuspended ? base.pillWarn : base.pillDone}>
              <span class={base.dot} />
              <span>{isSuspended ? 'Suspended' : 'Active'}</span>
            </span>
            {member.is_admin === 1 ? (
              <span class={base.pillAccent}>
                <Icon name='shield-check' size={11} />
                <span>Admin</span>
              </span>
            ) : (
              <span class={base.pill}>{member.role}</span>
            )}
            <span class={base.muted}>
              {`Joined ${member.joined} · Last seen ${formatRelativeTime(member.last_seen_at)}`}
            </span>
          </div>
        </div>

        <div class={css.heroActions}>
          <Form action={toggleMemberAdminAction}>
            <input type='hidden' name='user_id' value={member.id} />
            <button
              type='submit'
              class={base.ghostBtn}
              disabled={isSelf && member.is_admin === 1}
              title={isSelf && member.is_admin === 1 ? 'You cannot remove your own admin access' : undefined}
            >
              <Icon name='shield-check' size={13} />
              <span>{member.is_admin === 1 ? 'Remove admin' : 'Make admin'}</span>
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
              <Icon name={isSuspended ? 'arrow-counter-clockwise' : 'prohibit'} size={13} />
              <span>{isSuspended ? 'Reactivate' : 'Suspend'}</span>
            </button>
          </Form>
        </div>
      </section>

      <section class={css.detailGrid}>
        <div class={base.card}>
          <div class={base.cardHead}>
            <span class={`${base.iconTileSm} ${base.iconTileAccent}`}>
              <Icon name='user-circle' size={14} />
            </span>
            <div class={base.cardHeadText}>
              <h2 class={base.cardTitle}>Profile & role</h2>
              <span class={base.cardSub}>Member identity and workspace role</span>
            </div>
          </div>
          <div class={base.cardBody}>
            <Form action={updateMemberAction} class={base.form}>
              <input type='hidden' name='user_id' value={member.id} />
              <div class={base.fieldGrid}>
                <label class={base.field}>
                  <span class={base.label}>Display name</span>
                  <input type='text' name='name' required value={member.name} class={base.input} />
                </label>
                <label class={base.field}>
                  <span class={base.label}>Role</span>
                  <select name='role' class={base.select}>
                    {options.map((role) => (
                      <option value={role} selected={member.role === role}>{role}</option>
                    ))}
                  </select>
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
          </div>
        </div>

        <div class={base.card}>
          <div class={base.cardHead}>
            <span class={`${base.iconTileSm} ${base.iconTileWarn}`}>
              <Icon name='key' size={14} />
            </span>
            <div class={base.cardHeadText}>
              <h2 class={base.cardTitle}>Security</h2>
              <span class={base.cardSub}>Reset password and manage access</span>
            </div>
          </div>
          <div class={base.cardBody}>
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
                  ? 'Your current session will remain signed in.'
                  : 'Existing sessions for this member will be signed out.'}
              </span>
              <div>
                <button type='submit' class={base.ghostBtn}>
                  <Icon name='key' size={13} />
                  <span>Update password</span>
                </button>
              </div>
            </Form>
          </div>
        </div>
      </section>

      <div class={base.card}>
        <div class={base.cardHead}>
          <span class={`${base.iconTileSm} ${base.iconTile}`}>
            <Icon name='devices' size={14} />
          </span>
          <div class={base.cardHeadText}>
            <h2 class={base.cardTitle}>Active sessions</h2>
            <span class={base.cardSub}>{`${sessions.length} signed-in device${sessions.length === 1 ? '' : 's'}`}</span>
          </div>
          {sessions.length > 0 ? (
            <Form action={signOutMemberSessionsAction}>
              <input type='hidden' name='user_id' value={member.id} />
              <button type='submit' class={base.subtleBtn}>Sign out all</button>
            </Form>
          ) : null}
        </div>
        {sessions.length === 0 ? (
          <div class={base.empty}>
            <Icon name='devices' size={20} />
            <span class={base.emptyTitle}>No active sessions</span>
          </div>
        ) : (
          <div class={css.sessionList}>
            {sessions.map((s) => {
              const isCurrent = currentSessionHash !== null && s.id === currentSessionHash
              return (
                <div class={css.sessionRow}>
                  <span class={`${base.iconTileSm} ${isCurrent ? base.iconTileAccent : base.iconTile}`}>
                    <Icon name={isCurrent ? 'laptop' : 'lock'} size={13} />
                  </span>
                  <div class={css.sessionMeta}>
                    <span class={css.sessionTitle}>
                      {isCurrent ? 'This device (current session)' : 'Signed-in session'}
                    </span>
                    <span class={css.sessionSub}>
                      {`Started ${formatTimestamp(s.created_at)} · Expires ${formatRelativeTime(s.expires_at)}`}
                    </span>
                  </div>
                  {isCurrent ? (
                    <span class={base.pillAccent}>Current</span>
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
      </div>

      <div class={base.card}>
        <div class={base.cardHead}>
          <span class={`${base.iconTileSm} ${base.iconTile}`}>
            <Icon name='clock-counter-clockwise' size={14} />
          </span>
          <div class={base.cardHeadText}>
            <h2 class={base.cardTitle}>Activity history</h2>
            <span class={base.cardSub}>Admin actions affecting this member</span>
          </div>
        </div>
        {history.length === 0 ? (
          <div class={base.empty}>
            <Icon name='clock-counter-clockwise' size={20} />
            <span class={base.emptyTitle}>No recorded changes yet</span>
          </div>
        ) : (
          <div class={css.timeline}>
            {history.map((item) => (
              <div class={css.timelineRow}>
                <span class={`${base.iconTileSm} ${item.category === 'security' ? base.iconTileWarn : base.iconTileAccent}`}>
                  <Icon name={item.category === 'security' ? 'shield-warning' : 'note-pencil'} size={12} />
                </span>
                <div class={css.timelineBody}>
                  <span class={css.timelineSummary}>{item.summary}</span>
                  <span class={css.timelineMeta}>{`By ${item.actor_name}`}</span>
                </div>
                <span class={css.timelineTime}>{formatRelativeTime(item.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {!isSelf ? (
        <details class={css.dangerCard}>
          <summary class={css.dangerSummary}>
            <span class={`${base.iconTileSm} ${base.iconTileDel}`}>
              <Icon name='trash' size={14} />
            </span>
            <span>Delete member account permanently</span>
            <Icon name='caret-down' size={14} />
          </summary>
          <div class={css.dangerBody}>
            <span class={base.hint}>
              {`This removes ${member.name}'s account and sessions permanently. Type ${member.handle} to unlock deletion.`}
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
                  Delete permanently
                </button>
              </div>
            </Form>
          </div>
        </details>
      ) : null}
    </>
  )
}
