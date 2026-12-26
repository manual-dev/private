import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as topbarBrowser from './browser.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Topbar() {
  return (
    <div class={css.topbar}>
      <div class={css.topbarLeft}>
        <button
          type='button'
          class={`${parentCss.iconBtn} ${parentCss.mobileSidebarBtn}`}
          onclick={windowBrowser.toggleWindowSidebar}
          aria-label='Open wiki navigation'
        >
          <Icon name='sidebar-simple' size={16} />
        </button>

        <div class={css.crumb} id='wk-crumb'>
          <button
            type='button'
            class={css.crumbBtn}
            data-open-home=''
            onclick={browser.showHome}
          >
            Wiki
          </button>
          <span
            id='wk-crumb-sep-1'
            class={css.crumbSep}
            hidden
            aria-hidden='true'
          >
            /
          </span>
          <span
            id='wk-crumb-folder'
            class={css.crumbFolder}
            hidden
          />
          <span
            id='wk-crumb-sep-2'
            class={css.crumbSep}
            aria-hidden='true'
          >
            /
          </span>
          <strong id='wk-crumb-title' class={css.crumbTitle}>
            Overview
          </strong>
        </div>
      </div>

      <div class={css.topbarRight}>
        <div
          class={css.modeTabs}
          id='wk-mode-tabs'
          role='tablist'
          aria-label='Page view'
          hidden
        >
          <button
            type='button'
            class={css.modeTab}
            data-set-view='read'
            aria-pressed='true'
            onclick={browser.selectView}
          >
            Read
          </button>
          <button
            type='button'
            class={css.modeTab}
            data-set-view='edit'
            aria-pressed='false'
            onclick={browser.selectView}
          >
            Edit
          </button>
          <button
            type='button'
            class={css.modeTab}
            data-set-view='diff'
            aria-pressed='false'
            onclick={browser.selectView}
          >
            History
          </button>
          <button
            type='button'
            class={css.modeTab}
            data-set-view='graph'
            aria-pressed='false'
            onclick={browser.selectView}
          >
            Graph
          </button>
        </div>

        <button
          type='button'
          class={parentCss.iconBtn}
          id='wk-copy-link-btn'
          title='Copy link'
          aria-label='Copy link to page'
          onclick={topbarBrowser.copyPageLink}
          hidden
        >
          <Icon name='link' size={15} />
        </button>

        <button
          type='button'
          class={parentCss.iconBtn}
          id='wk-pin-btn'
          aria-pressed='false'
          title='Pin page'
          aria-label='Pin page'
          onclick={topbarBrowser.togglePin}
          hidden
        >
          <Icon name='push-pin' size={15} />
        </button>

        <button
          type='button'
          class={parentCss.iconBtn}
          id='wk-font-toggle-btn'
          title='Toggle serif / sans reading font'
          aria-label='Toggle reading typeface'
          onclick={topbarBrowser.toggleFont}
          hidden
        >
          <Icon name='text-aa' size={15} />
        </button>

        <button
          type='button'
          class={parentCss.iconBtn}
          id='wk-export-md-btn'
          title='Download Markdown'
          aria-label='Download Markdown'
          onclick={topbarBrowser.exportMarkdown}
          hidden
        >
          <Icon name='download-simple' size={15} />
        </button>

        <button
          type='button'
          class={`${parentCss.iconBtn} ${parentCss.mobileAsideBtn}`}
          onclick={windowBrowser.toggleWindowAside}
          aria-label='Toggle page details'
        >
          <Icon name='list' size={16} />
        </button>

        <button
          type='button'
          class={parentCss.primaryBtn}
          id='wk-top-new-btn'
          data-open-new-page=''
          onclick={topbarBrowser.showNewPageModal}
        >
          <Icon name='plus' size={14} />
          <span class={css.btnLabel}>New page</span>
        </button>
      </div>
    </div>
  )
}
