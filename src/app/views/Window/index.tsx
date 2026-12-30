import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

function isPresent(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false
}

export interface WindowHeaderProps {
  title?: string
  titleId?: string
  leading?: unknown
  actions?: unknown
  children?: unknown
}

export function WindowHeader({
  title,
  titleId,
  leading,
  actions,
  children
}: WindowHeaderProps) {
  const hasLeft = isPresent(leading) || isPresent(title)

  return (
    <div class={css.headerInner}>
      {hasLeft ? (
        <div class={css.headerLeft}>
          {isPresent(leading) ? (
            <div class={css.headerLead}>{leading}</div>
          ) : null}
          {isPresent(title) ? (
            <span
              class={css.title}
              id={titleId}
            >
              {title}
            </span>
          ) : null}
        </div>
      ) : null}
      {isPresent(children) ? (
        <div class={css.headerMain}>{children}</div>
      ) : null}
      {isPresent(actions) ? (
        <div class={css.headerActions}>{actions}</div>
      ) : null}
    </div>
  )
}

export interface WindowSidebarProps {
  label?: string
  title?: string
  titleId?: string
  count?: unknown
  countId?: string
  head?: unknown
  headActions?: unknown
  controls?: unknown
  footer?: unknown
  flush?: boolean
  children?: unknown
}

export function WindowSidebar({
  label = 'Sidebar',
  title,
  titleId,
  count,
  countId,
  head,
  headActions,
  controls,
  footer,
  flush = false,
  children
}: WindowSidebarProps) {
  const hasHead =
    isPresent(head) ||
    isPresent(title) ||
    isPresent(count) ||
    isPresent(headActions)

  return (
    <aside
      class={css.sidebar}
      id='window-sidebar'
      aria-label={label}
    >
      <header class={css.paneHead}>
        <div class={css.paneHeadMain}>
          {isPresent(head) ? head : null}
          {!isPresent(head) && hasHead ? (
            <>
              {isPresent(title) ? (
                <span
                  class={css.paneTitle}
                  id={titleId}
                >
                  {title}
                </span>
              ) : null}
              {isPresent(count) ? (
                <span
                  class={css.paneCount}
                  id={countId}
                >
                  {count}
                </span>
              ) : null}
            </>
          ) : null}
        </div>
        <div class={css.paneHeadActions}>
          {headActions}
          <button
            type='button'
            class={css.paneClose}
            data-pane-close='sidebar'
            aria-label={`Close ${label.toLowerCase()}`}
            onclick={browser.closeWindowDrawers}
          >
            <Icon
              name='x'
              size={15}
            />
          </button>
        </div>
      </header>

      {isPresent(controls) ? (
        <div class={css.paneControls}>{controls}</div>
      ) : null}

      <div class={flush ? css.paneBodyFlush : css.paneScroll}>
        {children}
      </div>

      {isPresent(footer) ? (
        <footer class={css.paneFoot}>{footer}</footer>
      ) : null}
    </aside>
  )
}

export interface WindowContextProps {
  label?: string
  title?: string
  titleId?: string
  head?: unknown
  headActions?: unknown
  footer?: unknown
  flush?: boolean
  children?: unknown
}

export function WindowContext({
  label = 'Context',
  title,
  titleId,
  head,
  headActions,
  footer,
  flush = false,
  children
}: WindowContextProps) {
  return (
    <aside
      class={css.aside}
      id='window-aside'
      aria-label={label}
    >
      <div
        class={css.sheetHandle}
        data-sheet-handle='aside'
        role='button'
        tabIndex={-1}
        aria-label='Dismiss panel'
        onclick={browser.closeWindowDrawers}
      >
        <span
          class={css.sheetGrip}
          aria-hidden='true'
        />
      </div>

      <header class={css.paneHead}>
        <div class={css.paneHeadMain}>
          {isPresent(head) ? head : null}
          {!isPresent(head) && isPresent(title) ? (
            <span
              class={css.paneTitle}
              id={titleId}
            >
              {title}
            </span>
          ) : null}
        </div>
        <div class={css.paneHeadActions}>
          {headActions}
          <button
            type='button'
            class={css.paneClose}
            data-pane-close='aside'
            aria-label={`Close ${label.toLowerCase()}`}
            onclick={browser.closeWindowDrawers}
          >
            <Icon
              name='x'
              size={15}
            />
          </button>
        </div>
      </header>

      <div class={flush ? css.paneBodyFlush : css.paneScroll}>
        {children}
      </div>

      {isPresent(footer) ? (
        <footer class={css.paneFoot}>{footer}</footer>
      ) : null}
    </aside>
  )
}

export interface WindowProps {
  title?: string
  header?: unknown
  sidebar?: unknown
  context?: unknown
  padded?: boolean
  scroll?: 'auto' | 'none'
  asideLayout?: 'side' | 'below'
  asideCollapsed?: boolean
  children?: unknown
}

export function Window({
  title,
  header,
  sidebar,
  context,
  padded = false,
  scroll = 'auto',
  asideLayout = 'side',
  asideCollapsed = false,
  children
}: WindowProps) {
  const hasSidebar = isPresent(sidebar)
  const hasContext = isPresent(context)
  const hasHeader =
    isPresent(header) || isPresent(title) || hasSidebar || hasContext

  return (
    <>
      <section
        class={css.root}
        id='window'
        data-has-sidebar={hasSidebar ? 'true' : 'false'}
        data-has-aside={hasContext ? 'true' : 'false'}
        data-padded={padded ? 'true' : 'false'}
        data-scroll={scroll}
        data-sidebar-collapsed='false'
        data-aside-collapsed={asideCollapsed ? 'true' : 'false'}
        data-aside-layout={asideLayout}
        data-zen='false'
        onload={browser.setupWindow}
      >
        {hasSidebar ? sidebar : null}

        <main class={css.main}>
          {hasHeader ? (
            <header
              class={css.bar}
              id='window-header'
            >
              {hasSidebar ? (
                <button
                  type='button'
                  class={css.paneToggle}
                  id='window-sidebar-toggle'
                  data-pane-toggle='sidebar'
                  aria-controls='window-sidebar'
                  aria-expanded='true'
                  data-open='true'
                  aria-label='Toggle sidebar'
                  title='Toggle sidebar'
                  onclick={browser.toggleWindowSidebar}
                >
                  <Icon
                    name='sidebar-simple'
                    size={16}
                  />
                </button>
              ) : null}

              <div class={css.barSlot}>
                {isPresent(header) ? header : null}
                {!isPresent(header) && isPresent(title) ? (
                  <WindowHeader title={title} />
                ) : null}
              </div>

              {hasContext ? (
                <button
                  type='button'
                  class={css.paneToggle}
                  id='window-aside-toggle'
                  data-pane-toggle='aside'
                  aria-controls='window-aside'
                  aria-expanded='true'
                  data-open='true'
                  aria-label='Toggle context sidebar'
                  title='Toggle context sidebar'
                  onclick={browser.toggleWindowAside}
                >
                  <Icon
                    name='sidebar-simple'
                    size={16}
                    class={css.flipIcon}
                  />
                </button>
              ) : null}
            </header>
          ) : null}

          <div
            class={css.body}
            id='window-body'
          >
            {children}
          </div>
        </main>

        {hasContext ? context : null}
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
