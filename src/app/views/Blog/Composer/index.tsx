import { Button, handleDialogBackdropClick } from '#sense'
import { Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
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
  const series = await api.getBlogSeries()
  const firstCover = COVER_PRESETS[0]

  return (
    <dialog
      class={css.dialog}
      id='blog-composer-modal'
      aria-labelledby='blog-composer-title'
      onclick={handleDialogBackdropClick}
      onload={browser.setupComposer}
    >
      <div class={css.modal}>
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
              onclick={browser.setComposerMode}
            >
              Write
            </button>
            <button
              type='button'
              data-composer-mode='preview'
              aria-pressed='false'
              onclick={browser.setComposerMode}
            >
              Preview
            </button>
          </div>
          <button
            type='button'
            class={css.closeBtn}
            aria-label='Close composer'
            onclick={browser.hideComposer}
          >
            <Icon
              name='x'
              size={15}
            />
          </button>
        </header>

        <Form
          action={api.publishBlogPost}
          id='blog-composer-form'
        >
          <input
            type='hidden'
            id='blog-in-cover-url'
            name='coverUrl'
            value={firstCover.url}
          />
          <input
            type='hidden'
            id='blog-in-cover-alt'
            name='coverAlt'
            value={firstCover.alt}
          />

          <div class={css.modalScroll}>
            <div
              id='blog-composer-edit'
              style='display:contents'
            >
              <div class={css.field}>
                <label for='blog-in-title'>Title</label>
                <input
                  id='blog-in-title'
                  name='title'
                  type='text'
                  required
                  placeholder='Give your post a clear headline'
                />
              </div>

              <div class={css.field}>
                <label for='blog-in-excerpt'>Summary</label>
                <input
                  id='blog-in-excerpt'
                  name='excerpt'
                  type='text'
                  required
                  placeholder='One or two lines shown in the feed'
                />
              </div>

              <div class={css.fieldRow}>
                <div class={css.field}>
                  <label for='blog-in-category'>Category</label>
                  <select
                    id='blog-in-category'
                    name='category'
                  >
                    <option value='Engineering'>Engineering</option>
                    <option value='Design'>Design</option>
                    <option value='Product'>Product</option>
                  </select>
                </div>

                <div class={css.field}>
                  <label for='blog-in-series'>
                    Series (optional)
                  </label>
                  <select
                    id='blog-in-series'
                    name='seriesId'
                  >
                    <option value=''>Standalone post</option>
                    {series.map((s) => (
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
                    name='tags'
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
                      key={preset.url}
                      type='button'
                      class={css.coverPick}
                      data-cover-url={preset.url}
                      data-cover-alt={preset.alt}
                      aria-pressed={idx === 0 ? 'true' : 'false'}
                      aria-label={preset.label}
                      title={preset.label}
                      onclick={browser.selectCover}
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
                  name='body'
                  required
                  placeholder='Start writing your post…'
                  oninput={browser.updateComposerStats}
                />
              </div>
            </div>

            <div
              id='blog-composer-preview'
              class={css.previewPane}
              hidden
            />
          </div>

          <footer>
            <span
              class={css.composerStats}
              id='blog-composer-stats'
            >
              0 words · 1 min read
            </span>
            <div class={css.modalActions}>
              <Button
                type='button'
                ghost
                sm
                onclick={browser.hideComposer}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                primary
                sm
              >
                Publish post
              </Button>
            </div>
          </footer>
        </Form>
      </div>
    </dialog>
  )
}
