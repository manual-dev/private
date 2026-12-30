import { Icon } from '#ui'

import * as browser from './browser.ts'
import * as css from './style.css'

const FOLDERS = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

const STATUS_LABELS: Record<string, string> = {
  verified: 'Verified',
  stale: 'Needs review',
  draft: 'Draft'
}

export interface SidebarWikiPage {
  id: string
  title: string
  folder: string
  status: string
}

export function Sidebar({
  pages: allPages,
  activeView = 'home',
  activePageId = null
}: {
  pages: SidebarWikiPage[]
  activeView?: string
  activePageId?: string | null
}) {
  const isHome = activeView === 'home'
  const isGraph = activeView === 'graph' && !activePageId
  const backupHref = `data:application/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(allPages, null, 2)
  )}`

  return (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='wk-open-palette-btn'
        onclick={browser.openWikiPalette}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search wiki…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class={css.sideTopLinks}>
        <a
          href='/wiki'
          class={css.navRow}
          data-active={isHome ? 'true' : 'false'}
          data-open-home=''
          aria-current={isHome ? 'page' : undefined}
        >
          <Icon
            name='house'
            size={15}
          />
          <span>Overview</span>
        </a>
        <a
          href='/wiki/graph'
          class={css.navRow}
          data-active={isGraph ? 'true' : 'false'}
          data-set-view='graph'
          aria-current={isGraph ? 'page' : undefined}
        >
          <Icon
            name='graph'
            size={15}
          />
          <span>Knowledge graph</span>
        </a>
      </div>

      <div class={css.sideFilterWrap}>
        <input
          id='wk-tree-search'
          class={css.treeFilter}
          type='search'
          placeholder='Filter pages…'
          aria-label='Filter wiki pages'
          autoComplete='off'
          oninput={browser.filterTree}
        />
      </div>

      <nav
        class={css.tree}
        id='wk-tree-list'
        aria-label='Wiki spaces'
      >
        {FOLDERS.map((folder) => {
          const pages = allPages.filter((p) => p.folder === folder)
          return (
            <div
              class={css.folder}
              data-folder={folder}
            >
              <button
                type='button'
                class={css.folderBtn}
                data-toggle-folder={folder}
                aria-expanded='true'
                onclick={browser.toggleFolder}
              >
                <Icon
                  name='caret-down'
                  size={12}
                  class={css.caret}
                />
                <span>{folder}</span>
                <small>{pages.length}</small>
              </button>
              <div
                class={css.folderItems}
                data-folder-items=''
              >
                {pages.map((page) => {
                  const isActive =
                    activePageId === page.id && activeView !== 'home'
                  return (
                    <a
                      href={`/wiki/page/${encodeURIComponent(page.id)}`}
                      class={css.pageRow}
                      data-open-page={page.id}
                      data-active={isActive ? 'true' : 'false'}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon
                        name='file-text'
                        size={14}
                        class={css.pageIc}
                      />
                      <span class={css.pageName}>{page.title}</span>
                      {page.status !== 'verified' ? (
                        <span
                          class={css.flag}
                          data-status={page.status}
                          title={
                            STATUS_LABELS[page.status] ?? page.status
                          }
                        />
                      ) : null}
                    </a>
                  )
                })}
              </div>
            </div>
          )
        })}
      </nav>

      <div class={css.sideFoot}>
        <a
          href={backupHref}
          download='tempo-wiki-backup.json'
          class={css.actionGhost}
          data-full='true'
          id='wk-export-vault-btn'
          title='Export backup JSON'
        >
          <Icon
            name='download-simple'
            size={14}
          />
          <span>Export backup JSON</span>
        </a>
      </div>
    </div>
  )
}
