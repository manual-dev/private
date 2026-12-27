import { getContext } from '#context'
import { Head } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { StudioAside } from './Aside/index.tsx'
import { Gallery } from './Gallery/index.tsx'
import { readThemePreferences } from './themes.ts'
import { Topbar } from './Topbar/index.tsx'

export const route = '/themes'

export default function ThemesView() {
  const { request } = getContext()
  const cookie = request.headers.get('cookie') ?? ''
  const { active, favorites, glow } = readThemePreferences(cookie)
  const favIds = new Set(favorites.map((t) => t.id))

  return (
    <Shell>
      <Head>
        <title>Themes · dforum</title>
      </Head>
      <Window
        header={<Topbar />}
        context={
          <WindowContext label='Theme inspector' title='Inspector'>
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
        />
      </Window>
    </Shell>
  )
}
