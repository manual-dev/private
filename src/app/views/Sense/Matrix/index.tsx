import { getContext } from '#context'
import { Badge } from '../../../../framework/sense/Badge/index.tsx'
import { Button } from '../../../../framework/sense/Button/index.tsx'
import { Card } from '../../../../framework/sense/Card/index.tsx'
import { Eyebrow } from '../../../../framework/sense/Eyebrow/index.tsx'
import { Heading } from '../../../../framework/sense/Heading/index.tsx'
import { Lead } from '../../../../framework/sense/Lead/index.tsx'
import { Text } from '../../../../framework/sense/Text/index.tsx'
import {
  DARK_THEMES,
  LIGHT_THEMES,
  readThemePreferences
} from '../../../../framework/sense/themes/index.ts'
import { applyBenchTheme } from '../browser.ts'
import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from './style.css'

import type { ThemeDef } from '../../../../framework/sense/themes/index.ts'

export const route = '/sense/matrix'

function renderThemeCard(theme: ThemeDef, activeId: string): unknown {
  const isActive = theme.id === activeId

  return (
    <Card
      key={theme.id}
      raised
      padSm
      class={css.card}
      data-active={isActive ? 'true' : undefined}
    >
      <div
        class={css.preview}
        data-preview-theme={theme.id}
      >
        <div class={css.previewTop}>
          <span
            class={css.bar}
            data-p-bar=''
          />
          <span
            class={css.dot}
            data-p-dot=''
          />
        </div>
        <div class={css.previewFoot}>
          <span
            class={css.miniBtn}
            data-p-btn=''
          >
            Aa
          </span>
          <span
            class={css.bar}
            data-wide='true'
            data-p-bar-muted=''
          />
        </div>
      </div>

      <div class={css.meta}>
        <div class={css.metaTop}>
          <strong class={css.name}>{theme.label}</strong>
          <Badge
            accent={isActive}
            neutral={!isActive}
          >
            {theme.origin}
          </Badge>
        </div>
        <Text
          as='span'
          xs
          subtle
        >
          {theme.contrast}
        </Text>
      </div>

      <div class={css.actions}>
        <Button
          accent={isActive}
          ghost={!isActive}
          sm
          data-apply-theme={theme.id}
          data-apply-mode={theme.mode}
          data-apply-label={theme.label}
          data-active={String(isActive)}
          aria-pressed={String(isActive)}
          onclick={applyBenchTheme}
        >
          {isActive ? 'Active' : 'Apply'}
        </Button>
        <a
          href={`/static/sense/themes/${theme.id}.css`}
          class={css.cssLink}
        >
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
        <Eyebrow accent>WCAG 2.2 AA · 37-Token Parity</Eyebrow>
        <Heading
          as='h1'
          xxl
        >
          Theme Matrix
        </Heading>
        <Lead>
          All {DARK_THEMES.length + LIGHT_THEMES.length} themes (
          {DARK_THEMES.length} dark, {LIGHT_THEMES.length} light).
          Applying any theme swaps tokens atomically in place with
          zero flash or scroll reset.
        </Lead>
      </header>

      <section class={css.section}>
        <div class={css.groupHead}>
          <Heading
            as='h2'
            md
          >
            Dark Themes
          </Heading>
          <Badge neutral>{DARK_THEMES.length}</Badge>
        </div>
        <div class={css.grid}>
          {DARK_THEMES.map((theme) =>
            renderThemeCard(theme, prefs.active.id)
          )}
        </div>
      </section>

      <section class={css.section}>
        <div class={css.groupHead}>
          <Heading
            as='h2'
            md
          >
            Light Themes
          </Heading>
          <Badge neutral>{LIGHT_THEMES.length}</Badge>
        </div>
        <div class={css.grid}>
          {LIGHT_THEMES.map((theme) =>
            renderThemeCard(theme, prefs.active.id)
          )}
        </div>
      </section>
    </BenchLayout>
  )
}
