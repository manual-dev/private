import {
  Avatar,
  Button,
  Form,
  Hint,
  Input,
  PasswordInput,
  Select,
  Switch
} from '#sense'
import { Icon } from '#ui'
import {
  formatRelativeTime,
  formatTimestamp
} from '../shared/audit.ts'
import * as sharedBrowser from '../shared/browser.ts'
import * as api from './api.ts'
import * as css from './style.css'

import type { AuthUser } from '../../../lib/auth.ts'
import type { AuditEntry } from '../shared/audit.ts'
import type { MemberRow } from './api.ts'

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
  sessions: Array<{
    id: string
    created_at: number
    expires_at: number
  }>
  history: AuditEntry[]
  currentAdmin: AuthUser
  currentSessionHash: string | null
  minPasswordLength: number
  roleOptions: string[]
}) {
  const isSelf = member.id === currentAdmin.id
  const isSuspended = member.status === 'suspended'
  const options = roleOptions.includes(member.role)
    ? roleOptions
    : [member.role, ...roleOptions]

  return (
    <>
      <header class={css.profileHead}>
        <Avatar
          src={member.avatar}
          alt={member.name}
          lg
        />

        <div class={css.headInfo}>
          <div class={css.headNameRow}>
            <h1 class={css.headName}>{member.name}</h1>
            {member.verified === 1 ? (
              <Icon
                name='seal-check'
                size={15}
                class={css.verifiedIcon}
              />
            ) : null}
          </div>
          <span
            class={css.headSub}
          >{`${member.handle} · ${member.email}`}</span>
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
          <Form action={api.toggleMemberAdminAction}>
            <input
              type='hidden'
              name='user_id'
              value={member.id}
            />
            <Button
              type='submit'
              ghost
              sm
              disabled={isSelf && member.is_admin === 1}
              title={
                isSelf && member.is_admin === 1
                  ? 'You cannot remove your own admin access'
                  : undefined
              }
            >
              {member.is_admin === 1 ? 'Remove admin' : 'Make admin'}
            </Button>
          </Form>

          <Form action={api.toggleMemberStatusAction}>
            <input
              type='hidden'
              name='user_id'
              value={member.id}
            />
            <Button
              type='submit'
              primary={isSuspended}
              danger={!isSuspended}
              sm
              disabled={isSelf && !isSuspended}
              title={
                isSelf
                  ? 'You cannot suspend your own account'
                  : undefined
              }
            >
              {isSuspended ? 'Reactivate' : 'Suspend'}
            </Button>
          </Form>
        </div>
      </header>

      <div class={css.detailLayout}>
        <div class={css.detailCol}>
          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Profile & role</h2>
            </div>
            <Form action={api.updateMemberAction}>
              <div class={css.formStack}>
                <input
                  type='hidden'
                  name='user_id'
                  value={member.id}
                />
                <div class={css.fieldRow}>
                  <div class={css.field}>
                    <label
                      class={css.fieldLabel}
                      for='md-name'
                    >
                      Display name
                    </label>
                    <Input
                      id='md-name'
                      name='name'
                      required
                      value={member.name}
                    />
                  </div>
                  <div class={css.field}>
                    <label
                      class={css.fieldLabel}
                      for='md-role'
                    >
                      Role
                    </label>
                    <Select
                      id='md-role'
                      name='role'
                      value={member.role}
                      options={options.map((role) => ({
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
                      for='md-loc'
                    >
                      Location
                    </label>
                    <Input
                      id='md-loc'
                      name='location'
                      value={member.location || ''}
                      placeholder='Optional'
                    />
                  </div>
                  <div class={css.field}>
                    <label
                      class={css.fieldLabel}
                      for='md-tz'
                    >
                      Timezone
                    </label>
                    <Input
                      id='md-tz'
                      value={member.tz || 'UTC'}
                      disabled
                    />
                  </div>
                </div>
                <div class={css.formFoot}>
                  <div class={css.switchRow}>
                    <Switch
                      id='md-verified'
                      name='verified'
                      value='true'
                      checked={member.verified === 1}
                      ariaLabel='Verified badge'
                    />
                    <label for='md-verified'>Verified badge</label>
                  </div>
                  <Button
                    type='submit'
                    primary
                    sm
                  >
                    Save profile
                  </Button>
                </div>
              </div>
            </Form>
          </section>

          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>Active sessions</h2>
              {sessions.length > 0 ? (
                <Form action={api.signOutMemberSessionsAction}>
                  <input
                    type='hidden'
                    name='user_id'
                    value={member.id}
                  />
                  <Button
                    type='submit'
                    subtle
                    sm
                  >
                    Sign out all
                  </Button>
                </Form>
              ) : null}
            </div>
            {sessions.length === 0 ? (
              <div class={css.emptyLine}>No active sessions.</div>
            ) : (
              <div class={css.sessionList}>
                {sessions.map((s) => {
                  const isCurrent =
                    currentSessionHash !== null &&
                    s.id === currentSessionHash
                  return (
                    <div class={css.sessionRow}>
                      <div class={css.sessionMeta}>
                        <span class={css.sessionTitle}>
                          {isCurrent
                            ? 'This device'
                            : 'Signed-in session'}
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
                        <Form
                          action={api.revokeSingleMemberSessionAction}
                        >
                          <input
                            type='hidden'
                            name='user_id'
                            value={member.id}
                          />
                          <input
                            type='hidden'
                            name='session_id'
                            value={s.id}
                          />
                          <Button
                            type='submit'
                            subtle
                            sm
                          >
                            Sign out
                          </Button>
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
            <Form action={api.resetMemberPasswordAction}>
              <div class={css.formStackTight}>
                <input
                  type='hidden'
                  name='user_id'
                  value={member.id}
                />
                <div class={css.field}>
                  <label
                    class={css.fieldLabel}
                    for='md-pw'
                  >
                    New password
                  </label>
                  <PasswordInput
                    id='md-pw'
                    name='new_password'
                    required
                    minlength={minPasswordLength}
                    placeholder={`At least ${minPasswordLength} characters`}
                  />
                </div>
                <Hint>
                  {isSelf
                    ? 'Your current session stays signed in.'
                    : 'Existing sessions for this member will be signed out.'}
                </Hint>
                <div>
                  <Button
                    type='submit'
                    ghost
                    sm
                  >
                    Update password
                  </Button>
                </div>
              </div>
            </Form>
          </section>

          <section class={css.section}>
            <div class={css.sectionHead}>
              <h2 class={css.sectionTitle}>History</h2>
            </div>
            {history.length === 0 ? (
              <div class={css.emptyLine}>
                No recorded changes yet.
              </div>
            ) : (
              <div class={css.timeline}>
                {history.map((item) => (
                  <div class={css.timelineRow}>
                    <span
                      class={css.timelineDot}
                      data-tone={
                        item.category === 'security'
                          ? 'warn'
                          : undefined
                      }
                    />
                    <div class={css.timelineBody}>
                      <span class={css.timelineSummary}>
                        {item.summary}
                      </span>
                      <span class={css.timelineMeta}>
                        {item.actor_name}
                      </span>
                    </div>
                    <span class={css.timelineTime}>
                      {formatRelativeTime(item.created_at)}
                    </span>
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
            <Icon
              name='caret-right'
              size={12}
            />
            <span>Delete member permanently</span>
          </summary>
          <div class={css.dangerBody}>
            <Hint>
              {`Removes ${member.name}'s account and sessions permanently. Type ${member.handle} to unlock deletion.`}
            </Hint>
            <Form action={api.deleteMemberAction}>
              <input
                type='hidden'
                name='user_id'
                value={member.id}
              />
              <div class={css.dangerRow}>
                <div class={css.field}>
                  <label
                    class={css.fieldLabel}
                    for='md-confirm'
                  >{`Confirm ${member.handle}`}</label>
                  <Input
                    id='md-confirm'
                    name='confirm_handle'
                    required
                    placeholder={member.handle}
                    data-confirm-match={member.handle}
                    data-confirm-target='btn-delete-member'
                    oninput={sharedBrowser.toggleDeleteConfirm}
                  />
                </div>
                <Button
                  id='btn-delete-member'
                  type='submit'
                  danger
                  sm
                  disabled
                >
                  Delete
                </Button>
              </div>
            </Form>
          </div>
        </details>
      ) : null}
    </>
  )
}
