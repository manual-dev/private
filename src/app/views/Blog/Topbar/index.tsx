import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as topbarBrowser from './browser.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Topbar({ savedCount }: { savedCount: number }) {
  return (
    <div class={css.topbar}>
      <div class={css.topbarLeft} id='blog-bar-index'>
        <span class={css.brand}>Blog</span>
        <nav class={css.tabs} aria-label='Blog categories'>
          <button
            type='button'
            class={css.tab}
            data-filter='all'
            aria-pressed='true'
            onclick={topbarBrowser.selectFilter}
          >
            All
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Engineering'
            aria-pressed='false'
            onclick={topbarBrowser.selectFilter}
          >
            Engineering
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Design'
            aria-pressed='false'
            onclick={topbarBrowser.selectFilter}
          >
            Design
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Product'
            aria-pressed='false'
            onclick={topbarBrowser.selectFilter}
          >
            Product
          </button>
          <button
            type='button'
            class={css.tab}
            data-filter='Saved'
            aria-pressed='false'
            onclick={topbarBrowser.selectFilter}
          >
            Saved
            <span class={css.tabCount} id='blog-saved-count'>
              {savedCount}
            </span>
          </button>
        </nav>
      </div>

      <div class={css.topbarLeft} id='blog-bar-article' hidden>
        <button
          type='button'
          class={css.backBtn}
          id='blog-back-btn'
          onclick={topbarBrowser.showIndex}
        >
          <Icon name='arrow-left' size={15} />
          <span>All posts</span>
        </button>
        <span class={css.crumb} id='blog-art-crumb' />
      </div>

      <div class={css.topbarRight}>
        <label
          class={css.searchWrap}
          id='blog-search-wrap'
          aria-label='Search blog posts'
        >
          <Icon name='magnifying-glass' size={14} />
          <input
            type='search'
            id='blog-search-input'
            class={css.searchInput}
            placeholder='Search posts…'
            autoComplete='off'
            oninput={topbarBrowser.searchPosts}
          />
        </label>

        <div
          id='blog-art-top-actions'
          style='display:contents'
          hidden
        >
          <button
            type='button'
            class={parentCss.iconBtn}
            id='blog-top-copy-btn'
            aria-label='Copy link to post'
            title='Copy link'
            onclick={topbarBrowser.copyPostLink}
          >
            <Icon name='link' size={16} />
          </button>
          <button
            type='button'
            class={parentCss.iconBtn}
            id='blog-top-save-btn'
            aria-pressed='false'
            aria-label='Bookmark post'
            title='Bookmark post'
            onclick={topbarBrowser.toggleCurrentSave}
          >
            <Icon name='bookmark-simple' size={16} />
          </button>
          <button
            type='button'
            class={`${parentCss.iconBtn} ${css.dangerBtn}`}
            id='blog-top-delete-btn'
            aria-label='Delete post'
            title='Delete post'
            onclick={topbarBrowser.deleteCurrentPost}
            hidden
          >
            <Icon name='trash' size={16} />
          </button>
        </div>

        <button
          type='button'
          class={`${parentCss.iconBtn} ${parentCss.mobileAsideBtn}`}
          aria-label='Toggle blog sidebar'
          onclick={windowBrowser.toggleWindowAside}
        >
          <Icon name='list' size={16} />
        </button>

        <button
          type='button'
          class={parentCss.primaryBtn}
          id='blog-open-composer'
          onclick={topbarBrowser.showComposer}
        >
          <Icon name='pencil-simple' size={14} />
          <span class={css.primaryLabel}>Write post</span>
        </button>
      </div>
    </div>
  )
}
