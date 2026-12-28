import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import { togglePinWikiPage } from '../api.ts'
import type { WikiPage, WikiViewMode } from '../types.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

export function Topbar({
  activeView = 'home',
  page = null
}: {
  activeView?: WikiViewMode
  page?: WikiPage | null
}) {
  const showPageTabs = Boolean(page) && activeView !== 'home'
  const pageBase = page ? `/wiki/page/${encodeURIComponent(page.id)}` : '/wiki'
  const crumbTitle =
    activeView === 'home'
      ? 'Overview'
      : activeView === 'graph' && !page
        ? 'Knowledge graph'
        : (page?.title ?? 'Overview')

  return (
    <WindowHeader
      actions={
        <div class={css.topbarRight}>
          <nav
            class={css.modeTabs}
            id='wk-mode-tabs'
            aria-label='Page view'
            hidden={!showPageTabs}
          >
            <a
              href={pageBase}
              class={css.modeTab}
              data-set-view='read'
              aria-pressed={activeView === 'read' ? 'true' : 'false'}
              aria-current={activeView === 'read' ? 'page' : undefined}
            >
              Read
            </a>
            <a
              href={`${pageBase}/edit`}
              class={css.modeTab}
              data-set-view='edit'
              aria-pressed={activeView === 'edit' ? 'true' : 'false'}
              aria-current={activeView === 'edit' ? 'page' : undefined}
            >
              Edit
            </a>
            <a
              href={`${pageBase}/history`}
              class={css.modeTab}
              data-set-view='diff'
              aria-pressed={activeView === 'diff' ? 'true' : 'false'}
              aria-current={activeView === 'diff' ? 'page' : undefined}
            >
              History
            </a>
            <a
              href={
                page
                  ? `/wiki/graph?focus=${encodeURIComponent(page.id)}`
                  : '/wiki/graph'
              }
              class={css.modeTab}
              data-set-view='graph'
              aria-pressed={activeView === 'graph' ? 'true' : 'false'}
              aria-current={activeView === 'graph' ? 'page' : undefined}
            >
              Graph
            </a>
          </nav>

          <button
            type='button'
            class={css.iconBtn}
            id='wk-copy-link-btn'
            title='Copy link'
            aria-label='Copy link to page'
            onclick={topbarBrowser.copyPageLink}
            hidden={!showPageTabs}
          >
            <Icon name='link' size={15} />
          </button>

          {page ? (
            <button
              action={togglePinWikiPage}
              data={{ pageId: page.id }}
              class={css.iconBtn}
              id='wk-pin-btn'
              aria-pressed={page.pinned ? 'true' : 'false'}
              title={page.pinned ? 'Unpin page' : 'Pin page'}
              aria-label='Pin page'
              hidden={!showPageTabs}
            >
              <Icon name='push-pin' size={15} />
            </button>
          ) : null}

          <button
            type='button'
            class={css.iconBtn}
            id='wk-font-toggle-btn'
            title='Toggle serif / sans reading font'
            aria-label='Toggle reading typeface'
            onclick={topbarBrowser.toggleFont}
            hidden={!showPageTabs}
          >
            <Icon name='text-aa' size={15} />
          </button>

          <button
            type='button'
            class={css.iconBtn}
            id='wk-export-md-btn'
            title='Download Markdown'
            aria-label='Download Markdown'
            onclick={topbarBrowser.exportMarkdown}
            hidden={!showPageTabs}
          >
            <Icon name='download-simple' size={15} />
          </button>

          <button
            type='button'
            class={css.primaryBtn}
            id='wk-top-new-btn'
            data-open-new-page=''
            onclick={topbarBrowser.showNewPageModal}
          >
            <Icon name='plus' size={14} />
            <span class={css.btnLabel}>New page</span>
          </button>
        </div>
      }
    >
      <div class={css.crumb} id='wk-crumb'>
        <a
          href='/wiki'
          class={css.crumbBtn}
          data-open-home=''
        >
          Wiki
        </a>
        <span
          id='wk-crumb-sep-1'
          class={css.crumbSep}
          hidden={!showPageTabs}
          aria-hidden='true'
        >
          /
        </span>
        <span
          id='wk-crumb-folder'
          class={css.crumbFolder}
          hidden={!showPageTabs}
        >
          {showPageTabs ? page?.folder : ''}
        </span>
        <span
          id='wk-crumb-sep-2'
          class={css.crumbSep}
          aria-hidden='true'
        >
          /
        </span>
        <strong id='wk-crumb-title' class={css.crumbTitle}>
          {crumbTitle}
        </strong>
      </div>
    </WindowHeader>
  )
}
