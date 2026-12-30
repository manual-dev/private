import { DARK_THEMES, LIGHT_THEMES } from '#sense'
import { ThemeCard } from '../ThemeCard/index.tsx'
import * as css from './style.css'

import type { ThemeModeFilter } from '../Topbar/index.tsx'
import type { ThemeDef } from '#sense'

interface GalleryProps {
  active: ThemeDef
  favorites: ThemeDef[]
  favIds: Set<string>
  query?: string
  mode?: ThemeModeFilter
}

function matchesTheme(
  theme: ThemeDef,
  query: string,
  mode: ThemeModeFilter
): boolean {
  if (mode !== 'all' && theme.mode !== mode) {
    return false
  }
  if (!query) {
    return true
  }
  const hay =
    `${theme.label} ${theme.id} ${theme.origin} ${theme.mode}`.toLowerCase()
  return hay.includes(query.toLowerCase())
}

export function Gallery({
  active,
  favorites,
  favIds,
  query = '',
  mode = 'all'
}: GalleryProps) {
  const filteredFavs = favorites.filter((t) =>
    matchesTheme(t, query, mode)
  )
  const filteredDark = DARK_THEMES.filter((t) =>
    matchesTheme(t, query, mode)
  )
  const filteredLight = LIGHT_THEMES.filter((t) =>
    matchesTheme(t, query, mode)
  )
  const isEmpty =
    filteredDark.length === 0 && filteredLight.length === 0

  return (
    <div
      class={css.gallery}
      id='themes-gallery'
    >
      <section
        class={css.group}
        data-group='fav'
        hidden={filteredFavs.length === 0}
      >
        <div class={css.groupHead}>
          <h2>Favorites</h2>
          <span>{filteredFavs.length}</span>
        </div>
        <div class={css.grid}>
          {filteredFavs.map((t) => (
            <ThemeCard
              t={t}
              active={t.id === active.id}
              fav
            />
          ))}
        </div>
      </section>

      <section
        class={css.group}
        data-group='dark'
        hidden={filteredDark.length === 0}
      >
        <div class={css.groupHead}>
          <h2>Dark</h2>
          <span>{filteredDark.length}</span>
        </div>
        <div class={css.grid}>
          {filteredDark.map((t) => (
            <ThemeCard
              t={t}
              active={t.id === active.id}
              fav={favIds.has(t.id)}
            />
          ))}
        </div>
      </section>

      <section
        class={css.group}
        data-group='light'
        hidden={filteredLight.length === 0}
      >
        <div class={css.groupHead}>
          <h2>Light</h2>
          <span>{filteredLight.length}</span>
        </div>
        <div class={css.grid}>
          {filteredLight.map((t) => (
            <ThemeCard
              t={t}
              active={t.id === active.id}
              fav={favIds.has(t.id)}
            />
          ))}
        </div>
      </section>

      <p
        class={css.noResults}
        data-empty='true'
        hidden={!isEmpty}
      >
        No themes match your search.
      </p>
    </div>
  )
}
