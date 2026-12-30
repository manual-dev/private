import { subscribe } from '#context'
import * as api from './api.ts'
import * as css from './style.css'

export const route = '/formaction-demo'

export default () => {
  subscribe('formaction-demo')
  const posts = api.getPosts()

  return (
    <main class={css.page}>
      <header class={css.header}>
        <h1>button action demo</h1>
        <p>
          Standalone{' '}
          <code>
            &lt;button action=&#123;fn&#125; data=&#123;...&#125;&gt;
          </code>{' '}
          elements backed by a single hidden <code>#__ghost</code>{' '}
          form.
        </p>
      </header>

      <div class={css.feed}>
        {posts.map((post) => (
          <article
            id={`post-${post.id}`}
            class={css.card}
          >
            <div class={css.meta}>
              <strong>{post.author}</strong>
              <span>{post.handle}</span>
            </div>
            <p class={css.body}>{post.body}</p>
            <div class={css.actions}>
              <button
                action={api.toggleLike}
                data={{ id: post.id }}
                class={css.action}
                aria-pressed={post.liked ? 'true' : 'false'}
              >
                {post.liked ? 'Liked' : 'Like'} ({post.likes})
              </button>
              <button
                action={api.toggleRepost}
                data={{ id: post.id }}
                class={css.action}
                aria-pressed={post.reposted ? 'true' : 'false'}
              >
                {post.reposted ? 'Reposted' : 'Repost'} (
                {post.reposts})
              </button>
              <button
                action={api.toggleBookmark}
                data={{ id: post.id }}
                class={css.action}
                aria-pressed={post.bookmarked ? 'true' : 'false'}
              >
                {post.bookmarked ? 'Saved' : 'Save'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
