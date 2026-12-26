import { getContext } from '#context'
import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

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
    'http://localhost:3333/uploads/b1b27aabf40ac4b7f9d154ac78f8357621040122c5e31adccd1f8834bc4f1b04.webp/128.webp'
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
        class={`${css.pip} ${css.live}`}
        aria-label='Live'
      />
    )
  }

  if (typeof value === 'number' && value > 0) {
    return (
      <span class={css.badge}>
        {value > 99 ? '99+' : String(value)}
      </span>
    )
  }

  return (
    <span
      class={css.pip}
      aria-hidden='true'
    />
  )
}

import logoUrl from '/public/logo.png'

export function Rail({
  activeApp = 'home',
  badges = {},
  user = DEFAULT_USER
}: RailProps) {
  return (
    <>
      <aside
        class={css.root}
        id='rail'
        data-active-app={activeApp}
        aria-label='Applications'
      >
        <a
          href='/'
          class={css.brand}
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
          {/* <span
            class={css.orb}
            aria-hidden='true'
          /> */}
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
                  const isActive = activeApp === item.id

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

        <div class={css.bottom}>
          <button
            type='button'
            class={css.btn}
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

          <a
            href='/themes'
            class={css.btn}
            data-rail-label='Themes'
            data-active={
              new URL(getContext().request.url).pathname === '/themes'
                ? 'true'
                : undefined
            }
            aria-current={
              new URL(getContext().request.url).pathname === '/themes'
                ? 'page'
                : undefined
            }
            aria-label='Themes'
            onpointerover={browser.showTooltip}
            onpointerout={browser.hideTooltip}
            onfocus={browser.showTooltip}
            onblur={browser.hideTooltip}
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
            onpointerover={browser.showTooltip}
            onpointerout={browser.hideTooltip}
            onfocus={browser.showTooltip}
            onblur={browser.hideTooltip}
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

      <div
        class={css.tooltip}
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
