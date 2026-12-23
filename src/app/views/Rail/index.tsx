import { ThemePicker } from '../ThemePicker'

export type AppId =
  | 'home'
  | 'forum'
  | 'chat'
  | 'social'
  | 'journal'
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
    href: '/database',
    group: 'talk',
    shortcut: '1'
  },
  {
    id: 'chat',
    label: 'Chat',
    href: '/live',
    group: 'talk',
    shortcut: '2'
  },
  {
    id: 'social',
    label: 'Social',
    href: '/uploads-demo',
    group: 'talk',
    shortcut: '3'
  },
  {
    id: 'journal',
    label: 'Journal',
    href: '/assets',
    group: 'gather',
    shortcut: '4'
  },
  {
    id: 'events',
    label: 'Events',
    href: '/translations',
    group: 'gather',
    shortcut: '5'
  },
  {
    id: 'hangouts',
    label: 'Hangouts',
    href: '/api-demo',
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
    label: 'Store',
    href: '/store',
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

export function resolveActiveApp(pathname: string): AppId {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/') return 'home'
  const hit = TOP_NAV.find(
    (item) => clean === item.href || clean.startsWith(`${item.href}/`)
  )
  return hit ? hit.id : 'home'
}

function AppIcon({ id }: { id: NavItem['id'] }) {
  switch (id) {
    case 'forum':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
          <path d='M8 9h8M8 13h5' />
        </svg>
      )
    case 'chat':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <path d='M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2z' />
          <path d='M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1' />
        </svg>
      )
    case 'social':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <path d='M12 3a9 9 0 1 0 9 9' />
          <path d='M12 7a5 5 0 1 0 5 5' />
          <circle
            cx='12'
            cy='12'
            r='1.5'
            fill='currentColor'
            stroke='none'
          />
          <path d='M19 3v4M17 5h4' />
        </svg>
      )
    case 'journal':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <path d='M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20' />
        </svg>
      )
    case 'events':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <rect
            x='3'
            y='4'
            width='18'
            height='18'
            rx='2.5'
          />
          <path d='M16 2v4M8 2v4M3 10h18' />
        </svg>
      )
    case 'hangouts':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <rect
            x='2.5'
            y='5'
            width='19'
            height='14'
            rx='2.5'
          />
          <polygon
            points='10 9 15.5 12 10 15 10 9'
            fill='currentColor'
            stroke='none'
          />
        </svg>
      )
    case 'wiki':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <circle
            cx='6'
            cy='18'
            r='2.8'
          />
          <circle
            cx='18'
            cy='6'
            r='2.8'
          />
          <circle
            cx='18'
            cy='18'
            r='2.8'
          />
          <path d='m8.1 15.9 7.8-7.8M8.8 18h6.4' />
        </svg>
      )
    case 'news':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <path d='M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2' />
          <path d='M10 6h8M10 10h8M10 14h4' />
        </svg>
      )
    case 'store':
      return (
        <svg
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          stroke-width='1.8'
          stroke-linecap='round'
          stroke-linejoin='round'
          aria-hidden='true'
        >
          <rect
            x='2'
            y='6'
            width='20'
            height='12'
            rx='3'
          />
          <path d='M6 12h4M8 10v4M15 11h.01M18 13h.01' />
        </svg>
      )
  }
}

function Badge({ value }: { value?: number | 'live' | boolean }) {
  if (!value) return null
  if (value === 'live')
    return (
      <span
        class='rail-pip is-live'
        aria-label='Live'
      />
    )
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
                    >
                      <AppIcon id={item.id} />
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
          >
            <svg
              width='17'
              height='17'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              stroke-width='1.8'
              stroke-linecap='round'
              aria-hidden='true'
            >
              <circle
                cx='11'
                cy='11'
                r='7.5'
              />
              <path d='m20.5 20.5-4.1-4.1' />
            </svg>
          </button>

          <ThemePicker />

          <button
            type='button'
            class='rail-avatar-btn'
            data-rail-emit='rail:account'
            data-rail-label={user.name}
            aria-expanded='false'
            aria-label={user.name}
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
