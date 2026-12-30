import { Avatar, Form } from '#ui'
import * as api from './api.ts'
import * as css from './style.css'

const TOKEN_SPLIT_RE = /([#@][a-zA-Z0-9_-]+)/g
const LEADING_AT_RE = /^@/

export interface ReplyMember {
  id: string
  name: string
  handle: string
  avatar: string
  illustrated?: boolean
}

export interface ReplyItem {
  id: string
  authorId: string
  time: string
  text: string
}

function profileHref(handle: string): string {
  return `/social/profile/${encodeURIComponent(handle.replace(LEADING_AT_RE, ''))}`
}

function renderTokens(
  text: string,
  members: ReplyMember[]
): unknown[] {
  return text.split(TOKEN_SPLIT_RE).map((part) => {
    if (part.startsWith('#') && part.length > 1) {
      const tag = part.slice(1).toLowerCase()
      return (
        <a
          href={`/social?topic=${encodeURIComponent(tag)}`}
          class={css.inlineToken}
          data-filter-tag={tag}
        >
          {part}
        </a>
      )
    }
    if (part.startsWith('@') && part.length > 1) {
      const lower = part.toLowerCase()
      const member = members.find(
        (m) => m.handle.toLowerCase() === lower
      )
      if (member) {
        return (
          <a
            href={profileHref(member.handle)}
            class={css.inlineToken}
            data-kind='mention'
            data-open-profile={member.id}
          >
            {part}
          </a>
        )
      }
    }
    return part
  })
}

export function ReplyDrawer({
  postId,
  authorName,
  authorHandle,
  replies,
  membersById,
  memberList,
  currentUser,
  open
}: {
  postId: string
  authorName: string
  authorHandle: string
  replies: ReplyItem[]
  membersById: Record<string, ReplyMember>
  memberList: ReplyMember[]
  currentUser: ReplyMember
  open: boolean
}) {
  return (
    <section
      class={css.replies}
      data-replies-drawer=''
      hidden={!open}
    >
      <div
        class={css.replyList}
        data-reply-list=''
      >
        {replies.map((reply) => {
          const replyAuthor = membersById[reply.authorId]
          if (!replyAuthor) {
            return null
          }

          return (
            <div
              class={css.reply}
              data-reply-id={reply.id}
            >
              <div class={css.replySpine}>
                <a
                  href={profileHref(replyAuthor.handle)}
                  class={css.authorAv}
                  data-open-profile={reply.authorId}
                  aria-label={`View ${replyAuthor.name}'s profile`}
                >
                  <span class={css.avWrap}>
                    <Avatar
                      src={replyAuthor.avatar}
                      alt={replyAuthor.name}
                      class={css.memberPortrait}
                      data-illus={
                        replyAuthor.illustrated ? 'true' : 'false'
                      }
                      loading='lazy'
                    />
                  </span>
                </a>
                <span
                  class={css.spineLine}
                  aria-hidden='true'
                />
              </div>
              <div class={css.replyBody}>
                <div class={css.replyHead}>
                  <a
                    href={profileHref(replyAuthor.handle)}
                    class={css.authorName}
                    data-open-profile={reply.authorId}
                  >
                    {replyAuthor.name}
                  </a>
                  <span class={css.handle}>{replyAuthor.handle}</span>
                  <span class={css.dot}>·</span>
                  <span class={css.time}>{reply.time}</span>
                </div>
                <p class={css.replyText}>
                  {renderTokens(reply.text, memberList)}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <Form
        action={api.submitSocialReply}
        class={css.replyForm}
        data-reply-form=''
      >
        <input
          type='hidden'
          name='postId'
          value={postId}
        />
        <span class={css.avWrap}>
          <Avatar
            src={currentUser.avatar}
            alt={currentUser.name}
            class={css.memberPortrait}
            data-illus={currentUser.illustrated ? 'true' : 'false'}
            loading='lazy'
          />
        </span>
        <input
          type='text'
          name='text'
          class={css.replyInput}
          placeholder={`Reply to ${authorHandle}…`}
          aria-label={`Reply to ${authorName}`}
          maxlength={240}
          required
        />
        <button
          type='submit'
          class={css.replySubmit}
        >
          Reply
        </button>
      </Form>
    </section>
  )
}
