import * as css from '../style.css'
import { ThemeCard } from '../ThemeCard/index.tsx'
import { DARK_THEMES, LIGHT_THEMES } from '../themes.ts'

import type { ThemeDef } from '../themes.ts'

interface GalleryProps {
  active: ThemeDef
  favorites: ThemeDef[]
  favIds: Set<string>
}

export function Gallery({ active, favorites, favIds }: GalleryProps) {
  return (
    <div
      class={css.gallery}
      id='themes-gallery'
    >
      <section
        class={css.group}
        data-group='fav'
        hidden={favorites.length === 0}
      >
        <div class={css.groupHead}>
          <h2>Favorites</h2>
          <span>{favorites.length}</span>
        </div>
        <div class={css.grid}>
          {favorites.map((t) => (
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
      >
        <div class={css.groupHead}>
          <h2>Dark</h2>
          <span>{DARK_THEMES.length}</span>
        </div>
        <div class={css.grid}>
          {DARK_THEMES.map((t) => (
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
      >
        <div class={css.groupHead}>
          <h2>Light</h2>
          <span>{LIGHT_THEMES.length}</span>
        </div>
        <div class={css.grid}>
          {LIGHT_THEMES.map((t) => (
            <ThemeCard
              t={t}
              active={t.id === active.id}
              fav={favIds.has(t.id)}
            />
          ))}
        </div>
      </section>

      <p
        class={css.empty}
        data-empty='true'
        hidden
      >
        No themes match your search.
      </p>
    </div>
  )
}
