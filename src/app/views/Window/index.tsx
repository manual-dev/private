import * as browser from './browser.ts'
import * as css from './style.css'

export interface WindowProps {
  title?: string
  topbar?: unknown
  sidebarHead?: unknown
  sidebar?: unknown
  asideHead?: unknown
  aside?: unknown
  padded?: boolean
  children?: unknown
}

function isPresent(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false
}

export function Window({
  title,
  topbar,
  sidebarHead,
  sidebar,
  asideHead,
  aside,
  padded = false,
  children
}: WindowProps) {
  const hasSidebar = isPresent(sidebar) || isPresent(sidebarHead)
  const hasAside = isPresent(aside) || isPresent(asideHead)
  const hasTopbar = isPresent(topbar) || isPresent(title)

  return (
    <>
      <section
        class={css.root}
        id='window'
        data-has-sidebar={hasSidebar ? 'true' : 'false'}
        data-has-aside={hasAside ? 'true' : 'false'}
        data-padded={padded ? 'true' : 'false'}
        data-sidebar-collapsed='false'
        data-aside-collapsed='false'
        data-zen='false'
      >
        {hasSidebar ? (
          <aside
            class={css.sidebar}
            id='window-sidebar'
            aria-label='Sidebar'
          >
            {isPresent(sidebarHead) ? (
              <header class={css.paneHead}>{sidebarHead}</header>
            ) : null}
            <div class={css.paneScroll}>{sidebar}</div>
          </aside>
        ) : null}

        <main class={css.main}>
          {hasTopbar ? (
            <header class={css.bar}>
              {isPresent(topbar) ? (
                topbar
              ) : (
                <span class={css.title}>{title}</span>
              )}
            </header>
          ) : null}

          <div
            class={css.body}
            id='window-body'
          >
            {children}
          </div>
        </main>

        {hasAside ? (
          <aside
            class={css.aside}
            id='window-aside'
            aria-label='Inspector'
          >
            {isPresent(asideHead) ? (
              <header class={css.paneHead}>{asideHead}</header>
            ) : null}
            <div class={css.paneScroll}>{aside}</div>
          </aside>
        ) : null}
      </section>

      <div
        class={css.scrim}
        id='window-scrim'
        onclick={browser.closeWindowDrawers}
        hidden
      />
    </>
  )
}

export default Window
