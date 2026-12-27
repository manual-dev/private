import { Icon } from '#ui'
import * as wikiData from '../data.ts'
import * as asideBrowser from './browser.ts'
import * as css from './style.css'

import type { WikiPage } from '../data.ts'

export function AsideHead() {
  return (
    <div class={css.asideHead}>
      <div
        class={css.asideTabs}
        id='wk-aside-tabs'
        role='tablist'
        hidden
      >
        <button
          type='button'
          class={css.asideTab}
          data-aside-tab='outline'
          aria-pressed='true'
          onclick={asideBrowser.selectAsideTab}
        >
          Outline
        </button>
        <button
          type='button'
          class={css.asideTab}
          data-aside-tab='links'
          aria-pressed='false'
          onclick={asideBrowser.selectAsideTab}
        >
          Links
          <span class={css.asideTabNum} id='wk-links-badge'>
            0
          </span>
        </button>
      </div>
      <span class={css.asideStaticTitle} id='wk-aside-static-title'>
        Activity
      </span>
      <button
        type='button'
        class={css.iconBtn}
        data-size='sm'
        data-mobile-only='true'
        onclick={asideBrowser.closeDrawers}
        aria-label='Close inspector'
      >
        <Icon name='x' size={14} />
      </button>
    </div>
  )
}

export function Aside({ recentPages }: { recentPages: WikiPage[] }) {
  return (
    <div class={css.asideBody}>
      <div id='wk-aside-home'>
        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Recently updated</h3>
          <div
            class={css.asideList}
            id='wk-aside-recent'
            onclick={asideBrowser.handleClick}
          >
            {recentPages.map((p) => {
              const author = wikiData.MEMBERS[p.authorId] ?? wikiData.MEMBERS.nina
              return (
                <button
                  type='button'
                  class={css.recentRow}
                  data-open-page={p.id}
                >
                  <strong>{p.title}</strong>
                  <span>
                    {author.name} · {wikiData.formatShortDate(p.updatedAt)}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section class={css.asideSec}>
          <h3 class={css.asideLabel}>Contributors</h3>
          <div class={css.asideList}>
            {Object.values(wikiData.MEMBERS).map((m) => (
              <div class={css.contribRow}>
                <img
                  src={m.avatar}
                  alt=''
                  referrerPolicy='no-referrer'
                  class={css.avatar}
                  data-size='xs'
                  data-illus={m.illus ? 'true' : 'false'}
                />
                <div class={css.contribMeta}>
                  <strong>{m.name}</strong>
                  <span>{m.role}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div id='wk-aside-doc' hidden>
        <div id='wk-aside-outline'>
          <section class={css.asideSec}>
            <h3 class={css.asideLabel}>On this page</h3>
            <nav
              class={css.toc}
              id='wk-toc-list'
              aria-label='Table of contents'
              onclick={asideBrowser.handleClick}
            />
          </section>

          <section
            class={css.asideSec}
            id='wk-doc-info'
            onchange={asideBrowser.handleChange}
          />

          <section class={css.asideSec} data-variant='actions'>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-verify-btn'
              onclick={asideBrowser.verifyPage}
            >
              <Icon name='check-circle' size={14} />
              <span>Mark verified today</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-duplicate-btn'
              onclick={asideBrowser.duplicatePage}
            >
              <Icon name='copy' size={14} />
              <span>Duplicate page</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-print-btn'
              onclick={asideBrowser.printPage}
            >
              <Icon name='printer' size={14} />
              <span>Print clean copy</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              data-tone='danger'
              id='wk-delete-btn'
              onclick={asideBrowser.deletePage}
              hidden
            >
              <Icon name='trash' size={14} />
              <span>Delete page</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-full='true'
              id='wk-reset-vault-btn'
              onclick={asideBrowser.resetVault}
            >
              <Icon name='arrow-counter-clockwise' size={14} />
              <span>Reset local edits</span>
            </button>
          </section>
        </div>

        <div
          id='wk-aside-links'
          onclick={asideBrowser.handleClick}
          hidden
        />
      </div>
    </div>
  )
}
