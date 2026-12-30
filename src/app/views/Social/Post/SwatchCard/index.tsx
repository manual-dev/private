import { Icon } from '#ui'
import { setTheme } from '../../../ThemePicker/api.ts'
import * as css from './style.css'

export interface PostSwatch {
  id: string
  name: string
  bg: string
  surface: string
  accent: string
  ink: string
}

export function SwatchCard({
  swatches
}: {
  swatches?: PostSwatch[]
}) {
  if (!swatches || swatches.length === 0) {
    return null
  }

  return (
    <div
      class={css.swatches}
      role='group'
      aria-label='Preview live studio themes'
    >
      {swatches.map((swatch) => (
        <button
          action={setTheme}
          data={{ theme: swatch.id }}
          class={css.swatch}
          title={`Switch workspace to ${swatch.name}`}
          style={`--sw-bg:${swatch.bg};--sw-surface:${swatch.surface};--sw-accent:${swatch.accent};--sw-ink:${swatch.ink}`}
        >
          <span class={css.swatchChip}>
            <span class={css.swatchBar} />
            <span class={css.swatchDot} />
          </span>
          <span class={css.swatchFoot}>
            <span class={css.swatchName}>{swatch.name}</span>
            <Icon
              name='arrow-up-right'
              size={10}
              class={css.swatchArrow}
            />
          </span>
        </button>
      ))}
    </div>
  )
}
