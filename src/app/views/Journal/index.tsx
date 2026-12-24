import { Icon } from '#ui'
import { Window } from '../Window/index.tsx'
import {
  AUTHORS,
  INITIAL_ESSAYS,
  INITIAL_HIGHLIGHTS,
  getTagCounts,
  serializeInitialData
} from './data.ts'

import type { JournalEssay } from './data.ts'

export const route = '/journal'

function renderEssayRow(essay: JournalEssay) {
  const author = AUTHORS[essay.authorId] ?? AUTHORS.maya
  const statusText =
    essay.progress >= 100
      ? 'Finished'
      : essay.progress > 0
        ? `${essay.progress}% read`
        : `${essay.readMin} min`

  return (
    <article
      key={essay.id}
      class='jn-row'
      data-essay-card={essay.id}
    >
      <button
        type='button'
        class='jn-row-thumb'
        data-open-essay={essay.id}
        aria-label={`Read ${essay.title}`}
      >
        <img
          src={essay.image}
          alt={essay.alt}
          referrerPolicy='no-referrer'
        />
      </button>

      <div class='jn-row-body'>
        <div class='jn-meta-line'>
          <span class='jn-meta-cat'>{essay.category}</span>
          <span aria-hidden='true'>·</span>
          <span>{essay.issue}</span>
          <span aria-hidden='true'>·</span>
          <time>{essay.date}</time>
        </div>

        <h3 class='jn-row-title'>
          <button
            type='button'
            data-open-essay={essay.id}
          >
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
          <span class='jn-foot-spacer' />
          <span class={`jn-read-stat ${essay.progress >= 100 ? 'is-done' : ''}`}>
            {statusText}
          </span>
          <button
            type='button'
            class='jn-icon-btn sm'
            data-toggle-save={essay.id}
            aria-pressed={essay.saved ? 'true' : 'false'}
            aria-label={essay.saved ? 'Remove from queue' : 'Save to queue'}
            title={essay.saved ? 'Saved in queue' : 'Save to queue'}
          >
            <Icon name='bookmark-simple' size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}

export function JournalView() {
  const lead = INITIAL_ESSAYS[0]
  const rest = INITIAL_ESSAYS.slice(1)
  const leadAuthor = AUTHORS[lead.authorId] ?? AUTHORS.maya
  const queueEssays = INITIAL_ESSAYS.filter((e) => e.saved)
  const queueMins = queueEssays.reduce(
    (sum, e) => sum + Math.max(1, Math.round((e.readMin * (100 - e.progress)) / 100)),
    0
  )
  const tagCounts = getTagCounts(INITIAL_ESSAYS)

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
        data-zen='false'
        data-panel='open'
      >
        <div
          id='journal-payload'
          hidden
          data-json={serializeInitialData()}
        />

        <section
          class='jn-stage'
          aria-label='Journal publication and reader'
        >
          {/* INDEX VIEW */}
          <div class='jn-view' id='jn-view-index'>
            <header class='jn-bar'>
              <div
                class='jn-tabs'
                role='tablist'
                aria-label='Filter essays'
              >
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
                <div class='jn-layout-switch' role='group' aria-label='Index layout'>
                  <button
                    type='button'
                    class='jn-icon-btn sm'
                    data-set-layout='list'
                    aria-pressed='true'
                    aria-label='List layout'
                    title='List layout'
                  >
                    <Icon name='rows' size={15} />
                  </button>
                  <button
                    type='button'
                    class='jn-icon-btn sm'
                    data-set-layout='grid'
                    aria-pressed='false'
                    aria-label='Grid layout'
                    title='Grid layout'
                  >
                    <Icon name='squares-four' size={15} />
                  </button>
                </div>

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
                <div class='jn-masthead'>
                  <div class='jn-mh-copy'>
                    <h1>Journal</h1>
                    <p>Unhurried essays on surface craft, readable systems, and calm web engineering.</p>
                  </div>
                  <div class='jn-mh-meta'>
                    <span id='jn-issue-meta'>Issue 14 · {INITIAL_ESSAYS.length} essays</span>
                    <button
                      type='button'
                      class='jn-clear-tag'
                      id='jn-clear-tag-btn'
                      hidden
                    />
                  </div>
                </div>

                <article
                  class='jn-lead'
                  id='jn-lead-card'
                  data-essay-card={lead.id}
                >
                  <button
                    type='button'
                    class='jn-lead-media'
                    data-open-essay={lead.id}
                    aria-label={`Read ${lead.title}`}
                  >
                    <img
                      src={lead.image}
                      alt={lead.alt}
                      referrerPolicy='no-referrer'
                    />
                  </button>

                  <div class='jn-lead-copy'>
                    <div class='jn-meta-line'>
                      <span class='jn-meta-cat'>{lead.category}</span>
                      <span aria-hidden='true'>·</span>
                      <span>{lead.issue}</span>
                      <span aria-hidden='true'>·</span>
                      <time>{lead.date}</time>
                    </div>

                    <h2 class='jn-lead-title'>
                      <button
                        type='button'
                        data-open-essay={lead.id}
                      >
                        {lead.title}
                      </button>
                    </h2>

                    <p class='jn-lead-deck'>{lead.subtitle}</p>

                    <div class='jn-lead-foot'>
                      <div class='jn-byline'>
                        <img
                          src={leadAuthor.avatar}
                          alt=''
                          referrerPolicy='no-referrer'
                          class='jn-avatar sm'
                        />
                        <div class='jn-byline-copy'>
                          <strong>{leadAuthor.name}</strong>
                          <span>{leadAuthor.role}</span>
                        </div>
                      </div>

                      <div class='jn-lead-actions'>
                        <span class='jn-read-stat'>{lead.progress}% read</span>
                        <button
                          type='button'
                          class='jn-icon-btn sm'
                          data-toggle-save={lead.id}
                          aria-pressed={lead.saved ? 'true' : 'false'}
                          aria-label='Save to queue'
                        >
                          <Icon name='bookmark-simple' size={15} />
                        </button>
                      </div>
                    </div>

                    <div class='jn-progress-track' aria-hidden='true'>
                      <span
                        class='jn-progress-fill'
                        style={{ transform: `scaleX(${lead.progress / 100})` }}
                      />
                    </div>
                  </div>
                </article>

                <div class='jn-ledger' id='jn-essay-list'>
                  {rest.map((essay) => renderEssayRow(essay))}
                </div>

                <p class='jn-empty' id='jn-index-empty' hidden>
                  No essays match this filter.
                </p>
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
                <button
                  type='button'
                  class='jn-back-btn'
                  id='jn-back-index-btn'
                >
                  <Icon name='arrow-left' size={15} />
                  <span>Journal</span>
                </button>
                <span class='jn-bar-sep' aria-hidden='true'>/</span>
                <span class='jn-bar-crumb' id='jn-art-crumb'>Issue 14 · Design</span>
              </div>

              <div class='jn-bar-right'>
                <button
                  type='button'
                  class='jn-ghost-btn'
                  id='jn-listen-btn'
                  aria-pressed='false'
                  title='Listen to audio edition'
                >
                  <Icon name='speaker-high' size={14} />
                  <span>Listen</span>
                </button>

                <button
                  type='button'
                  class='jn-icon-btn'
                  id='jn-type-btn'
                  aria-expanded='false'
                  title='Reading typography'
                  aria-label='Typography settings'
                >
                  <Icon name='text-aa' size={16} />
                </button>

                <button
                  type='button'
                  class='jn-icon-btn'
                  id='jn-art-save-btn'
                  aria-pressed='false'
                  title='Save to queue'
                  aria-label='Save essay'
                >
                  <Icon name='bookmark-simple' size={15} />
                </button>

                <button
                  type='button'
                  class='jn-icon-btn jn-zen-desktop'
                  id='jn-zen-btn'
                  aria-pressed='false'
                  title='Focus reading (F)'
                  aria-label='Toggle focus reading'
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
              <div class='jn-ab-meta'>
                <strong id='jn-audio-title'>Audio edition</strong>
                <span id='jn-audio-time'>00:00 / 07:00</span>
              </div>
              <div class='jn-ab-track' aria-hidden='true'>
                <span class='jn-ab-fill' id='jn-audio-fill' />
              </div>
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

        {/* RIGHT INSPECTOR / SHELF */}
        <aside
          class='jn-shelf'
          id='jn-shelf'
          aria-label='Reading shelf and notes'
        >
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
                placeholder='Search essays & notes…'
                aria-label='Search essays'
              />
            </div>
          </div>

          <div class='jn-shelf-scroll' id='jn-shelf-index-body'>
            <div class='jn-spanel' id='jn-sp-queue'>
              <div class='jn-sp-head'>
                <span>Reading queue</span>
                <span class='jn-sp-meta' id='jn-queue-mins'>{queueMins} min left</span>
              </div>
              <div class='jn-queue-list' id='jn-queue-list' />
            </div>

            <div class='jn-spanel' id='jn-sp-notes' hidden>
              <div class='jn-sp-head'>
                <span>Saved highlights</span>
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
              </div>
              <nav class='jn-outline' id='jn-outline-list' aria-label='Essay outline' />
            </div>

            <div class='jn-spanel' id='jn-ap-notes' hidden>
              <div class='jn-sp-head'>
                <span>Margin notes</span>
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

        {/* TYPOGRAPHY POPOVER */}
        <div class='jn-type-pop' id='jn-type-pop' hidden>
          <div class='jn-tp-group'>
            <span>Typeface</span>
            <div class='jn-tp-row'>
              <button type='button' data-set-font='serif' aria-pressed='true'>Serif</button>
              <button type='button' data-set-font='sans' aria-pressed='false'>Sans</button>
            </div>
          </div>
          <div class='jn-tp-group'>
            <span>Size</span>
            <div class='jn-tp-row'>
              <button type='button' data-set-size='sm' aria-pressed='false'>S</button>
              <button type='button' data-set-size='md' aria-pressed='true'>M</button>
              <button type='button' data-set-size='lg' aria-pressed='false'>L</button>
            </div>
          </div>
          <div class='jn-tp-group'>
            <span>Measure</span>
            <div class='jn-tp-row'>
              <button type='button' data-set-width='narrow' aria-pressed='false'>Narrow</button>
              <button type='button' data-set-width='normal' aria-pressed='true'>Normal</button>
              <button type='button' data-set-width='wide' aria-pressed='false'>Wide</button>
            </div>
          </div>
        </div>

        {/* WRITING STUDIO MODAL */}
        <div class='jn-modal-scrim' id='jn-studio-modal' hidden>
          <div class='jn-studio' role='dialog' aria-modal='true' aria-labelledby='jn-studio-title'>
            <header class='jn-studio-head'>
              <div class='jn-st-left'>
                <h3 id='jn-studio-title'>Write essay</h3>
                <span class='jn-st-stats' id='jn-studio-stats'>0 words · 1 min read</span>
              </div>
              <div class='jn-st-right'>
                <div class='jn-st-tabs' role='tablist'>
                  <button type='button' data-studio-mode='edit' data-active='true'>Edit</button>
                  <button type='button' data-studio-mode='preview' data-active='false'>Preview</button>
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
                  placeholder='Short subtitle or deck summarizing the idea…'
                />
                <div class='jn-st-meta-row'>
                  <select id='jn-st-cat' aria-label='Category'>
                    <option value='Design'>Design</option>
                    <option value='Engineering'>Engineering</option>
                    <option value='Craft'>Craft</option>
                  </select>
                  <input
                    id='jn-st-tags'
                    type='text'
                    placeholder='Topics (e.g. typography, reading)'
                  />
                </div>
                <textarea
                  id='jn-st-content'
                  rows={10}
                  placeholder={'Start writing… separate paragraphs with a blank line.\nUse "## Heading" for sections and "> Quote" for pull quotes.'}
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

        {/* NOTE DIALOG */}
        <div class='jn-modal-scrim' id='jn-note-modal' hidden>
          <div class='jn-note-modal' role='dialog' aria-modal='true' aria-labelledby='jn-nm-title'>
            <header class='jn-modal-head'>
              <h3 id='jn-nm-title'>Save highlight & note</h3>
              <button type='button' class='jn-icon-btn sm' id='jn-nm-close' aria-label='Close note dialog'>
                <Icon name='x' size={14} />
              </button>
            </header>
            <blockquote id='jn-nm-excerpt' />
            <form id='jn-nm-form' class='jn-modal-form'>
              <textarea
                id='jn-nm-input'
                rows={3}
                placeholder='Optional personal margin note…'
              />
              <div class='jn-modal-actions'>
                <button type='button' class='jn-ghost-btn' id='jn-nm-cancel'>Cancel</button>
                <button type='submit' class='jn-primary-btn'>Save highlight</button>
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
