import { Icon } from '#ui'
import { Window } from '../Window/index.tsx'
import {
  AUTHORS,
  INITIAL_ESSAYS,
  INITIAL_HIGHLIGHTS,
  INITIAL_SERIES,
  getSeriesStats,
  getTagCounts,
  serializeInitialData
} from './data.ts'

import type { JournalEssay } from './data.ts'

export const route = '/journal'

function renderStatus(essay: JournalEssay): string {
  if (essay.progress >= 100) return 'Finished'
  if (essay.progress > 0) return `${essay.progress}% read`
  return `${essay.readMin} min`
}

function renderArchiveRow(essay: JournalEssay, index: number) {
  const author = AUTHORS[essay.authorId] ?? AUTHORS.maya
  const series = essay.seriesId
    ? INITIAL_SERIES.find((s) => s.id === essay.seriesId)
    : undefined
  const num = String(index + 1).padStart(2, '0')
  const hlCount = INITIAL_HIGHLIGHTS.filter((h) => h.essayId === essay.id).length

  return (
    <article key={essay.id} class='jn-row' data-essay-card={essay.id}>
      <span class='jn-row-num' aria-hidden='true'>
        {num}
      </span>

      <button
        type='button'
        class='jn-row-thumb'
        data-open-essay={essay.id}
        aria-label={`Read ${essay.title}`}
      >
        <img src={essay.image} alt={essay.alt} referrerPolicy='no-referrer' />
      </button>

      <div class='jn-row-body'>
        <div class='jn-meta-line'>
          <span class='jn-meta-cat'>{essay.category}</span>
          {series ? (
            <>
              <span aria-hidden='true'>·</span>
              <span class='jn-meta-series'>
                {series.title} · Pt {essay.seriesPart ?? 1}
              </span>
            </>
          ) : null}
          <span aria-hidden='true'>·</span>
          <time>{essay.date}</time>
        </div>

        <h3 class='jn-row-title'>
          <button type='button' data-open-essay={essay.id}>
            {essay.title}
          </button>
        </h3>

        <p class='jn-row-deck'>{essay.subtitle}</p>

        <div class='jn-row-foot'>
          <div class='jn-byline'>
            <img
              src={author.avatar}
              alt=''
              referrerPolicy='no-referrer'
              class={`jn-avatar xs ${author.illustrated ? 'is-illus' : ''}`}
            />
            <span>{author.name}</span>
          </div>
          {essay.audioMin ? (
            <span class='jn-meta-quiet'>· {essay.audioMin}m audio</span>
          ) : null}
          {hlCount > 0 ? (
            <span class='jn-meta-quiet'>· {hlCount} note{hlCount > 1 ? 's' : ''}</span>
          ) : null}
          <span class='jn-foot-spacer' />
          <span class={`jn-read-stat ${essay.progress >= 100 ? 'is-done' : ''}`}>
            {renderStatus(essay)}
          </span>
          <button
            type='button'
            class='jn-icon-btn sm'
            data-toggle-save={essay.id}
            aria-pressed={essay.saved ? 'true' : 'false'}
            aria-label={essay.saved ? 'Remove from queue' : 'Save to queue'}
          >
            <Icon name='bookmark-simple' size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}

export function JournalView() {
  const cover = INITIAL_ESSAYS[0]
  const coverAuthor = AUTHORS[cover.authorId] ?? AUTHORS.maya
  const doubleMain = INITIAL_ESSAYS[1]
  const doubleSub = [INITIAL_ESSAYS[3], INITIAL_ESSAYS[5]]
  const featuredQuote = INITIAL_HIGHLIGHTS[0]
  const quoteEssay = INITIAL_ESSAYS.find((e) => e.id === featuredQuote.essayId) ?? cover
  const quoteAuthor = AUTHORS[quoteEssay.authorId] ?? coverAuthor

  const queueEssays = INITIAL_ESSAYS.filter((e) => e.saved)
  const queueMins = queueEssays.reduce(
    (sum, e) => sum + Math.max(0, Math.round((e.readMin * (100 - e.progress)) / 100)),
    0
  )
  const tagCounts = getTagCounts(INITIAL_ESSAYS)
  const writerList = Object.values(AUTHORS).filter((a) =>
    INITIAL_ESSAYS.some((e) => e.authorId === a.id)
  )

  return (
    <Window>
      <div
        class='journal'
        id='journal'
        data-view='index'
        data-layout='list'
        data-reader-font='serif'
        data-reader-size='md'
        data-reader-width='normal'
        data-reader-tone='default'
        data-zen='false'
      >
        <div
          id='journal-payload'
          hidden
          data-json={serializeInitialData()}
        />

        <section class='jn-stage' aria-label='Journal publication and reader'>
          {/* INDEX VIEW */}
          <div class='jn-view' id='jn-view-index'>
            <header class='jn-bar'>
              <div class='jn-tabs' role='tablist' aria-label='Filter essays'>
                <button
                  type='button'
                  class='jn-tab'
                  role='tab'
                  data-index-filter='all'
                  data-active='true'
                  aria-selected='true'
                >
                  All
                </button>
                <button
                  type='button'
                  class='jn-tab'
                  role='tab'
                  data-index-filter='Design'
                  data-active='false'
                  aria-selected='false'
                >
                  Design
                </button>
                <button
                  type='button'
                  class='jn-tab'
                  role='tab'
                  data-index-filter='Engineering'
                  data-active='false'
                  aria-selected='false'
                >
                  Engineering
                </button>
                <button
                  type='button'
                  class='jn-tab'
                  role='tab'
                  data-index-filter='Craft'
                  data-active='false'
                  aria-selected='false'
                >
                  Craft
                </button>
                <button
                  type='button'
                  class='jn-tab'
                  role='tab'
                  data-index-filter='Saved'
                  data-active='false'
                  aria-selected='false'
                >
                  Saved
                </button>
              </div>

              <div class='jn-bar-right'>
                <select
                  id='jn-length-select'
                  class='jn-length-select'
                  aria-label='Filter by reading length'
                >
                  <option value='any'>Any length</option>
                  <option value='short'>Quick ≤ 5 min</option>
                  <option value='long'>Long read 7+ min</option>
                  <option value='audio'>Audio edition</option>
                </select>

                <button
                  type='button'
                  class='jn-primary-btn jn-write-btn'
                  data-action='open-studio'
                  aria-label='Write essay'
                  title='Write essay'
                >
                  <Icon name='pencil-simple' size={14} />
                  <span>Write</span>
                </button>

                <button
                  type='button'
                  class='jn-icon-btn jn-mobile-shelf-btn'
                  data-action='open-shelf'
                  aria-label='Open reading shelf'
                >
                  <Icon name='books' size={16} />
                </button>
              </div>
            </header>

            <div class='jn-scroll' id='jn-index-scroll'>
              <div class='jn-index-inner'>
                {/* EDITION MASTHEAD */}
                <header class='jn-masthead'>
                  <div class='jn-mh-kicker'>
                    <span>Volume IV · Issue 14 · December 2026</span>
                    <span id='jn-edition-meta'>Audio + Print · {INITIAL_ESSAYS.length} essays</span>
                  </div>
                  <div class='jn-mh-row'>
                    <div class='jn-mh-copy'>
                      <h1>Journal</h1>
                      <p>
                        Long-form essays on surface craft, readable systems, and unhurried web
                        engineering.
                      </p>
                    </div>
                    <button
                      type='button'
                      class='jn-ghost-btn'
                      id='jn-subscribe-btn'
                      aria-pressed='false'
                    >
                      Subscribe to issue
                    </button>
                  </div>
                  <div class='jn-active-filter' id='jn-active-filter-bar' hidden>
                    <span id='jn-active-filter-label' />
                    <button type='button' id='jn-clear-filters-btn'>
                      Clear filter
                    </button>
                  </div>
                </header>

                {/* EDITORIAL SHOWCASE (Hidden while searching/filtering) */}
                <div class='jn-showcase' id='jn-editorial-showcase'>
                  {/* ACT I: COVER STORY */}
                  <article
                    class='jn-cover'
                    id='jn-cover-spread'
                    data-essay-card={cover.id}
                  >
                    <button
                      type='button'
                      class='jn-cover-media'
                      data-open-essay={cover.id}
                      aria-label={`Read cover essay: ${cover.title}`}
                    >
                      <img src={cover.image} alt={cover.alt} referrerPolicy='no-referrer' />
                    </button>

                    <div class='jn-cover-placard'>
                      <div class='jn-meta-line'>
                        <span class='jn-meta-cat'>Cover Story</span>
                        <span aria-hidden='true'>·</span>
                        <span>{cover.category}</span>
                        <span aria-hidden='true'>·</span>
                        <span>{cover.readMin} min</span>
                      </div>

                      <h2 class='jn-cover-title'>
                        <button type='button' data-open-essay={cover.id}>
                          {cover.title}
                        </button>
                      </h2>

                      <p class='jn-cover-deck'>{cover.subtitle}</p>

                      <div class='jn-cover-byline'>
                        <img
                          src={coverAuthor.avatar}
                          alt=''
                          referrerPolicy='no-referrer'
                          class='jn-avatar sm'
                        />
                        <div class='jn-byline-copy'>
                          <strong>{coverAuthor.name}</strong>
                          <span>
                            {coverAuthor.role} · {cover.date}
                          </span>
                        </div>
                      </div>

                      <div class='jn-progress-track' aria-hidden='true'>
                        <span
                          class='jn-progress-fill'
                          style={{ transform: `scaleX(${cover.progress / 100})` }}
                        />
                      </div>

                      <div class='jn-cover-actions'>
                        <button
                          type='button'
                          class='jn-primary-btn'
                          data-open-essay={cover.id}
                        >
                          <span>Continue · {cover.progress}%</span>
                          <Icon name='arrow-right' size={13} />
                        </button>
                        {cover.audioMin ? (
                          <button
                            type='button'
                            class='jn-ghost-btn'
                            data-listen-essay={cover.id}
                          >
                            <Icon name='speaker-high' size={13} />
                            <span>Listen · {cover.audioMin}m</span>
                          </button>
                        ) : null}
                        <span class='jn-foot-spacer' />
                        <button
                          type='button'
                          class='jn-icon-btn sm'
                          data-toggle-save={cover.id}
                          aria-pressed={cover.saved ? 'true' : 'false'}
                          aria-label='Save cover story to queue'
                        >
                          <Icon name='bookmark-simple' size={15} />
                        </button>
                      </div>
                    </div>
                  </article>

                  {/* ACT II: CURATED DOUBLE FEATURE */}
                  <section class='jn-band' aria-label='From this issue'>
                    <div class='jn-band-head'>
                      <span class='jn-kicker'>From this issue</span>
                      <span class='jn-band-sub'>Selected long reads & audio dispatches</span>
                    </div>

                    <div class='jn-double' id='jn-double-spread'>
                      <article class='jn-feat-main' data-essay-card={doubleMain.id}>
                        <button
                          type='button'
                          class='jn-feat-media'
                          data-open-essay={doubleMain.id}
                        >
                          <img
                            src={doubleMain.image}
                            alt={doubleMain.alt}
                            referrerPolicy='no-referrer'
                          />
                        </button>
                        <div class='jn-meta-line'>
                          <span class='jn-meta-cat'>{doubleMain.category}</span>
                          <span aria-hidden='true'>·</span>
                          <span>Layout Physics · Pt 1</span>
                          <span aria-hidden='true'>·</span>
                          <span>{doubleMain.readMin} min</span>
                        </div>
                        <h3 class='jn-feat-title'>
                          <button type='button' data-open-essay={doubleMain.id}>
                            {doubleMain.title}
                          </button>
                        </h3>
                        <p class='jn-feat-deck'>{doubleMain.subtitle}</p>
                        <div class='jn-byline'>
                          <img
                            src={AUTHORS[doubleMain.authorId].avatar}
                            alt=''
                            referrerPolicy='no-referrer'
                            class='jn-avatar xs'
                          />
                          <span>{AUTHORS[doubleMain.authorId].name}</span>
                          <span class='jn-meta-quiet'>· {doubleMain.audioMin}m audio</span>
                        </div>
                      </article>

                      <div class='jn-feat-stack'>
                        {doubleSub.map((item) => {
                          const auth = AUTHORS[item.authorId] ?? AUTHORS.maya
                          const ser = INITIAL_SERIES.find((s) => s.id === item.seriesId)
                          return (
                            <article
                              key={item.id}
                              class='jn-feat-side'
                              data-essay-card={item.id}
                            >
                              <div class='jn-feat-side-copy'>
                                <div class='jn-meta-line'>
                                  <span class='jn-meta-cat'>{item.category}</span>
                                  {ser ? (
                                    <>
                                      <span aria-hidden='true'>·</span>
                                      <span>
                                        {ser.title} · Pt {item.seriesPart ?? 1}
                                      </span>
                                    </>
                                  ) : null}
                                </div>
                                <h4>
                                  <button type='button' data-open-essay={item.id}>
                                    {item.title}
                                  </button>
                                </h4>
                                <p>{item.subtitle}</p>
                                <div class='jn-feat-side-meta'>
                                  <span>{auth.name}</span>
                                  <span aria-hidden='true'>·</span>
                                  <span>{item.readMin} min</span>
                                  {item.progress > 0 ? (
                                    <>
                                      <span aria-hidden='true'>·</span>
                                      <span class='jn-read-stat'>{renderStatus(item)}</span>
                                    </>
                                  ) : null}
                                </div>
                              </div>
                              <button
                                type='button'
                                class='jn-feat-side-thumb'
                                data-open-essay={item.id}
                                aria-label={`Read ${item.title}`}
                              >
                                <img
                                  src={item.image}
                                  alt={item.alt}
                                  referrerPolicy='no-referrer'
                                />
                              </button>
                            </article>
                          )
                        })}
                      </div>
                    </div>
                  </section>

                  {/* ACT III: READING SERIES DOSSIERS */}
                  <section class='jn-band' aria-label='Reading series'>
                    <div class='jn-band-head'>
                      <span class='jn-kicker'>Reading series</span>
                      <span class='jn-band-sub'>Structured multi-part anthologies</span>
                    </div>
                    <div class='jn-series-grid' id='jn-series-band'>
                      {INITIAL_SERIES.map((ser) => {
                        const st = getSeriesStats(ser, INITIAL_ESSAYS)
                        return (
                          <button
                            key={ser.id}
                            type='button'
                            class='jn-series-card'
                            data-pick-series={ser.id}
                          >
                            <div class='jn-ser-top'>
                              <span class='jn-ser-roman'>{ser.roman}</span>
                              <span class='jn-ser-meta'>
                                {st.count} essays · {st.totalMin}m
                              </span>
                            </div>
                            <h3>{ser.title}</h3>
                            <p>{ser.subtitle}</p>
                            <div class='jn-ser-foot'>
                              <div class='jn-progress-track' aria-hidden='true'>
                                <span
                                  class='jn-progress-fill'
                                  style={{ transform: `scaleX(${st.avgProgress / 100})` }}
                                />
                              </div>
                              <span>{st.avgProgress}% complete</span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </section>

                  {/* ACT IV: NOTABLE PASSAGE INTERLUDE */}
                  <section class='jn-quote-interlude' id='jn-quote-interlude'>
                    <span class='jn-kicker'>Notable passage from {quoteEssay.issue}</span>
                    <blockquote>
                      <button
                        type='button'
                        data-open-essay={quoteEssay.id}
                        data-jump-to-block={featuredQuote.blockId}
                      >
                        “{featuredQuote.excerpt}”
                      </button>
                    </blockquote>
                    <cite>
                      {quoteAuthor.name} · <em>{quoteEssay.title}</em>
                    </cite>
                  </section>
                </div>

                {/* ACT V: ARCHIVE LEDGER */}
                <section class='jn-band' aria-label='Essay archive'>
                  <div class='jn-band-head'>
                    <div class='jn-band-head-left'>
                      <span class='jn-kicker' id='jn-archive-heading'>
                        Archive & dispatches
                      </span>
                      <span class='jn-band-sub' id='jn-issue-meta'>
                        {INITIAL_ESSAYS.length} essays
                      </span>
                    </div>
                    <div class='jn-layout-switch' role='group' aria-label='Archive layout'>
                      <button
                        type='button'
                        class='jn-icon-btn sm'
                        data-set-layout='list'
                        aria-pressed='true'
                        aria-label='List layout'
                      >
                        <Icon name='rows' size={15} />
                      </button>
                      <button
                        type='button'
                        class='jn-icon-btn sm'
                        data-set-layout='grid'
                        aria-pressed='false'
                        aria-label='Grid layout'
                      >
                        <Icon name='squares-four' size={15} />
                      </button>
                    </div>
                  </div>

                  <div class='jn-ledger' id='jn-essay-list'>
                    {INITIAL_ESSAYS.map((essay, idx) => renderArchiveRow(essay, idx))}
                  </div>

                  <p class='jn-empty' id='jn-index-empty' hidden>
                    No essays match this combination of filters.
                  </p>
                </section>

                {/* ACT VI: CONTRIBUTING WRITERS */}
                <section class='jn-band' id='jn-writers-band' aria-label='Contributing writers'>
                  <div class='jn-band-head'>
                    <span class='jn-kicker'>Contributing writers</span>
                    <span class='jn-band-sub'>Follow essayists for new dispatches</span>
                  </div>
                  <div class='jn-writers-grid' id='jn-writers-list'>
                    {writerList.map((w) => {
                      const count = INITIAL_ESSAYS.filter((e) => e.authorId === w.id).length
                      return (
                        <div key={w.id} class='jn-writer-row'>
                          <img
                            src={w.avatar}
                            alt=''
                            referrerPolicy='no-referrer'
                            class={`jn-avatar sm ${w.illustrated ? 'is-illus' : ''}`}
                          />
                          <div class='jn-writer-copy'>
                            <strong>{w.name}</strong>
                            <span>
                              {w.role} · {count} {count === 1 ? 'essay' : 'essays'}
                            </span>
                          </div>
                          <button
                            type='button'
                            class='jn-follow-btn sm'
                            data-follow-author={w.id}
                            aria-pressed='false'
                          >
                            Follow
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </section>
              </div>
            </div>
          </div>

          {/* ARTICLE READER VIEW */}
          <div class='jn-view' id='jn-view-article' hidden>
            <div class='jn-read-bar' aria-hidden='true'>
              <span class='jn-read-bar-fill' id='jn-read-progress-fill' />
            </div>

            <header class='jn-bar'>
              <div class='jn-bar-left'>
                <button type='button' class='jn-back-btn' id='jn-back-index-btn'>
                  <Icon name='arrow-left' size={15} />
                  <span>Journal</span>
                </button>
                <span class='jn-bar-sep' aria-hidden='true'>
                  /
                </span>
                <span class='jn-bar-crumb' id='jn-art-crumb'>
                  Issue 14 · Design
                </span>
              </div>

              <div class='jn-bar-right'>
                <button
                  type='button'
                  class='jn-ghost-btn'
                  id='jn-listen-btn'
                  aria-pressed='false'
                >
                  <Icon name='speaker-high' size={14} />
                  <span>Listen</span>
                </button>

                <button
                  type='button'
                  class='jn-icon-btn'
                  id='jn-type-btn'
                  aria-expanded='false'
                  aria-label='Typography settings'
                  title='Typography & reading tone'
                >
                  <Icon name='text-aa' size={16} />
                </button>

                <button
                  type='button'
                  class='jn-icon-btn'
                  id='jn-art-save-btn'
                  aria-pressed='false'
                  aria-label='Save essay'
                >
                  <Icon name='bookmark-simple' size={15} />
                </button>

                <button
                  type='button'
                  class='jn-icon-btn jn-zen-desktop'
                  id='jn-zen-btn'
                  aria-pressed='false'
                  aria-label='Toggle focus reading'
                  title='Focus reading (F)'
                >
                  <Icon name='sidebar-simple' size={16} />
                </button>

                <button
                  type='button'
                  class='jn-icon-btn jn-mobile-shelf-btn'
                  data-action='open-shelf'
                  aria-label='Open outline and notes'
                >
                  <Icon name='list-bullets' size={16} />
                </button>
              </div>
            </header>

            <div class='jn-audio-bar' id='jn-audio-bar' hidden>
              <button
                type='button'
                class='jn-ab-play'
                id='jn-audio-toggle'
                aria-label='Play or pause audio edition'
              >
                <Icon name='pause' size={13} />
              </button>
              <button type='button' class='jn-ab-skip' id='jn-audio-back' aria-label='Back 15 seconds'>
                −15
              </button>
              <button type='button' class='jn-ab-skip' id='jn-audio-fwd' aria-label='Forward 15 seconds'>
                +15
              </button>
              <div class='jn-ab-meta'>
                <strong id='jn-audio-title'>Audio edition</strong>
                <span id='jn-audio-time'>00:00 / 07:00</span>
              </div>
              <div
                class='jn-ab-track'
                id='jn-audio-track'
                role='slider'
                aria-label='Audio progress'
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={0}
                tabIndex={0}
              >
                <span class='jn-ab-fill' id='jn-audio-fill' />
              </div>
              <button type='button' class='jn-ab-speed' id='jn-audio-speed' title='Playback speed'>
                1×
              </button>
              <button
                type='button'
                class='jn-icon-btn sm'
                id='jn-audio-close'
                aria-label='Close audio bar'
              >
                <Icon name='x' size={14} />
              </button>
            </div>

            <div class='jn-scroll' id='jn-article-scroll'>
              <article class='jn-article' id='jn-article-body' />
            </div>
          </div>
        </section>

        {/* RIGHT READING SHELF */}
        <aside class='jn-shelf' id='jn-shelf' aria-label='Reading shelf and notes'>
          <header class='jn-shelf-head'>
            <div class='jn-shelf-tabs' id='jn-index-ctx-tabs' role='tablist'>
              <button
                type='button'
                class='jn-stab'
                role='tab'
                data-shelf-tab='queue'
                data-active='true'
                aria-selected='true'
              >
                Queue
              </button>
              <button
                type='button'
                class='jn-stab'
                role='tab'
                data-shelf-tab='notes'
                data-active='false'
                aria-selected='false'
              >
                Notes <span class='jn-tab-num' id='jn-notes-count'>{INITIAL_HIGHLIGHTS.length}</span>
              </button>
              <button
                type='button'
                class='jn-stab'
                role='tab'
                data-shelf-tab='topics'
                data-active='false'
                aria-selected='false'
              >
                Topics
              </button>
            </div>

            <div class='jn-shelf-tabs' id='jn-art-ctx-tabs' role='tablist' hidden>
              <button
                type='button'
                class='jn-stab'
                role='tab'
                data-art-tab='outline'
                data-active='true'
                aria-selected='true'
              >
                Outline
              </button>
              <button
                type='button'
                class='jn-stab'
                role='tab'
                data-art-tab='notes'
                data-active='false'
                aria-selected='false'
              >
                Notes
              </button>
              <button
                type='button'
                class='jn-stab'
                role='tab'
                data-art-tab='responses'
                data-active='false'
                aria-selected='false'
              >
                Responses
              </button>
            </div>

            <button
              type='button'
              class='jn-icon-btn sm jn-mobile-close'
              data-action='close-shelf'
              aria-label='Close shelf'
            >
              <Icon name='x' size={14} />
            </button>
          </header>

          <div class='jn-shelf-search'>
            <div class='jn-search'>
              <Icon name='magnifying-glass' size={13} />
              <input
                id='jn-search-input'
                type='search'
                placeholder='Search essays, series & notes…'
                aria-label='Search essays'
              />
            </div>
          </div>

          <div class='jn-shelf-scroll' id='jn-shelf-index-body'>
            <div class='jn-spanel' id='jn-sp-queue'>
              <div class='jn-sp-head'>
                <span>Reading queue</span>
                <span class='jn-sp-meta' id='jn-queue-mins'>
                  {queueMins} min left
                </span>
              </div>
              <div class='jn-queue-list' id='jn-queue-list' />
            </div>

            <div class='jn-spanel' id='jn-sp-notes' hidden>
              <div class='jn-sp-head'>
                <span>Highlight notebook</span>
                <button type='button' class='jn-sp-action' id='jn-export-md-btn'>
                  Copy .md
                </button>
              </div>
              <div class='jn-color-filters' role='group' aria-label='Filter highlights by color'>
                <button type='button' data-hl-filter='all' aria-pressed='true'>
                  All
                </button>
                <button type='button' data-hl-filter='amber' aria-pressed='false'>
                  <span class='jn-swatch is-amber' />
                </button>
                <button type='button' data-hl-filter='sage' aria-pressed='false'>
                  <span class='jn-swatch is-sage' />
                </button>
                <button type='button' data-hl-filter='slate' aria-pressed='false'>
                  <span class='jn-swatch is-slate' />
                </button>
              </div>
              <div class='jn-notes-list' id='jn-global-notes-list' />
            </div>

            <div class='jn-spanel' id='jn-sp-topics' hidden>
              <div class='jn-sp-head'>
                <span>Browse by topic</span>
              </div>
              <div class='jn-topics-list' id='jn-topics-list'>
                {tagCounts.map((t) => (
                  <button
                    key={t.tag}
                    type='button'
                    class='jn-topic-row'
                    data-pick-tag={t.tag}
                  >
                    <span>#{t.tag}</span>
                    <span class='jn-topic-n'>{t.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div class='jn-shelf-scroll' id='jn-shelf-art-body' hidden>
            <div class='jn-spanel' id='jn-ap-outline'>
              <div class='jn-sp-head'>
                <span>On this page</span>
                <span class='jn-sp-meta' id='jn-art-pct-meta'>
                  0% read
                </span>
              </div>
              <nav class='jn-outline' id='jn-outline-list' aria-label='Essay outline' />
            </div>

            <div class='jn-spanel' id='jn-ap-notes' hidden>
              <div class='jn-sp-head'>
                <span>Margin notes</span>
                <button type='button' class='jn-sp-action' id='jn-export-art-md-btn'>
                  Copy .md
                </button>
              </div>
              <div class='jn-notes-list' id='jn-art-notes-list' />
            </div>

            <div class='jn-spanel' id='jn-ap-responses' hidden>
              <div class='jn-sp-head'>
                <span>Reader responses</span>
              </div>
              <div class='jn-responses-list' id='jn-responses-list' />
              <form class='jn-resp-form' id='jn-resp-form'>
                <textarea
                  id='jn-resp-input'
                  rows={2}
                  placeholder='Add a thoughtful response…'
                  aria-label='Write a response'
                />
                <button type='submit' class='jn-primary-btn sm'>
                  Post response
                </button>
              </form>
            </div>
          </div>
        </aside>

        {/* TYPOGRAPHY & READING TONE POPOVER */}
        <div class='jn-type-pop' id='jn-type-pop' hidden>
          <div class='jn-tp-group'>
            <span>Typeface</span>
            <div class='jn-tp-row'>
              <button type='button' data-set-font='serif' aria-pressed='true'>
                Serif
              </button>
              <button type='button' data-set-font='sans' aria-pressed='false'>
                Sans
              </button>
            </div>
          </div>
          <div class='jn-tp-group'>
            <span>Size</span>
            <div class='jn-tp-row'>
              <button type='button' data-set-size='sm' aria-pressed='false'>
                S
              </button>
              <button type='button' data-set-size='md' aria-pressed='true'>
                M
              </button>
              <button type='button' data-set-size='lg' aria-pressed='false'>
                L
              </button>
              <button type='button' data-set-size='xl' aria-pressed='false'>
                XL
              </button>
            </div>
          </div>
          <div class='jn-tp-group'>
            <span>Measure</span>
            <div class='jn-tp-row'>
              <button type='button' data-set-width='narrow' aria-pressed='false'>
                Narrow
              </button>
              <button type='button' data-set-width='normal' aria-pressed='true'>
                Normal
              </button>
              <button type='button' data-set-width='wide' aria-pressed='false'>
                Wide
              </button>
            </div>
          </div>
          <div class='jn-tp-group'>
            <span>Reading tone</span>
            <div class='jn-tp-row'>
              <button type='button' data-set-tone='default' aria-pressed='true'>
                Default
              </button>
              <button type='button' data-set-tone='sepia' aria-pressed='false'>
                Sepia
              </button>
              <button type='button' data-set-tone='contrast' aria-pressed='false'>
                Crisp
              </button>
            </div>
          </div>
        </div>

        {/* WRITING STUDIO MODAL */}
        <div class='jn-modal-scrim' id='jn-studio-modal' hidden>
          <div
            class='jn-studio'
            role='dialog'
            aria-modal='true'
            aria-labelledby='jn-studio-title'
          >
            <header class='jn-studio-head'>
              <div class='jn-st-left'>
                <h3 id='jn-studio-title'>Write essay</h3>
                <span class='jn-st-stats' id='jn-studio-stats'>
                  0 words · 1 min read
                </span>
              </div>
              <div class='jn-st-right'>
                <div class='jn-st-tabs' role='tablist'>
                  <button type='button' data-studio-mode='edit' data-active='true'>
                    Edit
                  </button>
                  <button type='button' data-studio-mode='preview' data-active='false'>
                    Preview
                  </button>
                </div>
                <button
                  type='button'
                  class='jn-icon-btn sm'
                  data-close-studio
                  aria-label='Close writing studio'
                >
                  <Icon name='x' size={15} />
                </button>
              </div>
            </header>

            <form id='jn-studio-form' class='jn-studio-body'>
              <div class='jn-st-edit' id='jn-st-edit'>
                <input
                  id='jn-st-title'
                  class='jn-st-title-input'
                  type='text'
                  placeholder='Essay headline…'
                  required
                />
                <input
                  id='jn-st-sub'
                  class='jn-st-sub-input'
                  type='text'
                  placeholder='Short subtitle or deck summarizing the argument…'
                />
                <div class='jn-st-meta-row'>
                  <select id='jn-st-cat' aria-label='Category'>
                    <option value='Design'>Design</option>
                    <option value='Engineering'>Engineering</option>
                    <option value='Craft'>Craft</option>
                  </select>
                  <select id='jn-st-series' aria-label='Series'>
                    <option value=''>Standalone essay</option>
                    {INITIAL_SERIES.map((s) => (
                      <option key={s.id} value={s.id}>
                        Series: {s.title}
                      </option>
                    ))}
                  </select>
                  <input
                    id='jn-st-tags'
                    type='text'
                    placeholder='Topics (comma separated)'
                  />
                </div>
                <textarea
                  id='jn-st-content'
                  rows={10}
                  placeholder={
                    'Start writing… separate paragraphs with a blank line.\nUse "## Heading" for sections and "> Quote" for pull quotes.'
                  }
                  required
                />
              </div>

              <div class='jn-st-preview' id='jn-st-preview' hidden />

              <footer class='jn-studio-foot'>
                <button type='button' class='jn-ghost-btn' data-close-studio>
                  Cancel
                </button>
                <button type='submit' class='jn-primary-btn'>
                  Publish essay
                </button>
              </footer>
            </form>
          </div>
        </div>

        {/* COLOR-CODED HIGHLIGHT & MARGIN NOTE DIALOG */}
        <div class='jn-modal-scrim' id='jn-note-modal' hidden>
          <div
            class='jn-note-modal'
            role='dialog'
            aria-modal='true'
            aria-labelledby='jn-nm-title'
          >
            <header class='jn-modal-head'>
              <h3 id='jn-nm-title'>Save highlight & note</h3>
              <button
                type='button'
                class='jn-icon-btn sm'
                id='jn-nm-close'
                aria-label='Close note dialog'
              >
                <Icon name='x' size={14} />
              </button>
            </header>
            <blockquote id='jn-nm-excerpt' />
            <div class='jn-hl-colors' role='group' aria-label='Highlight ink'>
              <span>Ink</span>
              <button type='button' data-hl-color='amber' aria-pressed='true'>
                <span class='jn-swatch is-amber' />
                Amber
              </button>
              <button type='button' data-hl-color='sage' aria-pressed='false'>
                <span class='jn-swatch is-sage' />
                Sage
              </button>
              <button type='button' data-hl-color='slate' aria-pressed='false'>
                <span class='jn-swatch is-slate' />
                Slate
              </button>
            </div>
            <form id='jn-nm-form' class='jn-modal-form'>
              <textarea
                id='jn-nm-input'
                rows={3}
                placeholder='Optional personal margin note…'
              />
              <div class='jn-modal-actions'>
                <button type='button' class='jn-ghost-btn' id='jn-nm-cancel'>
                  Cancel
                </button>
                <button type='submit' class='jn-primary-btn'>
                  Save highlight
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class='jn-drawer-scrim' id='jn-drawer-scrim' hidden />
        <div class='jn-toast' id='jn-toast' role='status' aria-live='polite' hidden />
      </div>
    </Window>
  )
}

export default JournalView
