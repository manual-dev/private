import { getContext } from '#context'
import { Head } from '#ui'
import { Player } from '../Player/index.tsx'
import Rail from '../Rail/index.tsx'
import {
  readThemePreferences,
  themeStylesheetHref
} from '../ThemePicker/themes.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface ShellProps {
  rail?: unknown
  dock?: unknown
  preset?: string
  mode?: 'dark' | 'light'
  glow?: boolean
  children?: unknown
}

export function Shell({
  rail = <Rail />,
  dock, // <Player />,
  preset,
  mode,
  glow,
  children
}: ShellProps) {
  const cookie = getContext().request.headers.get('cookie') ?? ''
  const prefs = readThemePreferences(cookie)
  const themePreset = preset ?? prefs.active.id
  const themeMode = mode ?? prefs.active.mode
  const glowEnabled = glow ?? prefs.glow
  const hasRail =
    rail !== undefined && rail !== null && rail !== false
  const hasDock =
    dock !== undefined && dock !== null && dock !== false

  return (
    <div
      class={css.root}
      id='shell'
      data-theme={themeMode}
      data-preset={themePreset}
      data-glow={glowEnabled ? 'true' : 'false'}
      data-has-rail={hasRail ? 'true' : 'false'}
      data-has-dock={hasDock ? 'true' : 'false'}
      onload={browser.setupShell}
    >
      <Head>
        <link
          id='theme-stylesheet'
          rel='stylesheet'
          href={themeStylesheetHref(themePreset)}
        />
      </Head>

      <div class={css.frame}>
        <div
          class={css.atmosphere}
          aria-hidden='true'
        />

        {hasRail ? <div class={css.railSlot}>{rail}</div> : null}

        <div class={css.mainSlot}>{children}</div>

        {hasDock ? (
          <div
            class={css.dockSlot}
            data-morph-persist='true'
          >
            {dock}
          </div>
        ) : null}
      </div>

      <div
        class={css.toast}
        id='shell-toast'
        role='status'
        aria-live='polite'
      />
    </div>
  )
}

export default Shell
