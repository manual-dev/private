import { getContext } from '#context'
import { Player } from '../Player/index.tsx'
import Rail from '../Rail/index.tsx'
import Window from '../Window/index.tsx'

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
  dock = <Player />,
  preset = 'espresso',
  mode = 'dark',
  glow,
  children
}: ShellProps) {
  const cookie = getContext().request.headers.get('cookie') ?? ''
  const glowEnabled =
    glow ??
    (cookie
      ? new Bun.CookieMap(cookie).get('dforum-glow') !== 'false'
      : true)
  const hasRail =
    rail !== undefined && rail !== null && rail !== false
  const hasDock =
    dock !== undefined && dock !== null && dock !== false

  return (
    <div
      class='shell'
      id='shell'
      data-theme={mode}
      data-preset={preset}
      data-glow={glowEnabled ? 'true' : 'false'}
      data-has-rail={hasRail ? 'true' : 'false'}
      data-has-dock={hasDock ? 'true' : 'false'}
    >
      <div class='shell-frame'>
        <div
          class='shell-atmosphere'
          aria-hidden='true'
        />

        {hasRail ? <div class='shell-slot-rail'>{rail}</div> : null}

        <div class='shell-slot-main'>
          <Window padded>{children}</Window>
        </div>

        {hasDock ? (
          <div
            class='shell-slot-dock'
            data-morph-persist='true'
          >
            {dock}
          </div>
        ) : null}
      </div>

      <div
        class='shell-toast'
        id='shell-toast'
        role='status'
        aria-live='polite'
      />
    </div>
  )
}

export default Shell
