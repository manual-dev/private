import { Icon } from '#ui'
import { ThemePicker } from '../ThemePicker'
import * as browser from './browser.ts'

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

export interface RailProps {
  activeApp?: AppId
  badges?: Partial<Record<AppId, number | 'live' | boolean>>
  user?: RailUser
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

const DEFAULT_USER: RailUser = {
  name: 'Nina Alvarez',
  avatar:
    'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=10'
}

const trailingSlashes = /\/+$/

export function resolveActiveApp(pathname: string): AppId {
  const clean = pathname.replace(trailingSlashes, '') || '/'

  if (clean === '/') {
    return 'home'
  }

  const hit = TOP_NAV.find(
    (item) => clean === item.href || clean.startsWith(`${item.href}/`)
  )

  return hit ? hit.id : 'home'
}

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

function Badge({ value }: { value?: number | 'live' | boolean }) {
  if (!value) {
    return null
  }

  if (value === 'live') {
    return (
      <span
        class='rail-pip is-live'
        aria-label='Live'
      />
    )
  }
  if (typeof value === 'number' && value > 0) {
    return (
      <span class='rail-badge'>
        {value > 99 ? '99+' : String(value)}
      </span>
    )
  }
  return (
    <span
      class='rail-pip'
      aria-hidden='true'
    />
  )
}

export function Rail({
  activeApp = 'home',
  badges = {},
  user = DEFAULT_USER
}: RailProps) {
  return (
    <>
      <aside
        class='rail'
        id='rail'
        data-active-app={activeApp}
        aria-label='Applications'
      >
        <a
          href='/'
          class='rail-brand'
          data-app-link='home'
          data-rail-label='Home'
          data-rail-key='Alt+0'
          data-active={activeApp === 'home' ? 'true' : undefined}
          aria-current={activeApp === 'home' ? 'page' : undefined}
          aria-label='Home'
          onpointerover={browser.showTooltip}
          onpointerout={browser.hideTooltip}
          onfocus={browser.showTooltip}
          onblur={browser.hideTooltip}
        >
          <span
            class='rail-orb'
            aria-hidden='true'
          />
        </a>

        <nav
          class='rail-nav'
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
                    class='rail-sep'
                    aria-hidden='true'
                  />
                ) : null}
                {items.map((item) => {
                  const isActive = activeApp === item.id
                  return (
                    <a
                      href={item.href}
                      class='rail-btn'
                      data-app-link={item.id}
                      data-rail-label={item.label}
                      data-rail-key={`Alt+${item.shortcut}`}
                      data-active={isActive ? 'true' : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={item.label}
                      onpointerover={browser.showTooltip}
                      onpointerout={browser.hideTooltip}
                      onfocus={browser.showTooltip}
                      onblur={browser.hideTooltip}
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

        <div class='rail-bottom'>
          <button
            type='button'
            class='rail-btn'
            data-rail-emit='rail:search'
            data-rail-label='Search'
            data-rail-key='⌘K'
            aria-label='Search'
            onpointerover={browser.showTooltip}
            onpointerout={browser.hideTooltip}
            onfocus={browser.showTooltip}
            onblur={browser.hideTooltip}
            onclick={browser.emitRailAction}
          >
            <Icon
              name='magnifying-glass'
              size={17}
            />
          </button>

          <ThemePicker />

          <button
            type='button'
            class='rail-avatar-btn'
            data-rail-emit='rail:account'
            data-rail-label={user.name}
            aria-expanded='false'
            aria-label={user.name}
            onpointerover={browser.showTooltip}
            onpointerout={browser.hideTooltip}
            onfocus={browser.showTooltip}
            onblur={browser.hideTooltip}
            onclick={browser.emitRailAction}
          >
            <img
              src={user.avatar}
              alt={user.name}
              class='rail-avatar'
            />
          </button>
        </div>
      </aside>

      <div
        class='rail-tooltip'
        id='rail-tooltip'
        role='tooltip'
        hidden
      >
        <span id='rail-tooltip-text' />
        <kbd
          id='rail-tooltip-key'
          hidden
        />
      </div>
    </>
  )
}

export default Rail
