import { getContext } from '#context'
import { readThemePreferences } from '#sense'
import { Head } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { StudioAside } from './Aside/index.tsx'
import { Gallery } from './Gallery/index.tsx'
import { Topbar } from './Topbar/index.tsx'

import type { ThemeModeFilter } from './Topbar/index.tsx'

export const route = '/themes'

export default function ThemesView() {
  const { request } = getContext()
  const url = new URL(request.url)
  const query = (url.searchParams.get('q') ?? '').trim()
  const rawMode = url.searchParams.get('mode')
  const mode: ThemeModeFilter =
    rawMode === 'dark' || rawMode === 'light' ? rawMode : 'all'

  const cookie = request.headers.get('cookie') ?? ''
  const { active, favorites, glow } = readThemePreferences(cookie)
  const favIds = new Set(favorites.map((t) => t.id))

  return (
    <Shell>
      <Head>
        <title>Themes · dforum</title>
      </Head>
      <Window
        header={
          <Topbar
            query={query}
            mode={mode}
          />
        }
        context={
          <WindowContext
            label='Theme inspector'
            title='Inspector'
          >
            <StudioAside
              active={active}
              glow={glow}
            />
          </WindowContext>
        }
      >
        <Gallery
          active={active}
          favorites={favorites}
          favIds={favIds}
          query={query}
          mode={mode}
        />
      </Window>
    </Shell>
  )
}
