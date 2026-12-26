import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import { INITIAL_SERIES, getSeriesStats } from '../data.ts'
import type { BlogAuthor, BlogPost } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function AsideHead() {
  return (
    <div class={css.asideHead}>
      <span id='blog-aside-title'>Browse</span>
      <button
        type='button'
        class={`${parentCss.iconBtn} ${parentCss.sm} ${parentCss.mobileAsideBtn}`}
        aria-label='Close sidebar'
        onclick={windowBrowser.closeWindowDrawers}
      >
        <Icon name='x' size={14} />
      </button>
    </div>
  )
}

interface AsideProps {
  ordered: BlogPost[]
  savedPosts: BlogPost[]
  tagCounts: { tag: string; count: number }[]
  writers: BlogAuthor[]
}

export function Aside({
  ordered,
  savedPosts,
  tagCounts,
  writers
}: AsideProps) {
  return (
    <div class={css.asideBody}>
      <div id='blog-aside-index' style='display:contents'>
        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>
            <span>Bookmarks</span>
            <span id='blog-aside-saved-count'>
              {savedPosts.length}
            </span>
          </h3>
          <div
            class={css.asideList}
            id='blog-aside-saved-list'
            onclick={browser.handleClick}
          >
            {savedPosts.length === 0 ? (
              <p class={css.asideEmpty}>
                Bookmark posts to keep them handy here.
              </p>
            ) : (
              savedPosts.map((post) => (
                <button
                  key={post.id}
                  type='button'
                  class={css.savedItem}
                  data-open-post={post.id}
                >
                  <strong>{post.title}</strong>
                  <span>
                    {post.category} · {post.readMin} min read
                  </span>
                </button>
              ))
            )}
          </div>
        </section>

        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>Series</h3>
          <div
            class={css.asideList}
            id='blog-aside-series'
            onclick={browser.handleClick}
          >
            {INITIAL_SERIES.map((series) => {
              const stats = getSeriesStats(series, ordered)
              return (
                <button
                  key={series.id}
                  type='button'
                  class={css.seriesBtn}
                  data-pick-series={series.id}
                  aria-pressed='false'
                >
                  <strong>{series.title}</strong>
                  <span>
                    {stats.count} posts · {stats.totalMin} min total
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>Topics</h3>
          <div
            class={css.topicList}
            id='blog-aside-topics'
            onclick={browser.handleClick}
          >
            {tagCounts.map(({ tag, count }) => (
              <button
                key={tag}
                type='button'
                class={css.topicBtn}
                data-pick-tag={tag}
                aria-pressed='false'
              >
                <span>#{tag}</span>
                <small>{count}</small>
              </button>
            ))}
          </div>
        </section>

        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>Authors</h3>
          <div
            class={css.asideList}
            id='blog-aside-authors'
            onclick={browser.handleClick}
          >
            {writers.map((author) => {
              const count = ordered.filter(
                (p) => p.authorId === author.id
              ).length
              return (
                <button
                  key={author.id}
                  type='button'
                  class={css.writerBtn}
                  data-pick-author={author.id}
                  aria-pressed='false'
                >
                  <img
                    src={author.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={`${parentCss.avatar} ${parentCss.xs} ${author.illustrated ? parentCss.illus : ''}`.trim()}
                  />
                  <div class={css.writerInfo}>
                    <strong>{author.name}</strong>
                    <span>
                      {author.role} · {count}{' '}
                      {count === 1 ? 'post' : 'posts'}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </div>

      <div id='blog-aside-article' style='display:contents' hidden>
        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>On this page</h3>
          <nav
            class={css.asideList}
            id='blog-toc-list'
            aria-label='Article sections'
            onclick={browser.handleClick}
          />
        </section>

        <section class={css.asideSection}>
          <h3 class={css.asideLabel}>Post details</h3>
          <div class={css.asideEmpty} id='blog-art-details' />
        </section>
      </div>
    </div>
  )
}
