import { getRequestUrl } from '#context'
import { Avatar } from '#sense'
import { Icon } from '#ui'
import { getCurrentUser } from '../../lib/auth.ts'
import { Badge } from './Badge/index.tsx'
import * as browser from './browser.ts'
import {
  APP_ICONS,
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

export async function Rail({
  activeApp,
  badges = {},
  user
}: RailProps) {
  const pathname = getRequestUrl().pathname
  const cleanPath = pathname.replace(/\/+$/, '') || '/'
  const resolvedActive = activeApp ?? resolveActiveApp(cleanPath)
  const isThemesActive =
    cleanPath === '/themes' || cleanPath.startsWith('/themes/')
  const isAdminActive =
    cleanPath === '/admin' || cleanPath.startsWith('/admin/')
  const isAccountActive =
    cleanPath === '/account' || cleanPath.startsWith('/account/')
  const isAuthActive =
    cleanPath === '/login' || cleanPath === '/register'
  const currentUser = user ?? (await getCurrentUser())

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

          {currentUser && 'is_admin' in currentUser && currentUser.is_admin === 1 ? (
            <a
              href='/admin'
              class={css.btn}
              data-rail-label='Admin'
              data-active={isAdminActive ? 'true' : undefined}
              aria-current={isAdminActive ? 'page' : undefined}
              aria-label='Admin'
              onpointerover={tooltipBrowser.showTooltip}
              onpointerout={tooltipBrowser.hideTooltip}
              onfocus={tooltipBrowser.showTooltip}
              onblur={tooltipBrowser.hideTooltip}
            >
              <Icon
                name='shield-check'
                size={18}
              />
            </a>
          ) : null}

          {currentUser ? (
            <a
              href='/account'
              class={css.userLink}
              data-rail-label={currentUser.name}
              data-active={isAccountActive ? 'true' : undefined}
              aria-current={isAccountActive ? 'page' : undefined}
              aria-label={currentUser.name}
              onpointerover={tooltipBrowser.showTooltip}
              onpointerout={tooltipBrowser.hideTooltip}
              onfocus={tooltipBrowser.showTooltip}
              onblur={tooltipBrowser.hideTooltip}
            >
              <Avatar
                src={currentUser.avatar}
                alt={currentUser.name}
                size='sm'
                class={css.userPhoto}
              />
            </a>
          ) : (
            <a
              href='/login'
              class={css.btn}
              data-rail-label='Sign in'
              data-active={isAuthActive ? 'true' : undefined}
              aria-current={isAuthActive ? 'page' : undefined}
              aria-label='Sign in'
              onpointerover={tooltipBrowser.showTooltip}
              onpointerout={tooltipBrowser.hideTooltip}
              onfocus={tooltipBrowser.showTooltip}
              onblur={tooltipBrowser.hideTooltip}
            >
              <Icon
                name='sign-in'
                size={18}
              />
            </a>
          )}
        </div>
      </aside>

      <Tooltip />
    </>
  )
}

export default Rail
