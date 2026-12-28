import { Icon } from '#ui'
import { getBlogSeries } from '../queries.ts'
import * as composerBrowser from './browser.ts'
import * as css from './style.css'

const COVER_PRESETS = [
  {
    label: 'Studio light',
    url: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
    alt: 'Warm sunlit studio interior'
  },
  {
    label: 'Desk setup',
    url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    alt: 'Minimalist laptop workspace'
  },
  {
    label: 'Alpine lake',
    url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
    alt: 'Calm alpine lake reflecting mountains'
  }
]

export async function Composer() {
  const series = await getBlogSeries()
  const blogData = { INITIAL_SERIES: series }
  return (
    <>
      <div
        class={css.modalScrim}
        id='blog-composer-modal'
        onclick={composerBrowser.dismissComposer}
        hidden
      >
        <div
          class={css.modal}
          role='dialog'
          aria-modal='true'
          aria-labelledby='blog-composer-title'
        >
          <header>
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
                onclick={composerBrowser.switchComposerMode}
              >
                Write
              </button>
              <button
                type='button'
                data-composer-mode='preview'
                aria-pressed='false'
                onclick={composerBrowser.switchComposerMode}
              >
                Preview
              </button>
            </div>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              aria-label='Close composer'
              onclick={composerBrowser.hideComposer}
            >
              <Icon name='x' size={15} />
            </button>
          </header>

          <form
            id='blog-composer-form'
            onsubmit={composerBrowser.publishPost}
          >
            <div class={css.modalScroll}>
              <div id='blog-composer-edit' style='display:contents'>
                <div class={css.field}>
                  <label for='blog-in-title'>Title</label>
                  <input
                    id='blog-in-title'
                    type='text'
                    required
                    placeholder='Give your post a clear headline'
                    oninput={composerBrowser.refreshComposerStats}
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
                      {blogData.INITIAL_SERIES.map((s) => (
                        <option key={s.id} value={s.id}>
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
                  <div class={css.coverPicks} id='blog-cover-picks'>
                    {COVER_PRESETS.map((preset, idx) => (
                      <button
                        key={preset.url}
                        type='button'
                        class={css.coverPick}
                        data-cover-url={preset.url}
                        data-cover-alt={preset.alt}
                        aria-pressed={idx === 0 ? 'true' : 'false'}
                        aria-label={preset.label}
                        title={preset.label}
                        onclick={composerBrowser.chooseCover}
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
                    oninput={composerBrowser.refreshComposerStats}
                  />
                </div>
              </div>

              <div
                id='blog-composer-preview'
                class={css.previewPane}
                onclick={composerBrowser.handleClick}
                hidden
              />
            </div>

            <footer>
              <span class={css.composerStats} id='blog-composer-stats'>
                0 words · 1 min read
              </span>
              <div class={css.modalActions}>
                <button
                  type='button'
                  class={css.ghostBtn}
                  onclick={composerBrowser.hideComposer}
                >
                  Cancel
                </button>
                <button type='submit' class={css.primaryBtn}>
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
    </>
  )
}
