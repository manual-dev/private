import { getRequestUrl } from '#context'
import { Avatar } from '#sense'
import { Icon } from '#ui'
import { getCurrentUser } from '../../lib/auth.ts'
import { Badge } from './Badge/index.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'
import * as tooltipBrowser from './Tooltip/browser.ts'
import { Tooltip } from './Tooltip/index.tsx'

export type AppId =
  | 'home'
  | 'forum'
  | 'chat'
  | 'social'
  | 'blog'
  | 'events'
  | 'hangouts'
  | 'wiki'
  | 'news'
  | 'store'

export type NavGroup = 'talk' | 'gather' | 'editions'

export interface NavItem {
  id: Exclude<AppId, 'home'>
  label: string
  href: string
  group: NavGroup
  shortcut: string
}

export interface RailUser {
  name: string
  avatar: string
}

export const TOP_NAV: NavItem[] = [
  {
    id: 'forum',
    label: 'Forum',
    href: '/forum',
    group: 'talk',
    shortcut: '1'
  },
  {
    id: 'chat',
    label: 'Chat',
    href: '/chat',
    group: 'talk',
    shortcut: '2'
  },
  {
    id: 'social',
    label: 'Social',
    href: '/social',
    group: 'talk',
    shortcut: '3'
  },
  {
    id: 'blog',
    label: 'Blog',
    href: '/blog',
    group: 'gather',
    shortcut: '4'
  },
  {
    id: 'events',
    label: 'Events',
    href: '/events',
    group: 'gather',
    shortcut: '5'
  },
  {
    id: 'hangouts',
    label: 'Hangouts',
    href: '/hangouts',
    group: 'gather',
    shortcut: '6'
  },
  {
    id: 'wiki',
    label: 'Wiki',
    href: '/wiki',
    group: 'gather',
    shortcut: '7'
  },
  {
    id: 'news',
    label: 'News',
    href: '/news',
    group: 'editions',
    shortcut: '8'
  },
  {
    id: 'store',
    label: 'Marketplace',
    href: '/marketplace',
    group: 'editions',
    shortcut: '9'
  }
]

const GROUPS: NavGroup[] = ['talk', 'gather', 'editions']

const APP_ICONS: Record<NavItem['id'], string> = {
  forum: 'chat-text',
  chat: 'chats',
  social: 'broadcast',
  blog: 'article',
  events: 'calendar-dots',
  hangouts: 'video-conference',
  wiki: 'graph',
  news: 'newspaper',
  store: 'storefront'
}

const trailingSlashes = /\/+$/

export function resolveActiveApp(
  pathname: string
): AppId | undefined {
  const clean = pathname.replace(trailingSlashes, '') || '/'

  if (clean === '/') {
    return 'home'
  }

  const hit = TOP_NAV.find(
    (item) => clean === item.href || clean.startsWith(`${item.href}/`)
  )

  return hit?.id
}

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
          aria-current={
            resolvedActive === 'home' ? 'page' : undefined
          }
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

          {currentUser &&
          'is_admin' in currentUser &&
          Boolean(currentUser.is_admin) ? (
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
                sm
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
