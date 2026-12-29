import { Icon } from '#ui'

import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { Aside } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { Hero } from './Hero/index.tsx'
import { PostRowCard } from './PostCard/index.tsx'
import { getBlogAuthors, getBlogPosts, getBlogSeries } from './api.ts'
import {
  buildBlogHref,
  describeBlogFilters,
  parseBlogQuery
} from './query.ts'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'
import { filterPosts, sortPosts } from './utils.ts'

export const route = '/blog'

export async function BlogView() {
  const query = parseBlogQuery()
  const [authors, allPosts, allSeries] = await Promise.all([
    getBlogAuthors(),
    getBlogPosts(),
    getBlogSeries()
  ])
  const seriesById = new Map(allSeries.map((entry) => [entry.id, entry]))
  const ordered = sortPosts(allPosts, 'latest')
  const filtered = sortPosts(
    filterPosts(
      ordered,
      query.filter,
      query.q,
      query.tag,
      query.series,
      query.author
    ),
    query.sort
  )
  const activeFilters = describeBlogFilters(query)
  const showHero = activeFilters.length === 0 && query.sort === 'latest'
  const lead = showHero ? filtered[0] : undefined
  const leadAuthor = lead
    ? (authors[lead.authorId] ?? Object.values(authors)[0])
    : undefined
  const secondary = showHero ? filtered.slice(1, 3) : []
  const feedPosts = showHero ? filtered.slice(3) : filtered
  const savedPosts = ordered.filter((post) => post.saved)

  return (
    <Shell>
      <div
        class={css.root}
        id='blog'
        data-view='index'
        onload={browser.setupBlog}
      >
        <Window
          header={
            <Topbar
              savedCount={savedPosts.length}
              mode='index'
              query={query}
            />
          }
          context={
            <WindowContext
              label='Browse sidebar'
              title='Browse'
              titleId='blog-aside-title'
            >
              <Aside mode='index' query={query} />
            </WindowContext>
          }
        >
          <div class={css.stage} id='blog-view-index'>
            <div class={css.indexInner}>
              {activeFilters.length > 0 ? (
                <div class={css.filterBar} id='blog-filter-bar'>
                  <span id='blog-filter-summary'>
                    Filtered by: <strong>{activeFilters.join(' · ')}</strong>
                  </span>
                  <a
                    href='/blog'
                    class={css.textBtn}
                    id='blog-clear-filters'
                  >
                    Clear filters
                  </a>
                </div>
              ) : null}

              {lead && leadAuthor ? (
                <Hero
                  lead={lead}
                  leadAuthor={leadAuthor}
                  secondary={secondary}
                  query={query}
                />
              ) : null}

              <div class={css.feedHead}>
                <h2 class={css.feedHeading}>
                  <span id='blog-feed-title'>
                    {showHero ? 'More posts' : 'Matching posts'}
                  </span>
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
                    <option value='latest' selected={query.sort === 'latest'}>
                      Latest
                    </option>
                    <option value='popular' selected={query.sort === 'popular'}>
                      Most liked
                    </option>
                    <option
                      value='discussed'
                      selected={query.sort === 'discussed'}
                    >
                      Most discussed
                    </option>
                  </select>

                  <div
                    class={css.layoutToggle}
                    role='group'
                    aria-label='Feed layout'
                  >
                    <a
                      href={buildBlogHref(query, { layout: 'list' })}
                      class={css.layoutBtn}
                      aria-pressed={query.layout === 'list' ? 'true' : 'false'}
                      aria-label='List layout'
                      title='List layout'
                    >
                      <Icon name='rows' size={13} />
                    </a>
                    <a
                      href={buildBlogHref(query, { layout: 'grid' })}
                      class={css.layoutBtn}
                      aria-pressed={query.layout === 'grid' ? 'true' : 'false'}
                      aria-label='Grid layout'
                      title='Grid layout'
                    >
                      <Icon name='grid-four' size={13} />
                    </a>
                  </div>
                </div>
              </div>

              {feedPosts.length > 0 ? (
                <div
                  class={css.list}
                  id='blog-post-list'
                  data-layout={query.layout}
                  onclick={browser.handleClick}
                >
                  {feedPosts.map((post) => {
                    const author =
                      authors[post.authorId] ?? Object.values(authors)[0]
                    const series = post.seriesId
                      ? seriesById.get(post.seriesId)
                      : undefined
                    return (
                      <PostRowCard
                        post={post}
                        author={author}
                        series={series}
                        query={query}
                      />
                    )
                  })}
                </div>
              ) : (
                <div class={css.empty} id='blog-empty'>
                  <h3>No matching posts</h3>
                  <p>Try a different category, topic, or search term.</p>
                  <a href='/blog' class={css.ghostBtn}>
                    Clear filters
                  </a>
                </div>
              )}
            </div>
          </div>
        </Window>

        <Composer />
      </div>
    </Shell>
  )
}

export default BlogView
