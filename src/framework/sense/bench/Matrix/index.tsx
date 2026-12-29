import { getContext } from '../../../context.ts'
import { Badge } from '../../Badge/index.tsx'
import { Button } from '../../Button/index.tsx'
import { Card } from '../../Card/index.tsx'
import { Eyebrow } from '../../Eyebrow/index.tsx'
import { Heading } from '../../Heading/index.tsx'
import { Lead } from '../../Lead/index.tsx'
import { Text } from '../../Text/index.tsx'
import { DARK_THEMES, LIGHT_THEMES, readThemePreferences } from '../../themes/index.ts'
import { applyBenchTheme } from '../browser.ts'
import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from './style.css'

import type { ThemeDef } from '../../themes/index.ts'

export const route = '/sense/matrix'

function renderThemeCard(theme: ThemeDef, activeId: string): unknown {
  const isDark = theme.mode === 'dark'
  const isActive = theme.id === activeId
  const ink = isDark ? 'rgba(255,255,255,0.82)' : 'rgba(15,15,18,0.78)'
  const inkMuted = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(15,15,18,0.16)'
  const btnFg = isDark ? '#0e0f12' : '#ffffff'

  return (
    <Card
      key={theme.id}
      variant='raised'
      padding='sm'
      class={isActive ? `${css.card} ${css.cardActive}` : css.card}
    >
      <div
        class={css.preview}
        style={`background:${theme.panel};border-color:${inkMuted}`}
      >
        <div class={css.previewTop}>
          <span class={css.bar} style={`background:${ink}`} />
          <span class={css.dot} style={`background:${theme.accent}`} />
        </div>
        <div class={css.previewFoot}>
          <span
            class={css.miniBtn}
            style={`background:${theme.accent};color:${btnFg}`}
          >
            Aa
          </span>
          <span class={css.bar} style={`background:${inkMuted};inline-size:86%`} />
        </div>
      </div>

      <div class={css.meta}>
        <div class={css.metaTop}>
          <strong class={css.name}>{theme.label}</strong>
          <Badge tone={isActive ? 'accent' : 'neutral'}>{theme.origin}</Badge>
        </div>
        <Text as='span' size='xs' tone='subtle'>{theme.contrast}</Text>
      </div>

      <div class={css.actions}>
        <Button
          variant={isActive ? 'accent' : 'ghost'}
          size='sm'
          data-apply-theme={theme.id}
          data-apply-mode={theme.mode}
          data-apply-label={theme.label}
          data-apply-panel={theme.panel}
          data-apply-accent={theme.accent}
          data-active={String(isActive)}
          aria-pressed={String(isActive)}
          onclick={applyBenchTheme}
        >
          {isActive ? 'Active' : 'Apply'}
        </Button>
        <a href={`/static/sense/themes/${theme.id}.css`} class={css.cssLink}>
          CSS
        </a>
      </div>
    </Card>
  )
}

export default async function SenseBenchMatrix(): Promise<unknown> {
  const stories = await loadAllStories()
  const cookie = getContext().request.headers.get('cookie') ?? ''
  const prefs = readThemePreferences(cookie)

  return (
    <BenchLayout
      stories={stories}
      activePath='/sense/matrix'
      breadcrumbs={[{ label: 'Theme Matrix' }]}
      wide
    >
      <header class={css.head}>
        <Eyebrow tone='accent'>WCAG 2.2 AA · 37-Token Parity</Eyebrow>
        <Heading as='h1' size='2xl'>Theme Matrix</Heading>
        <Lead>
          All {DARK_THEMES.length + LIGHT_THEMES.length} themes ({DARK_THEMES.length} dark, {LIGHT_THEMES.length} light). Applying any theme swaps tokens atomically in place with zero flash or scroll reset.
        </Lead>
      </header>

      <section class={css.section}>
        <div class={css.groupHead}>
          <Heading as='h2' size='md'>Dark Themes</Heading>
          <Badge tone='neutral'>{DARK_THEMES.length}</Badge>
        </div>
        <div class={css.grid}>
          {DARK_THEMES.map((theme) => renderThemeCard(theme, prefs.active.id))}
        </div>
      </section>

      <section class={css.section}>
        <div class={css.groupHead}>
          <Heading as='h2' size='md'>Light Themes</Heading>
          <Badge tone='neutral'>{LIGHT_THEMES.length}</Badge>
        </div>
        <div class={css.grid}>
          {LIGHT_THEMES.map((theme) => renderThemeCard(theme, prefs.active.id))}
        </div>
      </section>
    </BenchLayout>
  )
}
