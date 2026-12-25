import {
  getPosts,
  toggleBookmark,
  toggleLike,
  toggleRepost
} from './api.ts'
import * as css from './style.css'

export const route = '/formaction-demo'

export default () => {
  const posts = getPosts()

  return (
    <main class={css.page}>
      <header class={css.header}>
        <h1>formaction demo</h1>
        <p>
          One <code>&lt;form method="post"&gt;</code> drives every action button
          via native <code>formaction</code>.
        </p>
      </header>

      <form
        method='post'
        class={css.feed}
      >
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
                type='submit'
                name='id'
                value={post.id}
                formaction={toggleLike}
                class={css.action}
                aria-pressed={post.liked ? 'true' : 'false'}
              >
                {post.liked ? 'Liked' : 'Like'} ({post.likes})
              </button>
              <button
                type='submit'
                name='id'
                value={post.id}
                formaction={toggleRepost}
                class={css.action}
                aria-pressed={post.reposted ? 'true' : 'false'}
              >
                {post.reposted ? 'Reposted' : 'Repost'} ({post.reposts})
              </button>
              <button
                type='submit'
                name='id'
                value={post.id}
                formaction={toggleBookmark}
                class={css.action}
                aria-pressed={post.bookmarked ? 'true' : 'false'}
              >
                {post.bookmarked ? 'Saved' : 'Save'}
              </button>
            </div>
          </article>
        ))}
      </form>
    </main>
  )
}
