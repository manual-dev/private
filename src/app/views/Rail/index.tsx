import { getContext } from '#context'
import { Icon } from '#ui'
import { Badge } from './Badge/index.tsx'
import * as browser from './browser.ts'
import {
  APP_ICONS,
  DEFAULT_USER,
  GROUPS,
  resolveActiveApp,
  TOP_NAV
} from './data.ts'
import * as css from './style.css'
import * as tooltipBrowser from './Tooltip/browser.ts'
import { Tooltip } from './Tooltip/index.tsx'

import type { AppId, RailUser } from './data.ts'

export type { AppId, NavGroup, NavItem, RailUser } from './data.ts'
export { resolveActiveApp, TOP_NAV }

export interface RailProps {
  activeApp?: AppId
  badges?: Partial<Record<AppId, number | 'live' | boolean>>
  user?: RailUser
}

export function Rail({
  activeApp,
  badges = {},
  user = DEFAULT_USER
}: RailProps) {
  const pathname = new URL(getContext().request.url).pathname
  const cleanPath = pathname.replace(/\/+$/, '') || '/'
  const resolvedActive = activeApp ?? resolveActiveApp(cleanPath)
  const isThemesActive =
    cleanPath === '/themes' || cleanPath.startsWith('/themes/')

  return (
    <>
      <aside
        class={css.root}
        id='rail'
        data-active-app={resolvedActive}
        aria-label='Applications'
        onload={browser.setupRail}
      >
        <a
          href='/'
          class={css.brand}
          data-app-link='home'
          data-rail-label='Home'
          data-rail-key='Alt+0'
          data-active={resolvedActive === 'home' ? 'true' : undefined}
          aria-current={resolvedActive === 'home' ? 'page' : undefined}
          aria-label='Home'
          onpointerover={tooltipBrowser.showTooltip}
          onpointerout={tooltipBrowser.hideTooltip}
          onfocus={tooltipBrowser.showTooltip}
          onblur={tooltipBrowser.hideTooltip}
        >
          <Icon
            size={18}
            name='house'
          />
        </a>

        <nav
          class={css.nav}
          aria-label='Top-level navigation'
        >
          {GROUPS.map((group, groupIdx) => {
            const items = TOP_NAV.filter(
              (item) => item.group === group
            )

            return (
              <>
                {groupIdx > 0 ? (
                  <span
                    class={css.sep}
                    aria-hidden='true'
                  />
                ) : null}
                {items.map((item) => {
                  const isActive = resolvedActive === item.id

                  return (
                    <a
                      href={item.href}
                      class={css.btn}
                      data-app-link={item.id}
                      data-rail-label={item.label}
                      data-rail-key={`Alt+${item.shortcut}`}
                      data-active={isActive ? 'true' : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={item.label}
                      onpointerover={tooltipBrowser.showTooltip}
                      onpointerout={tooltipBrowser.hideTooltip}
                      onfocus={tooltipBrowser.showTooltip}
                      onblur={tooltipBrowser.hideTooltip}
                    >
                      <Icon
                        name={APP_ICONS[item.id]}
                        size={18}
                      />
                      <Badge value={badges[item.id]} />
                    </a>
                  )
                })}
              </>
            )
          })}
        </nav>

        <div class={css.bottom}>
          <button
            type='button'
            class={css.btn}
            data-rail-emit='rail:search'
            data-rail-label='Search'
            data-rail-key='⌘K'
            aria-label='Search'
            onpointerover={tooltipBrowser.showTooltip}
            onpointerout={tooltipBrowser.hideTooltip}
            onfocus={tooltipBrowser.showTooltip}
            onblur={tooltipBrowser.hideTooltip}
            onclick={browser.emitRailAction}
          >
            <Icon
              name='magnifying-glass'
              size={17}
            />
          </button>

          <a
            href='/themes'
            class={css.btn}
            data-rail-label='Themes'
            data-active={isThemesActive ? 'true' : undefined}
            aria-current={isThemesActive ? 'page' : undefined}
            aria-label='Themes'
            onpointerover={tooltipBrowser.showTooltip}
            onpointerout={tooltipBrowser.hideTooltip}
            onfocus={tooltipBrowser.showTooltip}
            onblur={tooltipBrowser.hideTooltip}
          >
            <Icon
              name='palette'
              size={18}
            />
          </a>

          <button
            type='button'
            class={css.avatarBtn}
            data-rail-emit='rail:account'
            data-rail-label={user.name}
            aria-expanded='false'
            aria-label={user.name}
            onpointerover={tooltipBrowser.showTooltip}
            onpointerout={tooltipBrowser.hideTooltip}
            onfocus={tooltipBrowser.showTooltip}
            onblur={tooltipBrowser.hideTooltip}
            onclick={browser.emitRailAction}
          >
            <img
              src={user.avatar}
              alt={user.name}
              class={css.avatar}
            />
          </button>
        </div>
      </aside>

      <Tooltip />
    </>
  )
}

export default Rail
