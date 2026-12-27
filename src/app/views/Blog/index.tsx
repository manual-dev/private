import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { Aside } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import {
  AUTHORS,
  INITIAL_POSTS,
  getTagCounts,
  serializeInitialData,
  sortPosts
} from './data.ts'
import { Hero } from './Hero/index.tsx'
import { PostRowCard } from './PostCard/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

export const route = '/blog'

export function BlogView() {
  const ordered = sortPosts(INITIAL_POSTS, 'latest')
  const lead = ordered[0]
  const leadAuthor = AUTHORS[lead.authorId] ?? AUTHORS.maya
  const secondary = ordered.slice(1, 3)
  const feedPosts = ordered.slice(3)
  const savedPosts = ordered.filter((p) => p.saved)
  const tagCounts = getTagCounts(ordered)
  const writers = Object.values(AUTHORS).filter((author) =>
    ordered.some((p) => p.authorId === author.id)
  )

  return (
    <Shell>
      <div
        class={css.root}
        id='blog'
        data-view='index'
        data-init={serializeInitialData()}
        onload={browser.setupBlog}
      >
        <Window
          header={<Topbar savedCount={savedPosts.length} />}
          context={
            <WindowContext
              label='Browse sidebar'
              title='Browse'
              titleId='blog-aside-title'
            >
              <Aside
                ordered={ordered}
                savedPosts={savedPosts}
                tagCounts={tagCounts}
                writers={writers}
              />
            </WindowContext>
          }
        >
          <div class={css.stage} id='blog-view-index'>
            <div class={css.indexInner}>
              <div class={css.filterBar} id='blog-filter-bar' hidden>
                <span id='blog-filter-summary' />
                <button
                  type='button'
                  class={css.textBtn}
                  id='blog-clear-filters'
                  onclick={browser.resetFilters}
                >
                  Clear filters
                </button>
              </div>

              <Hero
                lead={lead}
                leadAuthor={leadAuthor}
                secondary={secondary}
              />

              <div class={css.feedHead}>
                <h2 class={css.feedHeading}>
                  <span id='blog-feed-title'>More posts</span>
                  <span class={css.feedCount} id='blog-feed-count'>
                    {feedPosts.length}
                  </span>
                </h2>

                <div class={css.feedTools}>
                  <select
                    id='blog-sort-select'
                    class={css.select}
                    aria-label='Sort posts'
                    onchange={browser.changeSort}
                  >
                    <option value='latest'>Latest</option>
                    <option value='popular'>Most liked</option>
                    <option value='discussed'>Most discussed</option>
                  </select>

                  <div
                    class={css.layoutToggle}
                    role='group'
                    aria-label='Feed layout'
                  >
                    <button
                      type='button'
                      class={css.layoutBtn}
                      data-set-layout='list'
                      aria-pressed='true'
                      aria-label='List layout'
                      title='List layout'
                      onclick={browser.setLayout}
                    >
                      <Icon name='rows' size={13} />
                    </button>
                    <button
                      type='button'
                      class={css.layoutBtn}
                      data-set-layout='grid'
                      aria-pressed='false'
                      aria-label='Grid layout'
                      title='Grid layout'
                      onclick={browser.setLayout}
                    >
                      <Icon name='grid-four' size={13} />
                    </button>
                  </div>
                </div>
              </div>

              <div
                class={css.list}
                id='blog-post-list'
                data-layout='list'
                onclick={browser.handleClick}
              >
                {feedPosts.map((post) => (
                  <PostRowCard post={post} />
                ))}
              </div>

              <div class={css.empty} id='blog-empty' hidden>
                <h3>No matching posts</h3>
                <p>
                  Try a different category, topic, or search term.
                </p>
                <button
                  type='button'
                  class={css.ghostBtn}
                  id='blog-empty-clear'
                  onclick={browser.resetFilters}
                >
                  Clear filters
                </button>
              </div>
            </div>
          </div>

          <div
            class={css.stage}
            id='blog-view-article'
            onscroll={browser.syncArticleProgress}
            hidden
          >
            <article
              class={css.articleWrap}
              id='blog-article-mount'
              onclick={browser.handleClick}
              onsubmit={browser.handleSubmit}
            />
          </div>
        </Window>

        <Composer />
      </div>
    </Shell>
  )
}

export default BlogView
