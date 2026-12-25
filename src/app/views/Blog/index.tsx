import * as css from './style.css'
import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import * as windowBrowser from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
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
      class={css.row}
      data-post-card={post.id}
    >
      <button
        type='button'
        class={css.rowThumb}
        data-open-post={post.id}
        aria-label={`Read ${post.title}`}
      >
        <img
          src={post.image}
          alt={post.alt}
          referrerPolicy='no-referrer'
          loading='lazy'
        />
      </button>

      <div class={css.rowBody}>
        <div class={css.meta}>
          <span class={css.metaCat}>{post.category}</span>
          {series ? (
            <>
              <span
                class={css.metaSep}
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
            class={css.metaSep}
            aria-hidden='true'
          >
            ·
          </span>
          <time>{post.date}</time>
          <span
            class={css.metaSep}
            aria-hidden='true'
          >
            ·
          </span>
          <span>{post.readMin} min read</span>
        </div>

        <h3 class={css.rowTitle}>
          <button
            type='button'
            data-open-post={post.id}
          >
            {post.title}
          </button>
        </h3>

        <p class={css.rowExcerpt}>{post.excerpt}</p>

        <div class={css.cardFoot}>
          <button
            type='button'
            class={css.authorBtn}
            data-pick-author={author.id}
          >
            <img
              src={author.avatar}
              alt=''
              referrerPolicy='no-referrer'
              class={`${css.avatar} ${css.xs} ${author.illustrated ? css.illus : ''}`.trim()}
            />
            <span>{author.name}</span>
          </button>
          <span class={css.footSpacer} />
          <span class={css.stat}>
            <Icon
              name='heart'
              size={13}
            />
            {post.likes}
          </span>
          <span class={css.stat}>
            <Icon
              name='chat-circle'
              size={13}
            />
            {post.comments.length}
          </span>
          <button
            type='button'
            class={`${css.iconBtn} ${css.sm}`}
            data-toggle-save={post.id}
            aria-pressed={post.saved ? 'true' : 'false'}
            aria-label={
              post.saved ? 'Remove bookmark' : 'Bookmark post'
            }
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
    <div class={css.topbar}>
      <div
        class={css.topbarLeft}
        id='blog-bar-index'
      >
        <span class={css.brand}>Blog</span>
        <nav
          class={css.tabs}
          aria-label='Blog categories'
        >
          <button
            type='button'
            class={css.tab}
            data-filter='all'
            aria-pressed='true'
            onclick={browser.selectFilter}
          >
            All
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Engineering'
            aria-pressed='false'
            onclick={browser.selectFilter}
          >
            Engineering
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Design'
            aria-pressed='false'
            onclick={browser.selectFilter}
          >
            Design
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Product'
            aria-pressed='false'
            onclick={browser.selectFilter}
          >
            Product
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Saved'
            aria-pressed='false'
            onclick={browser.selectFilter}
          >
            Saved
            <span
              class={css.tabCount}
              id='blog-saved-count'
            >
              {savedPosts.length}
            </span>
          </button>
        </nav>
      </div>

      <div
        class={css.topbarLeft}
        id='blog-bar-article'
        hidden
      >
        <button
          type='button'
          class={css.backBtn}
          id='blog-back-btn'
          onclick={browser.showIndex}
        >
          <Icon
            name='arrow-left'
            size={15}
          />
          <span>All posts</span>
        </button>
        <span
          class={css.crumb}
          id='blog-art-crumb'
        />
      </div>

      <div class={css.topbarRight}>
        <label
          class={css.searchWrap}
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
            class={css.searchInput}
            placeholder='Search posts…'
            autoComplete='off'
            oninput={browser.searchPosts}
          />
        </label>

        <div
          id='blog-art-top-actions'
          style='display:contents'
          hidden
        >
          <button
            type='button'
            class={css.iconBtn}
            id='blog-top-copy-btn'
            aria-label='Copy link to post'
            title='Copy link'
            onclick={browser.copyPostLink}
          >
            <Icon
              name='link'
              size={16}
            />
          </button>
          <button
            type='button'
            class={css.iconBtn}
            id='blog-top-save-btn'
            aria-pressed='false'
            aria-label='Bookmark post'
            title='Bookmark post'
            onclick={browser.toggleCurrentSave}
          >
            <Icon
              name='bookmark-simple'
              size={16}
            />
          </button>
          <button
            type='button'
            class={`${css.iconBtn} ${css.dangerBtn}`}
            id='blog-top-delete-btn'
            aria-label='Delete post'
            title='Delete post'
            onclick={browser.deleteCurrentPost}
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
          class={`${css.iconBtn} ${css.mobileAsideBtn}`}
          aria-label='Toggle blog sidebar'
          onclick={windowBrowser.toggleWindowAside}
        >
          <Icon
            name='list'
            size={16}
          />
        </button>

        <button
          type='button'
          class={css.primaryBtn}
          id='blog-open-composer'
          onclick={browser.showComposer}
        >
          <Icon
            name='pencil-simple'
            size={14}
          />
          <span class={css.primaryLabel}>Write post</span>
        </button>
      </div>
    </div>
  )

  const asideHead = (
    <div class={css.asideHead}>
      <span id='blog-aside-title'>Browse</span>
      <button
        type='button'
        class={`${css.iconBtn} ${css.sm} ${css.mobileAsideBtn}`}
        aria-label='Close sidebar'
        onclick={windowBrowser.closeWindowDrawers}
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const aside = (
    <div class={css.asideBody}>
      <div
        id='blog-aside-index'
        style='display:contents'
      >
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
                    class={`${css.avatar} ${css.xs} ${author.illustrated ? css.illus : ''}`.trim()}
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

      <div
        id='blog-aside-article'
        style='display:contents'
        hidden
      >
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
          <div
            class={css.asideEmpty}
            id='blog-art-details'
          />
        </section>
      </div>
    </div>
  )

  return (
    <Shell>
    <div
      class={css.root}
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
          class={css.stage}
          id='blog-view-index'
        >
          <div class={css.indexInner}>
            <div
              class={css.filterBar}
              id='blog-filter-bar'
              hidden
            >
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

            <div
              id='blog-hero-slot'
              onclick={browser.handleClick}
            >
              <section
                class={css.featured}
                aria-label='Featured post'
              >
                <button
                  type='button'
                  class={css.leadMedia}
                  data-open-post={lead.id}
                  aria-label={`Read ${lead.title}`}
                >
                  <img
                    src={lead.image}
                    alt={lead.alt}
                    referrerPolicy='no-referrer'
                  />
                </button>

                <div class={css.leadBody}>
                  <div class={css.meta}>
                    <span class={css.metaCat}>
                      Featured · {lead.category}
                    </span>
                    <span
                      class={css.metaSep}
                      aria-hidden='true'
                    >
                      ·
                    </span>
                    <time>{lead.date}</time>
                    <span
                      class={css.metaSep}
                      aria-hidden='true'
                    >
                      ·
                    </span>
                    <span>{lead.readMin} min read</span>
                  </div>

                  <h1 class={css.leadTitle}>
                    <button
                      type='button'
                      data-open-post={lead.id}
                    >
                      {lead.title}
                    </button>
                  </h1>

                  <p class={css.leadExcerpt}>{lead.excerpt}</p>

                  <div class={css.cardFoot}>
                    <button
                      type='button'
                      class={css.authorBtn}
                      data-pick-author={leadAuthor.id}
                    >
                      <img
                        src={leadAuthor.avatar}
                        alt=''
                        referrerPolicy='no-referrer'
                        class={`${css.avatar} ${css.xs} ${leadAuthor.illustrated ? css.illus : ''}`.trim()}
                      />
                      <span>{leadAuthor.name}</span>
                    </button>
                    <span class={css.footSpacer} />
                    <span class={css.stat}>
                      <Icon
                        name='heart'
                        size={13}
                      />
                      {lead.likes}
                    </span>
                    <span class={css.stat}>
                      <Icon
                        name='chat-circle'
                        size={13}
                      />
                      {lead.comments.length}
                    </span>
                    <button
                      type='button'
                      class={`${css.iconBtn} ${css.sm}`}
                      data-toggle-save={lead.id}
                      aria-pressed={lead.saved ? 'true' : 'false'}
                      aria-label={
                        lead.saved
                          ? 'Remove bookmark'
                          : 'Bookmark post'
                      }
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
                class={css.secondary}
                aria-label='Recent highlights'
              >
                {secondary.map((post) => {
                  const author =
                    AUTHORS[post.authorId] ?? AUTHORS.maya
                  return (
                    <article
                      key={post.id}
                      class={css.secCard}
                    >
                      <button
                        type='button'
                        class={css.secMedia}
                        data-open-post={post.id}
                        aria-label={`Read ${post.title}`}
                      >
                        <img
                          src={post.image}
                          alt={post.alt}
                          referrerPolicy='no-referrer'
                        />
                      </button>
                      <div class={css.meta}>
                        <span class={css.metaCat}>
                          {post.category}
                        </span>
                        <span
                          class={css.metaSep}
                          aria-hidden='true'
                        >
                          ·
                        </span>
                        <time>{post.date}</time>
                        <span
                          class={css.metaSep}
                          aria-hidden='true'
                        >
                          ·
                        </span>
                        <span>{post.readMin} min read</span>
                      </div>
                      <h2 class={css.secTitle}>
                        <button
                          type='button'
                          data-open-post={post.id}
                        >
                          {post.title}
                        </button>
                      </h2>
                      <p class={css.secExcerpt}>{post.excerpt}</p>
                      <div class={css.cardFoot}>
                        <button
                          type='button'
                          class={css.authorBtn}
                          data-pick-author={author.id}
                        >
                          <img
                            src={author.avatar}
                            alt=''
                            referrerPolicy='no-referrer'
                            class={`${css.avatar} ${css.xs} ${author.illustrated ? css.illus : ''}`.trim()}
                          />
                          <span>{author.name}</span>
                        </button>
                        <span class={css.footSpacer} />
                        <span class={css.stat}>
                          <Icon
                            name='heart'
                            size={13}
                          />
                          {post.likes}
                        </span>
                        <button
                          type='button'
                          class={`${css.iconBtn} ${css.sm}`}
                          data-toggle-save={post.id}
                          aria-pressed={post.saved ? 'true' : 'false'}
                          aria-label={
                            post.saved
                              ? 'Remove bookmark'
                              : 'Bookmark post'
                          }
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

            <div class={css.feedHead}>
              <h2 class={css.feedHeading}>
                <span id='blog-feed-title'>More posts</span>
                <span
                  class={css.feedCount}
                  id='blog-feed-count'
                >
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
                    <Icon
                      name='rows'
                      size={13}
                    />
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
                    <Icon
                      name='grid-four'
                      size={13}
                    />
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

            <div
              class={css.empty}
              id='blog-empty'
              hidden
            >
              <h3>No matching posts</h3>
              <p>Try a different category, topic, or search term.</p>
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

      <div
        class={css.modalScrim}
        id='blog-composer-modal'
        onclick={browser.dismissComposer}
        hidden
      >
        <div
          class={css.modal}
          role='dialog'
          aria-modal='true'
          aria-labelledby='blog-composer-title'
        >
          <header class={css.modalHead}>
            <h2 id='blog-composer-title'>Write a post</h2>
            <div
              class={css.modeTabs}
              role='group'
              aria-label='Composer mode'
            >
              <button
                type='button'
                data-composer-mode='edit'
                aria-pressed='true'
                onclick={browser.switchComposerMode}
              >
                Write
              </button>
              <button
                type='button'
                data-composer-mode='preview'
                aria-pressed='false'
                onclick={browser.switchComposerMode}
              >
                Preview
              </button>
            </div>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              aria-label='Close composer'
              onclick={browser.hideComposer}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>

          <form
            id='blog-composer-form'
            class={css.modalForm}
            onsubmit={browser.publishPost}
          >
            <div class={css.modalScroll}>
              <div
                id='blog-composer-edit'
                style='display:contents'
              >
                <div class={css.field}>
                  <label for='blog-in-title'>Title</label>
                  <input
                    id='blog-in-title'
                    type='text'
                    required
                    placeholder='Give your post a clear headline'
                    oninput={browser.refreshComposerStats}
                  />
                </div>

                <div class={css.field}>
                  <label for='blog-in-excerpt'>Summary</label>
                  <input
                    id='blog-in-excerpt'
                    type='text'
                    required
                    placeholder='One or two lines shown in the feed'
                  />
                </div>

                <div class={css.fieldRow}>
                  <div class={css.field}>
                    <label for='blog-in-category'>Category</label>
                    <select id='blog-in-category'>
                      <option value='Engineering'>Engineering</option>
                      <option value='Design'>Design</option>
                      <option value='Product'>Product</option>
                    </select>
                  </div>

                  <div class={css.field}>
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

                  <div class={css.field}>
                    <label for='blog-in-tags'>Tags</label>
                    <input
                      id='blog-in-tags'
                      type='text'
                      placeholder='css, performance'
                    />
                  </div>
                </div>

                <div class={css.field}>
                  <label>Cover image</label>
                  <div
                    class={css.coverPicks}
                    id='blog-cover-picks'
                  >
                    {COVER_PRESETS.map((preset, idx) => (
                      <button
                        key={preset.id}
                        type='button'
                        class={css.coverPick}
                        data-cover-url={preset.url}
                        data-cover-alt={preset.alt}
                        aria-pressed={idx === 0 ? 'true' : 'false'}
                        aria-label={preset.label}
                        title={preset.label}
                        onclick={browser.chooseCover}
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

                <div class={css.field}>
                  <label for='blog-in-body'>
                    Body (use ## Heading, &gt; Quote, - Bullet, or
                    ```code```)
                  </label>
                  <textarea
                    id='blog-in-body'
                    required
                    placeholder='Start writing your post…'
                    oninput={browser.refreshComposerStats}
                  />
                </div>
              </div>

              <div
                id='blog-composer-preview'
                class={css.previewPane}
                onclick={browser.handleClick}
                hidden
              />
            </div>

            <footer class={css.modalFoot}>
              <span
                class={css.composerStats}
                id='blog-composer-stats'
              >
                0 words · 1 min read
              </span>
              <div class={css.modalActions}>
                <button
                  type='button'
                  class={css.ghostBtn}
                  onclick={browser.hideComposer}
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  class={css.primaryBtn}
                >
                  Publish post
                </button>
              </div>
            </footer>
          </form>
        </div>
      </div>

      <div
        class={css.toast}
        id='blog-toast'
        role='status'
        aria-live='polite'
        hidden
      />
    </div>
    </Shell>
  )
}

export default BlogView
