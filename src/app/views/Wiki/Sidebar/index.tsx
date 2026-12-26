import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as sidebarBrowser from './browser.ts'
import { FOLDERS, SEED_PAGES } from '../data.ts'
import { STATUS_LABELS } from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function SidebarHead() {
  return (
    <div class={css.sideHead}>
      <span class={css.sideTitle}>Wiki</span>
      <span class={css.sideCount} id='wk-tree-count'>
        {SEED_PAGES.length}
      </span>
      <button
        type='button'
        class={`${parentCss.iconBtn} ${parentCss.sm} ${parentCss.mobileOnly}`}
        onclick={windowBrowser.closeWindowDrawers}
        aria-label='Close wiki sidebar'
      >
        <Icon name='x' size={14} />
      </button>
    </div>
  )
}

export function Sidebar() {
  return (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='wk-open-palette-btn'
        onclick={sidebarBrowser.showPalette}
      >
        <Icon name='magnifying-glass' size={14} />
        <span>Search wiki…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class={css.sideTopLinks}>
        <button
          type='button'
          class={`${css.navRow} ${css.active}`}
          data-open-home=''
          aria-current='page'
          onclick={browser.showHome}
        >
          <Icon name='house' size={15} />
          <span>Overview</span>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-set-view='graph'
          onclick={browser.selectView}
        >
          <Icon name='graph' size={15} />
          <span>Knowledge graph</span>
        </button>
      </div>

      <div class={css.sideFilterWrap}>
        <input
          id='wk-tree-search'
          class={css.treeFilter}
          type='search'
          placeholder='Filter pages…'
          aria-label='Filter wiki pages'
          autoComplete='off'
          oninput={sidebarBrowser.searchTree}
        />
      </div>

      <nav
        class={css.tree}
        id='wk-tree-list'
        aria-label='Wiki spaces'
        onclick={browser.handleClick}
      >
        {FOLDERS.map((folder) => {
          const pages = SEED_PAGES.filter((p) => p.folder === folder)
          return (
            <div class={css.folder} data-folder={folder}>
              <button
                type='button'
                class={css.folderBtn}
                data-toggle-folder={folder}
                aria-expanded='true'
              >
                <Icon
                  name='caret-down'
                  size={12}
                  class={css.caret}
                />
                <span>{folder}</span>
                <small>{pages.length}</small>
              </button>
              <div class={css.folderItems}>
                {pages.map((page) => (
                  <button
                    type='button'
                    class={css.pageRow}
                    data-open-page={page.id}
                  >
                    <Icon
                      name='file-text'
                      size={14}
                      class={css.pageIc}
                    />
                    <span class={css.pageName}>{page.title}</span>
                    {page.status !== 'verified' ? (
                      <span
                        class={`${parentCss.flag} ${parentCss[page.status] ?? parentCss.isVerified}`}
                        title={STATUS_LABELS[page.status]}
                      />
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </nav>

      <div class={css.sideFoot}>
        <button
          type='button'
          class={`${parentCss.ghostBtn} ${parentCss.full}`}
          id='wk-export-vault-btn'
          title='Export backup JSON'
          onclick={sidebarBrowser.exportVault}
        >
          <Icon name='download-simple' size={14} />
          <span>Export backup JSON</span>
        </button>
      </div>
    </div>
  )
}
