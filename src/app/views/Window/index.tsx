import { closeWindowDrawers } from './browser.ts'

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
        class='window'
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
            class='window-sidebar'
            id='window-sidebar'
            aria-label='Sidebar'
          >
            {isPresent(sidebarHead) ? (
              <header class='window-pane-head'>{sidebarHead}</header>
            ) : null}
            <div class='window-pane-scroll'>{sidebar}</div>
          </aside>
        ) : null}

        <main
          class='window-main'
          id='window-main'
        >
          {hasTopbar ? (
            <header
              class='window-bar'
              id='window-bar'
            >
              {isPresent(topbar) ? (
                topbar
              ) : (
                <span class='window-title'>{title}</span>
              )}
            </header>
          ) : null}

          <div
            class='window-body'
            id='window-body'
          >
            {children}
          </div>
        </main>

        {hasAside ? (
          <aside
            class='window-aside'
            id='window-aside'
            aria-label='Inspector'
          >
            {isPresent(asideHead) ? (
              <header class='window-pane-head'>{asideHead}</header>
            ) : null}
            <div class='window-pane-scroll'>{aside}</div>
          </aside>
        ) : null}
      </section>

      <div
        class='window-scrim'
        id='window-scrim'
        onclick={closeWindowDrawers}
        hidden
      />
    </>
  )
}

export default Window
