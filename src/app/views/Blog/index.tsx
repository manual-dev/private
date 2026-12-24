import { Icon } from '#ui'
import {
  closeWindowDrawers,
  toggleWindowAside
} from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import {
  onArticleScroll,
  onBackClick,
  onClearFilters,
  onCloseComposer,
  onComposerBackdropClick,
  onComposerInput,
  onComposerMode,
  onComposerSubmit,
  onFilterClick,
  onOpenComposer,
  onOpenPost,
  onPickAuthor,
  onPickCover,
  onPickSeries,
  onPickTag,
  onSearchInput,
  onSetLayout,
  onSortChange,
  onToggleSave,
  onTopCopyClick,
  onTopDeleteClick,
  onTopSaveClick
} from './browser.ts'
import {
  AUTHORS,
  COVER_PRESETS,
  INITIAL_POSTS,
  INITIAL_SERIES,
  getSeriesStats,
  getTagCounts,
  serializeInitialData,
  sortPosts
} from './data.ts'

import type { BlogPost } from './data.ts'

export const route = '/blog'

function PostRowCard({ post }: { post: BlogPost }) {
  const author = AUTHORS[post.authorId] ?? AUTHORS.maya
  const series = post.seriesId
    ? INITIAL_SERIES.find((s) => s.id === post.seriesId)
    : undefined

  return (
    <article
      class='blog-row'
      data-post-card={post.id}
    >
      <button
        type='button'
        class='blog-row-thumb'
        data-open-post={post.id}
        aria-label={`Read ${post.title}`}
        onclick={onOpenPost}
      >
        <img
          src={post.image}
          alt={post.alt}
          referrerPolicy='no-referrer'
          loading='lazy'
        />
      </button>

      <div class='blog-row-body'>
        <div class='blog-meta'>
          <span class='blog-meta-cat'>{post.category}</span>
          {series ? (
            <>
              <span
                class='blog-meta-sep'
                aria-hidden='true'
              >
                ·
              </span>
              <span>
                {series.title} Pt {post.seriesPart ?? 1}
              </span>
            </>
          ) : null}
          <span
            class='blog-meta-sep'
            aria-hidden='true'
          >
            ·
          </span>
          <time>{post.date}</time>
          <span
            class='blog-meta-sep'
            aria-hidden='true'
          >
            ·
          </span>
          <span>{post.readMin} min read</span>
        </div>

        <h3 class='blog-row-title'>
          <button
            type='button'
            data-open-post={post.id}
            onclick={onOpenPost}
          >
            {post.title}
          </button>
        </h3>

        <p class='blog-row-excerpt'>{post.excerpt}</p>

        <div class='blog-card-foot'>
          <button
            type='button'
            class='blog-author-btn'
            data-pick-author={author.id}
            onclick={onPickAuthor}
          >
            <img
              src={author.avatar}
              alt=''
              referrerPolicy='no-referrer'
              class={`blog-avatar xs ${author.illustrated ? 'is-illus' : ''}`}
            />
            <span>{author.name}</span>
          </button>
          <span class='blog-foot-spacer' />
          <span class='blog-stat'>
            <Icon
              name='heart'
              size={13}
            />
            {post.likes}
          </span>
          <span class='blog-stat'>
            <Icon
              name='chat-circle'
              size={13}
            />
            {post.comments.length}
          </span>
          <button
            type='button'
            class='blog-icon-btn sm'
            data-toggle-save={post.id}
            aria-pressed={post.saved ? 'true' : 'false'}
            aria-label={
              post.saved ? 'Remove bookmark' : 'Bookmark post'
            }
            onclick={onToggleSave}
          >
            <Icon
              name='bookmark-simple'
              size={15}
            />
          </button>
        </div>
      </div>
    </article>
  )
}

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

  const topbar = (
    <div class='blog-topbar'>
      <div
        class='blog-topbar-left'
        id='blog-bar-index'
      >
        <span class='blog-brand'>Blog</span>
        <nav
          class='blog-tabs'
          aria-label='Blog categories'
        >
          <button
            type='button'
            class='blog-tab'
            data-filter='all'
            aria-pressed='true'
            onclick={onFilterClick}
          >
            All
          </button>
          <button
            type='button'
            class='blog-tab'
            data-filter='Engineering'
            aria-pressed='false'
            onclick={onFilterClick}
          >
            Engineering
          </button>
          <button
            type='button'
            class='blog-tab'
            data-filter='Design'
            aria-pressed='false'
            onclick={onFilterClick}
          >
            Design
          </button>
          <button
            type='button'
            class='blog-tab'
            data-filter='Product'
            aria-pressed='false'
            onclick={onFilterClick}
          >
            Product
          </button>
          <button
            type='button'
            class='blog-tab'
            data-filter='Saved'
            aria-pressed='false'
            onclick={onFilterClick}
          >
            Saved
            <span
              class='blog-tab-count'
              id='blog-saved-count'
            >
              {savedPosts.length}
            </span>
          </button>
        </nav>
      </div>

      <div
        class='blog-topbar-left'
        id='blog-bar-article'
        hidden
      >
        <button
          type='button'
          class='blog-back-btn'
          id='blog-back-btn'
          onclick={onBackClick}
        >
          <Icon
            name='arrow-left'
            size={15}
          />
          <span>All posts</span>
        </button>
        <span
          class='blog-crumb'
          id='blog-art-crumb'
        />
      </div>

      <div class='blog-topbar-right'>
        <label
          class='blog-search-wrap'
          id='blog-search-wrap'
          aria-label='Search blog posts'
        >
          <Icon
            name='magnifying-glass'
            size={14}
          />
          <input
            type='search'
            id='blog-search-input'
            class='blog-search-input'
            placeholder='Search posts…'
            autoComplete='off'
            oninput={onSearchInput}
          />
        </label>

        <div
          id='blog-art-top-actions'
          style='display:contents'
          hidden
        >
          <button
            type='button'
            class='blog-icon-btn'
            id='blog-top-copy-btn'
            aria-label='Copy link to post'
            title='Copy link'
            onclick={onTopCopyClick}
          >
            <Icon
              name='link'
              size={16}
            />
          </button>
          <button
            type='button'
            class='blog-icon-btn'
            id='blog-top-save-btn'
            aria-pressed='false'
            aria-label='Bookmark post'
            title='Bookmark post'
            onclick={onTopSaveClick}
          >
            <Icon
              name='bookmark-simple'
              size={16}
            />
          </button>
          <button
            type='button'
            class='blog-icon-btn blog-danger-btn'
            id='blog-top-delete-btn'
            aria-label='Delete post'
            title='Delete post'
            onclick={onTopDeleteClick}
            hidden
          >
            <Icon
              name='trash'
              size={16}
            />
          </button>
        </div>

        <button
          type='button'
          class='blog-icon-btn blog-mobile-aside-btn'
          aria-label='Toggle blog sidebar'
          onclick={toggleWindowAside}
        >
          <Icon
            name='list'
            size={16}
          />
        </button>

        <button
          type='button'
          class='blog-primary-btn'
          id='blog-open-composer'
          onclick={onOpenComposer}
        >
          <Icon
            name='pencil-simple'
            size={14}
          />
          <span class='blog-primary-label'>Write post</span>
        </button>
      </div>
    </div>
  )

  const asideHead = (
    <div class='blog-aside-head'>
      <span id='blog-aside-title'>Browse</span>
      <button
        type='button'
        class='blog-icon-btn sm blog-mobile-aside-btn'
        aria-label='Close sidebar'
        onclick={closeWindowDrawers}
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const aside = (
    <div class='blog-aside-body'>
      <div
        id='blog-aside-index'
        style='display:contents'
      >
        <section class='blog-aside-section'>
          <h3 class='blog-aside-label'>
            <span>Bookmarks</span>
            <span id='blog-aside-saved-count'>
              {savedPosts.length}
            </span>
          </h3>
          <div
            class='blog-aside-list'
            id='blog-aside-saved-list'
          >
            {savedPosts.length === 0 ? (
              <p class='blog-aside-empty'>
                Bookmark posts to keep them handy here.
              </p>
            ) : (
              savedPosts.map((post) => (
                <button
                  key={post.id}
                  type='button'
                  class='blog-saved-item'
                  data-open-post={post.id}
                  onclick={onOpenPost}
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

        <section class='blog-aside-section'>
          <h3 class='blog-aside-label'>Series</h3>
          <div
            class='blog-aside-list'
            id='blog-aside-series'
          >
            {INITIAL_SERIES.map((series) => {
              const stats = getSeriesStats(series, ordered)
              return (
                <button
                  key={series.id}
                  type='button'
                  class='blog-series-btn'
                  data-pick-series={series.id}
                  aria-pressed='false'
                  onclick={onPickSeries}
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

        <section class='blog-aside-section'>
          <h3 class='blog-aside-label'>Topics</h3>
          <div
            class='blog-topic-list'
            id='blog-aside-topics'
          >
            {tagCounts.map(({ tag, count }) => (
              <button
                key={tag}
                type='button'
                class='blog-topic-btn'
                data-pick-tag={tag}
                aria-pressed='false'
                onclick={onPickTag}
              >
                <span>#{tag}</span>
                <small>{count}</small>
              </button>
            ))}
          </div>
        </section>

        <section class='blog-aside-section'>
          <h3 class='blog-aside-label'>Authors</h3>
          <div
            class='blog-aside-list'
            id='blog-aside-authors'
          >
            {writers.map((author) => {
              const count = ordered.filter(
                (p) => p.authorId === author.id
              ).length
              return (
                <button
                  key={author.id}
                  type='button'
                  class='blog-writer-btn'
                  data-pick-author={author.id}
                  aria-pressed='false'
                  onclick={onPickAuthor}
                >
                  <img
                    src={author.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={`blog-avatar xs ${author.illustrated ? 'is-illus' : ''}`}
                  />
                  <div class='blog-writer-info'>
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

      <div
        id='blog-aside-article'
        style='display:contents'
        hidden
      >
        <section class='blog-aside-section'>
          <h3 class='blog-aside-label'>On this page</h3>
          <nav
            class='blog-aside-list'
            id='blog-toc-list'
            aria-label='Article sections'
          />
        </section>

        <section class='blog-aside-section'>
          <h3 class='blog-aside-label'>Post details</h3>
          <div
            class='blog-aside-empty'
            id='blog-art-details'
          />
        </section>
      </div>
    </div>
  )

  return (
    <div
      class='blog'
      id='blog'
      data-view='index'
      data-init={serializeInitialData()}
    >
      <Window
        topbar={topbar}
        asideHead={asideHead}
        aside={aside}
      >
        <div
          class='blog-stage'
          id='blog-view-index'
        >
          <div class='blog-index-inner'>
            <div
              class='blog-filter-bar'
              id='blog-filter-bar'
              hidden
            >
              <span id='blog-filter-summary' />
              <button
                type='button'
                class='blog-text-btn'
                id='blog-clear-filters'
                onclick={onClearFilters}
              >
                Clear filters
              </button>
            </div>

            <div id='blog-hero-slot'>
              <section
                class='blog-featured'
                aria-label='Featured post'
              >
                <button
                  type='button'
                  class='blog-lead-media'
                  data-open-post={lead.id}
                  aria-label={`Read ${lead.title}`}
                  onclick={onOpenPost}
                >
                  <img
                    src={lead.image}
                    alt={lead.alt}
                    referrerPolicy='no-referrer'
                  />
                </button>

                <div class='blog-lead-body'>
                  <div class='blog-meta'>
                    <span class='blog-meta-cat'>
                      Featured · {lead.category}
                    </span>
                    <span
                      class='blog-meta-sep'
                      aria-hidden='true'
                    >
                      ·
                    </span>
                    <time>{lead.date}</time>
                    <span
                      class='blog-meta-sep'
                      aria-hidden='true'
                    >
                      ·
                    </span>
                    <span>{lead.readMin} min read</span>
                  </div>

                  <h1 class='blog-lead-title'>
                    <button
                      type='button'
                      data-open-post={lead.id}
                      onclick={onOpenPost}
                    >
                      {lead.title}
                    </button>
                  </h1>

                  <p class='blog-lead-excerpt'>{lead.excerpt}</p>

                  <div class='blog-card-foot'>
                    <button
                      type='button'
                      class='blog-author-btn'
                      data-pick-author={leadAuthor.id}
                      onclick={onPickAuthor}
                    >
                      <img
                        src={leadAuthor.avatar}
                        alt=''
                        referrerPolicy='no-referrer'
                        class={`blog-avatar xs ${leadAuthor.illustrated ? 'is-illus' : ''}`}
                      />
                      <span>{leadAuthor.name}</span>
                    </button>
                    <span class='blog-foot-spacer' />
                    <span class='blog-stat'>
                      <Icon
                        name='heart'
                        size={13}
                      />
                      {lead.likes}
                    </span>
                    <span class='blog-stat'>
                      <Icon
                        name='chat-circle'
                        size={13}
                      />
                      {lead.comments.length}
                    </span>
                    <button
                      type='button'
                      class='blog-icon-btn sm'
                      data-toggle-save={lead.id}
                      aria-pressed={lead.saved ? 'true' : 'false'}
                      aria-label={
                        lead.saved
                          ? 'Remove bookmark'
                          : 'Bookmark post'
                      }
                      onclick={onToggleSave}
                    >
                      <Icon
                        name='bookmark-simple'
                        size={15}
                      />
                    </button>
                  </div>
                </div>
              </section>

              <section
                class='blog-secondary'
                aria-label='Recent highlights'
              >
                {secondary.map((post) => {
                  const author =
                    AUTHORS[post.authorId] ?? AUTHORS.maya
                  return (
                    <article
                      key={post.id}
                      class='blog-sec-card'
                    >
                      <button
                        type='button'
                        class='blog-sec-media'
                        data-open-post={post.id}
                        aria-label={`Read ${post.title}`}
                        onclick={onOpenPost}
                      >
                        <img
                          src={post.image}
                          alt={post.alt}
                          referrerPolicy='no-referrer'
                        />
                      </button>
                      <div class='blog-meta'>
                        <span class='blog-meta-cat'>
                          {post.category}
                        </span>
                        <span
                          class='blog-meta-sep'
                          aria-hidden='true'
                        >
                          ·
                        </span>
                        <time>{post.date}</time>
                        <span
                          class='blog-meta-sep'
                          aria-hidden='true'
                        >
                          ·
                        </span>
                        <span>{post.readMin} min read</span>
                      </div>
                      <h2 class='blog-sec-title'>
                        <button
                          type='button'
                          data-open-post={post.id}
                          onclick={onOpenPost}
                        >
                          {post.title}
                        </button>
                      </h2>
                      <p class='blog-sec-excerpt'>{post.excerpt}</p>
                      <div class='blog-card-foot'>
                        <button
                          type='button'
                          class='blog-author-btn'
                          data-pick-author={author.id}
                          onclick={onPickAuthor}
                        >
                          <img
                            src={author.avatar}
                            alt=''
                            referrerPolicy='no-referrer'
                            class={`blog-avatar xs ${author.illustrated ? 'is-illus' : ''}`}
                          />
                          <span>{author.name}</span>
                        </button>
                        <span class='blog-foot-spacer' />
                        <span class='blog-stat'>
                          <Icon
                            name='heart'
                            size={13}
                          />
                          {post.likes}
                        </span>
                        <button
                          type='button'
                          class='blog-icon-btn sm'
                          data-toggle-save={post.id}
                          aria-pressed={post.saved ? 'true' : 'false'}
                          aria-label={
                            post.saved
                              ? 'Remove bookmark'
                              : 'Bookmark post'
                          }
                          onclick={onToggleSave}
                        >
                          <Icon
                            name='bookmark-simple'
                            size={15}
                          />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </section>
            </div>

            <div class='blog-feed-head'>
              <h2 class='blog-feed-heading'>
                <span id='blog-feed-title'>More posts</span>
                <span
                  class='blog-feed-count'
                  id='blog-feed-count'
                >
                  {feedPosts.length}
                </span>
              </h2>

              <div class='blog-feed-tools'>
                <select
                  id='blog-sort-select'
                  class='blog-select'
                  aria-label='Sort posts'
                  onchange={onSortChange}
                >
                  <option value='latest'>Latest</option>
                  <option value='popular'>Most liked</option>
                  <option value='discussed'>Most discussed</option>
                </select>

                <div
                  class='blog-layout-toggle'
                  role='group'
                  aria-label='Feed layout'
                >
                  <button
                    type='button'
                    class='blog-layout-btn'
                    data-set-layout='list'
                    aria-pressed='true'
                    aria-label='List layout'
                    title='List layout'
                    onclick={onSetLayout}
                  >
                    <Icon
                      name='rows'
                      size={13}
                    />
                  </button>
                  <button
                    type='button'
                    class='blog-layout-btn'
                    data-set-layout='grid'
                    aria-pressed='false'
                    aria-label='Grid layout'
                    title='Grid layout'
                    onclick={onSetLayout}
                  >
                    <Icon
                      name='grid-four'
                      size={13}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div
              class='blog-list'
              id='blog-post-list'
              data-layout='list'
            >
              {feedPosts.map((post) => (
                <PostRowCard post={post} />
              ))}
            </div>

            <div
              class='blog-empty'
              id='blog-empty'
              hidden
            >
              <h3>No matching posts</h3>
              <p>Try a different category, topic, or search term.</p>
              <button
                type='button'
                class='blog-ghost-btn'
                id='blog-empty-clear'
                onclick={onClearFilters}
              >
                Clear filters
              </button>
            </div>
          </div>
        </div>

        <div
          class='blog-stage'
          id='blog-view-article'
          onscroll={onArticleScroll}
          hidden
        >
          <article
            class='blog-article-wrap'
            id='blog-article-mount'
          />
        </div>
      </Window>

      <div
        class='blog-modal-scrim'
        id='blog-composer-modal'
        onclick={onComposerBackdropClick}
        hidden
      >
        <div
          class='blog-modal'
          role='dialog'
          aria-modal='true'
          aria-labelledby='blog-composer-title'
        >
          <header class='blog-modal-head'>
            <h2 id='blog-composer-title'>Write a post</h2>
            <div
              class='blog-mode-tabs'
              role='group'
              aria-label='Composer mode'
            >
              <button
                type='button'
                data-composer-mode='edit'
                aria-pressed='true'
                onclick={onComposerMode}
              >
                Write
              </button>
              <button
                type='button'
                data-composer-mode='preview'
                aria-pressed='false'
                onclick={onComposerMode}
              >
                Preview
              </button>
            </div>
            <button
              type='button'
              class='blog-icon-btn sm'
              aria-label='Close composer'
              onclick={onCloseComposer}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>

          <form
            id='blog-composer-form'
            class='blog-modal-form'
            onsubmit={onComposerSubmit}
          >
            <div class='blog-modal-scroll'>
              <div
                id='blog-composer-edit'
                style='display:contents'
              >
                <div class='blog-field'>
                  <label for='blog-in-title'>Title</label>
                  <input
                    id='blog-in-title'
                    type='text'
                    required
                    placeholder='Give your post a clear headline'
                    oninput={onComposerInput}
                  />
                </div>

                <div class='blog-field'>
                  <label for='blog-in-excerpt'>Summary</label>
                  <input
                    id='blog-in-excerpt'
                    type='text'
                    required
                    placeholder='One or two lines shown in the feed'
                  />
                </div>

                <div class='blog-field-row'>
                  <div class='blog-field'>
                    <label for='blog-in-category'>Category</label>
                    <select id='blog-in-category'>
                      <option value='Engineering'>Engineering</option>
                      <option value='Design'>Design</option>
                      <option value='Product'>Product</option>
                    </select>
                  </div>

                  <div class='blog-field'>
                    <label for='blog-in-series'>
                      Series (optional)
                    </label>
                    <select id='blog-in-series'>
                      <option value=''>Standalone post</option>
                      {INITIAL_SERIES.map((s) => (
                        <option
                          key={s.id}
                          value={s.id}
                        >
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div class='blog-field'>
                    <label for='blog-in-tags'>Tags</label>
                    <input
                      id='blog-in-tags'
                      type='text'
                      placeholder='css, performance'
                    />
                  </div>
                </div>

                <div class='blog-field'>
                  <label>Cover image</label>
                  <div
                    class='blog-cover-picks'
                    id='blog-cover-picks'
                  >
                    {COVER_PRESETS.map((preset, idx) => (
                      <button
                        key={preset.id}
                        type='button'
                        class='blog-cover-pick'
                        data-cover-url={preset.url}
                        data-cover-alt={preset.alt}
                        aria-pressed={idx === 0 ? 'true' : 'false'}
                        aria-label={preset.label}
                        title={preset.label}
                        onclick={onPickCover}
                      >
                        <img
                          src={preset.url}
                          alt={preset.alt}
                          referrerPolicy='no-referrer'
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div class='blog-field'>
                  <label for='blog-in-body'>
                    Body (use ## Heading, &gt; Quote, - Bullet, or
                    ```code```)
                  </label>
                  <textarea
                    id='blog-in-body'
                    required
                    placeholder='Start writing your post…'
                    oninput={onComposerInput}
                  />
                </div>
              </div>

              <div
                id='blog-composer-preview'
                class='blog-preview-pane'
                hidden
              />
            </div>

            <footer class='blog-modal-foot'>
              <span
                class='blog-composer-stats'
                id='blog-composer-stats'
              >
                0 words · 1 min read
              </span>
              <div class='blog-modal-actions'>
                <button
                  type='button'
                  class='blog-ghost-btn'
                  onclick={onCloseComposer}
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  class='blog-primary-btn'
                >
                  Publish post
                </button>
              </div>
            </footer>
          </form>
        </div>
      </div>

      <div
        class='blog-toast'
        id='blog-toast'
        role='status'
        aria-live='polite'
        hidden
      />
    </div>
  )
}

export default BlogView
