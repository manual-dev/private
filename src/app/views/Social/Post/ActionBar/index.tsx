import { Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function ActionBar({
  postId,
  replyCount,
  reposts,
  likes,
  defaultLiked,
  defaultReposted,
  defaultSaved,
  defaultRepliesOpen = false
}: {
  postId: string
  replyCount: number
  reposts: number
  likes: number
  defaultLiked?: boolean
  defaultReposted?: boolean
  defaultSaved?: boolean
  defaultRepliesOpen?: boolean
}) {
  return (
    <footer class={css.actions}>
      <button
        type='button'
        class={css.act}
        data-action='reply-toggle'
        aria-expanded={defaultRepliesOpen ? 'true' : 'false'}
        aria-label={`Replies (${replyCount})`}
        onclick={browser.toggleRepliesDrawer}
      >
        <Icon
          name='chat-circle'
          size={16}
        />
        <span data-count='reply'>{String(replyCount)}</span>
      </button>

      <div class={css.repostWrap}>
        <button
          action={api.toggleSocialRepost}
          data={{ postId }}
          class={css.act}
          data-reposted={defaultReposted ? 'true' : 'false'}
          aria-pressed={defaultReposted ? 'true' : 'false'}
          aria-label='Repost'
        >
          <Icon
            name='repeat'
            size={16}
          />
          <span data-count='repost'>{String(reposts)}</span>
        </button>
      </div>

      <button
        action={api.toggleSocialLike}
        data={{ postId }}
        class={css.act}
        data-liked={defaultLiked ? 'true' : 'false'}
        aria-pressed={defaultLiked ? 'true' : 'false'}
        aria-label='Like'
      >
        <Icon
          name='heart'
          size={16}
        />
        <span data-count='like'>{String(likes)}</span>
      </button>

      <button
        action={api.toggleSocialSave}
        data={{ postId }}
        class={css.act}
        data-saved={defaultSaved ? 'true' : 'false'}
        aria-pressed={defaultSaved ? 'true' : 'false'}
        aria-label='Bookmark post'
      >
        <Icon
          name='bookmark-simple'
          size={16}
        />
      </button>

      <button
        type='button'
        class={css.act}
        data-variant='share'
        data-action='share'
        aria-label='Copy link to post'
        onclick={browser.sharePostLink}
      >
        <Icon
          name='share-network'
          size={16}
        />
      </button>
    </footer>
  )
}
